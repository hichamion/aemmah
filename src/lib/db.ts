import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  DocumentReference,
  getDoc,
  getDocFromServer,
  getDocs,
  getCountFromServer,
  onSnapshot,
  query,
  Query,
  setDoc,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
  addDoc,
  orderBy,
  limit,
  WriteBatch,
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import type { ProfileEdit } from '../types';
import { compressImage } from './image';
import { ACCOUNT_DELETION_GRACE_DAYS } from '../config';
import {
  ADMIN_INBOX,
  Application,
  ApplicationStatus,
  AvailabilityState,
  FeedbackItem,
  ImamContact,
  ImamFormFiles,
  ImamProfile,
  MosqueContact,
  MosqueJob,
  PlatformMessage,
  Recitation,
  RecitationMeta,
  ReportItem,
  UserProfile,
  UserRole,
} from '../types';
import { t } from '../i18n';
import { publicSnapshotEnabled, usePublicSnapshot } from './publicSnapshot';

export const nowIso = () => new Date().toISOString();

// ---------------------------------------------------------------------------
// Live subscriptions
// ---------------------------------------------------------------------------

type Source = Query | DocumentReference;

/**
 * Subscribes to several queries / documents at once and merges the results by id.
 * Needed because Firestore security rules require each query to be provably allowed
 * (e.g. "approved imams" + "my own imam profile" are two separate queries).
 */
function subscribeMerged<T extends { id: string }>(
  sources: Source[],
  onData: (items: T[]) => void,
  onError: (err: Error) => void,
  requireServer = false
): Unsubscribe {
  if (sources.length === 0) {
    onData([]);
    return () => {};
  }
  const buckets: Map<string, T>[] = sources.map(() => new Map());
  const received = sources.map(() => false);
  const timers: ReturnType<typeof setTimeout>[] = [];

  const emit = () => {
    if (!received.every(Boolean)) return;
    const merged = new Map<string, T>();
    buckets.forEach((b) => b.forEach((v, k) => merged.set(k, v)));
    onData(Array.from(merged.values()));
  };

  const unsubs = sources.map((src, idx) => {
    const handleErr = (err: Error) => {
      received[idx] = true;
      buckets[idx] = new Map();
      onError(err);
      emit();
    };
    const accept = (fromCache: boolean) => {
      if (!requireServer) return true;
      clearTimeout(timers[idx]);
      if (fromCache) {
        buckets[idx] = new Map();
        received[idx] = true;
        emit();
        return false;
      }
      timers[idx] = setTimeout(() => {
        buckets[idx] = new Map();
        received[idx] = true;
        onError(new Error('Firestore public data expired; reconnect to refresh'));
        emit();
      }, 59 * 60 * 1000);
      return true;
    };
    if (src.type === 'document') {
      return onSnapshot(
        src as DocumentReference,
        { includeMetadataChanges: requireServer },
        (snap) => {
          if (!accept(snap.metadata.fromCache)) return;
          const m = new Map<string, T>();
          if (snap.exists()) m.set(snap.id, { ...(snap.data() as object), id: snap.id } as T);
          buckets[idx] = m;
          received[idx] = true;
          emit();
        },
        handleErr
      );
    }
    return onSnapshot(
      src as Query,
      { includeMetadataChanges: requireServer },
      (snap) => {
        if (!accept(snap.metadata.fromCache)) return;
        const m = new Map<string, T>();
        snap.forEach((d) => m.set(d.id, { ...(d.data() as object), id: d.id } as T));
        buckets[idx] = m;
        received[idx] = true;
        emit();
      },
      handleErr
    );
  });

  return () => {
    timers.forEach(clearTimeout);
    unsubs.forEach((u) => u());
  };
}

const byDesc = <T,>(key: (x: T) => string | undefined) => (a: T, b: T) =>
  (key(b) || '').localeCompare(key(a) || '');

export interface PlatformData {
  imams: ImamProfile[];
  mosques: MosqueJob[];
  applications: Application[];
  messages: PlatformMessage[];
  reports: ReportItem[];
  feedback: FeedbackItem[];
  loading: boolean;
  /** Which data failed to load and why (Firestore error code), e.g. { source: 'البلاغات', code: 'permission-denied' }. */
  error: { source: string; code: string } | null;
}

interface PublicCatalogCounts {
  imams: number;
  mosques: number;
  approvedImams: number;
  approvedMosques: number;
}

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;

async function cachedPublicCounts(): Promise<PublicCatalogCounts | null> {
  const url = import.meta.env.VITE_PUBLIC_COUNTS_URL;
  if (!url || url === 'off') return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const snapshot: unknown = await response.json();
    if (!snapshot || typeof snapshot !== 'object' || !('counts' in snapshot)) throw new Error('Invalid snapshot');
    const counts = snapshot.counts;
    if (!counts || typeof counts !== 'object') throw new Error('Invalid counts');
    if (!('imams' in counts) || !('mosques' in counts) || !('approvedImams' in counts) || !('approvedMosques' in counts)) {
      throw new Error('Missing counts');
    }
    const { imams, mosques, approvedImams, approvedMosques } = counts;
    if (!isCount(imams) || !isCount(mosques) || !isCount(approvedImams) || !isCount(approvedMosques)
      || imams > approvedImams || mosques > approvedMosques) {
      throw new Error('Invalid counts');
    }
    return { imams, mosques, approvedImams, approvedMosques };
  } catch (error) {
    console.warn('[public-counts] Cache unavailable:', error);
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export function usePublicCatalogCounts(enabled: boolean) {
  const [counts, setCounts] = useState<PublicCatalogCounts | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setError(null);
    const load = async () => {
      if (publicSnapshotEnabled) {
        const cached = await cachedPublicCounts();
        if (!cancelled) setCounts(cached);
        return;
      }
      const imams = query(collection(db, 'imams'), where('approvalStatus', '==', 'approved'));
      const mosques = query(collection(db, 'mosques'), where('approvalStatus', '==', 'approved'));
      const [allImams, pausedImams, allMosques, closedMosques] = await Promise.all([
        getCountFromServer(imams),
        getCountFromServer(query(imams, where('availabilityState', '==', 'paused'))),
        getCountFromServer(mosques),
        getCountFromServer(query(mosques, where('activeState', '==', 'closed'))),
      ]);
      if (cancelled) return;
      const approvedImams = allImams.data().count;
      const approvedMosques = allMosques.data().count;
      setCounts({ imams: approvedImams - pausedImams.data().count, mosques: approvedMosques - closedMosques.data().count, approvedImams, approvedMosques });
    };
    void load().catch((err: Error) => {
      if (cancelled) return;
      console.error('[Firestore] public catalog counts:', err);
      setError((err as { code?: string }).code || err.message);
    });
    return () => { cancelled = true; };
  }, [enabled]);

  return { counts: enabled ? counts : null, error: enabled ? error : null };
}

/**
 * Loads everything the current user is allowed to see, live.
 * The queries mirror firestore.rules exactly — if you change one, change the other.
 */
export function usePlatformData(
  uid: string | null, role: UserRole, loadImams = true, loadMosques = true,
  loadApplications = true, loadAdminData = true
): PlatformData {
  const [imamResult, setImamResult] = useState<{ key: string; items: ImamProfile[] } | null>(null);
  const [mosqueResult, setMosqueResult] = useState<{ key: string; items: MosqueJob[] } | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [messages, setMessages] = useState<PlatformMessage[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [error, setError] = useState<PlatformData['error']>(null);
  const cachedCatalog = role !== 'admin' && publicSnapshotEnabled;
  const catalog = usePublicSnapshot('catalog', cachedCatalog && (loadImams || loadMosques));
  const sourceKey = `${uid ?? ''}:${role}`;
  const ownImam = !!uid && role === 'imam';
  const ownMosques = !!uid && role === 'mosque';

  useEffect(() => {
    if (!loadImams && !ownImam) return;
    const isAdmin = role === 'admin';
    const col = collection(db, 'imams');
    const sources: Source[] = !loadImams ? [] : isAdmin ? [col] : cachedCatalog ? [] : [query(col, where('approvalStatus', '==', 'approved'))];
    if (!isAdmin && uid && role === 'imam') sources.push(doc(db, 'imams', uid));
    return subscribeMerged<ImamProfile>(sources, (items) => {
      setImamResult({ key: sourceKey, items: items.sort(byDesc((i) => i.createdAt)) });
    }, (err) => {
      if ((auth.currentUser?.uid ?? null) !== uid) return;
      console.error('[Firestore] الأئمة:', err);
      setError({ source: 'الأئمة', code: (err as { code?: string }).code || err.message });
    });
  }, [uid, role, sourceKey, loadImams, cachedCatalog, ownImam]);

  useEffect(() => {
    if (!loadMosques && !ownMosques) return;
    const isAdmin = role === 'admin';
    const col = collection(db, 'mosques');
    const sources: Source[] = !loadMosques ? [] : isAdmin ? [col] : cachedCatalog ? [] : [query(col, where('approvalStatus', '==', 'approved'))];
    if (!isAdmin && uid && role === 'mosque') sources.push(query(col, where('ownerUid', '==', uid)));
    return subscribeMerged<MosqueJob>(sources, (items) => {
      setMosqueResult({ key: sourceKey, items: items.sort(byDesc((m) => m.createdAt)) });
    }, (err) => {
      if ((auth.currentUser?.uid ?? null) !== uid) return;
      console.error('[Firestore] المساجد:', err);
      setError({ source: 'المساجد', code: (err as { code?: string }).code || err.message });
    });
  }, [uid, role, sourceKey, loadMosques, cachedCatalog, ownMosques]);

  useEffect(() => {
    const isAdmin = role === 'admin';
    setError(null);
    const onError = (source: string) => (err: Error) => {
      // A listener from the previous account (just after signing in/out) may fail before it is replaced; ignore it.
      if ((auth.currentUser?.uid ?? null) !== uid) return;
      const code = (err as { code?: string }).code || err.message;
      console.error(`[Firestore] ${source}:`, err);
      setError({ source, code });
    };

    // Applications
    const appsCol = collection(db, 'applications');
    const appSources: Source[] = [];
    if (loadApplications) {
      if (isAdmin) appSources.push(appsCol);
      else if (uid && role === 'imam') appSources.push(query(appsCol, where('imamUid', '==', uid)));
      else if (uid && role === 'mosque') appSources.push(query(appsCol, where('mosqueOwnerUid', '==', uid)));
    }

    // Reports (admin only)
    const reportSources: Source[] = isAdmin && loadAdminData ? [collection(db, 'reports')] : [];
    const feedbackSources: Source[] = isAdmin && loadAdminData ? [collection(db, 'feedback')] : [];

    const unsubs = [
      subscribeMerged<Application>(appSources, (items) => setApplications(items.sort(byDesc((a) => a.appliedAt))), onError('طلبات الترشح')),
      subscribeMerged<ReportItem>(reportSources, (items) => setReports(items.sort(byDesc((r) => r.reportedAt))), onError('البلاغات')),
      subscribeMerged<FeedbackItem>(feedbackSources, (items) => setFeedback(items.sort(byDesc((f) => f.createdAt))), onError('رسائل الزوار')),
    ];
    return () => unsubs.forEach((u) => u());
  }, [uid, role, loadApplications, loadAdminData]);

  useEffect(() => {
    const msgCol = collection(db, 'messages');
    const msgSources: Source[] = [];
    if (uid && role !== 'visitor') msgSources.push(query(msgCol, where('participants', 'array-contains', uid)));
    if (role === 'admin') msgSources.push(query(msgCol, where('receiverUid', '==', ADMIN_INBOX)));
    return subscribeMerged<PlatformMessage>(msgSources, (items) => setMessages(items.sort(byDesc((m) => m.sentAt))), (err) => {
      if ((auth.currentUser?.uid ?? null) !== uid) return;
      console.error('[Firestore] الرسائل:', err);
      setError({ source: 'الرسائل', code: (err as { code?: string }).code || err.message });
    });
  }, [uid, role]);

  const merge = <T extends { id: string }>(publicItems: T[], ownItems: T[]) =>
    Array.from(new Map([...publicItems, ...ownItems].map((item) => [item.id, item])).values());
  const imams = useMemo(() => {
    const own = (loadImams || ownImam) && imamResult?.key === sourceKey ? imamResult.items : [];
    return cachedCatalog && loadImams ? merge(catalog.snapshot?.imams ?? [], own).sort(byDesc((i) => i.createdAt)) : own;
  }, [loadImams, ownImam, imamResult, sourceKey, cachedCatalog, catalog.snapshot]);
  const mosques = useMemo(() => {
    const own = (loadMosques || ownMosques) && mosqueResult?.key === sourceKey ? mosqueResult.items : [];
    return cachedCatalog && loadMosques ? merge(catalog.snapshot?.mosques ?? [], own).sort(byDesc((m) => m.createdAt)) : own;
  }, [loadMosques, ownMosques, mosqueResult, sourceKey, cachedCatalog, catalog.snapshot]);
  const publicCacheError = useMemo(
    () => cachedCatalog && catalog.error && !catalog.snapshot ? { source: 'القوائم العامة', code: catalog.error } : null,
    [cachedCatalog, catalog.error, catalog.snapshot]
  );
  return {
    imams,
    mosques,
    applications,
    messages,
    reports,
    feedback,
    loading: (loadImams && imamResult?.key !== sourceKey) || (loadMosques && mosqueResult?.key !== sourceKey)
      || (cachedCatalog && (loadImams || loadMosques) && !catalog.snapshot && !catalog.error),
    error: error ?? publicCacheError,
  };
}

// ---------------------------------------------------------------------------
// Contact details (loaded on demand, protected by security rules)
// ---------------------------------------------------------------------------

const contactCache = new Map<string, ImamContact | MosqueContact | null>();

export function clearContactCache() {
  contactCache.clear();
}

/**
 * Loads the private contact details of an imam or a mosque.
 * Returns `denied: true` if the security rules refuse access (e.g. a visitor).
 */
export function useContact<T extends ImamContact | MosqueContact>(
  kind: 'imam' | 'mosque',
  id: string | undefined,
  enabled: boolean
): { contact: T | null; loading: boolean; denied: boolean } {
  const key = id ? `${kind}:${id}` : '';
  const [state, setState] = useState<{ contact: T | null; loading: boolean; denied: boolean }>(() => ({
    contact: (key && (contactCache.get(key) as T)) || null,
    loading: false,
    denied: false,
  }));

  useEffect(() => {
    if (!id || !enabled) {
      setState({ contact: null, loading: false, denied: !enabled });
      return;
    }
    if (contactCache.has(key)) {
      setState({ contact: (contactCache.get(key) as T) || null, loading: false, denied: false });
      return;
    }
    let cancelled = false;
    setState({ contact: null, loading: true, denied: false });
    getDoc(doc(db, kind === 'imam' ? 'imamContacts' : 'mosqueContacts', id))
      .then((snap) => {
        const data = snap.exists() ? (snap.data() as T) : null;
        contactCache.set(key, data);
        if (!cancelled) setState({ contact: data, loading: false, denied: false });
      })
      .catch((err) => {
        console.warn('[contact]', err);
        if (!cancelled) setState({ contact: null, loading: false, denied: true });
      });
    return () => {
      cancelled = true;
    };
  }, [key, enabled]);

  return state;
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

/**
 * Creates the account's profile. If one already exists (the site could not read it, e.g. a bad connection, and
 * showed the onboarding again), it is left as it is and 'exists' is returned: overwriting it is refused by the
 * rules anyway («ليست لديك صلاحية»).
 */
export async function createUserProfile(profile: UserProfile): Promise<'created' | 'exists'> {
  const ref = doc(db, 'users', profile.uid);
  if ((await getDocFromServer(ref)).exists()) return 'exists';
  await setDoc(ref, profile);
  return 'created';
}

// ---------------------------------------------------------------------------
// File helpers
// ---------------------------------------------------------------------------

// Private documents (visa, certificates) are stored in Firestore as base64 chunks:
// Cloud Storage is not enabled for this project (uploads there never finished).
// privateDocs/{imamId}_{kind} holds the details, privateDocs/{id}/chunks/{n} the data — owner and admins only.
const MAX_DOC_SIZE = 2 * 1024 * 1024; // 2 MB
const DOC_CHUNK = 700_000;
const ALLOWED_DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
export const PRIVATE_DOC_PREFIX = 'privateDocs/';

export function validateDocumentFile(file: File): string | null {
  if (!ALLOWED_DOC_TYPES.includes(file.type)) return t('نوع الملف غير مدعوم. المسموح: PDF أو JPG أو PNG أو WEBP.');
  // Photos are shrunk before upload, so only PDFs are limited by their raw size.
  if (file.type === 'application/pdf' && file.size > MAX_DOC_SIZE) return t('حجم ملف PDF أكبر من 2 ميغابايت. اضغطه أو صوّر الوثيقة بدلاً منه.');
  if (file.size > 15 * 1024 * 1024) return t('حجم الصورة أكبر من 15 ميغابايت.');
  return null;
}

async function readAsBase64(file: Blob): Promise<string> {
  const url = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error('تعذر قراءة الملف.'));
    r.readAsDataURL(file);
  });
  return url.slice(url.indexOf(',') + 1);
}

async function uploadPrivateDocument(ownerUid: string, imamId: string, kind: 'visa' | 'certs', file: File) {
  let mime = file.type;
  let b64: string;
  if (mime.startsWith('image/')) {
    const dataUrl = await compressImage(file, 1600, 1_200_000);
    mime = 'image/jpeg';
    b64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  } else {
    b64 = await readAsBase64(file);
  }
  const chunks = Array.from({ length: Math.ceil(b64.length / DOC_CHUNK) }, (_, i) => b64.slice(i * DOC_CHUNK, (i + 1) * DOC_CHUNK));
  if (chunks.length > 4) throw new Error('الملف كبير جداً بعد المعالجة (الحد 2 ميغابايت).');
  const id = `${imamId}_${kind}`;
  const old = await getDoc(doc(db, 'privateDocs', id)).catch(() => null);
  const oldCount = old?.exists() ? Number(old.data().chunkCount) || 0 : 0;
  const batch = writeBatch(db);
  batch.set(doc(db, 'privateDocs', id), {
    ownerUid,
    imamId,
    kind,
    name: file.name.slice(0, 150),
    mime,
    size: Math.round((b64.length * 3) / 4),
    chunkCount: chunks.length,
    createdAt: nowIso(),
  });
  chunks.forEach((data, i) => batch.set(doc(db, 'privateDocs', id, 'chunks', String(i)), { data }));
  for (let i = chunks.length; i < oldCount; i++) batch.delete(doc(db, 'privateDocs', id, 'chunks', String(i)));
  await batch.commit();
  return { path: `${PRIVATE_DOC_PREFIX}${id}`, name: file.name.slice(0, 150) };
}

async function deletePrivateDocument(path?: string) {
  if (!path?.startsWith(PRIVATE_DOC_PREFIX)) return; // old Cloud Storage paths: nothing stored there
  const id = path.slice(PRIVATE_DOC_PREFIX.length);
  try {
    const meta = await getDoc(doc(db, 'privateDocs', id));
    const n = meta.exists() ? Number(meta.data().chunkCount) || 0 : 0;
    const batch = writeBatch(db);
    for (let i = 0; i < n; i++) batch.delete(doc(db, 'privateDocs', id, 'chunks', String(i)));
    batch.delete(doc(db, 'privateDocs', id));
    await batch.commit();
  } catch {
    // Already gone or no permission — not critical.
  }
}

/** Opens a private document (owner or admin) in a new tab / download. */
export async function openPrivateDocument(path: string) {
  if (!path.startsWith(PRIVATE_DOC_PREFIX)) throw new Error('هذا الملف رُفع بنسخة قديمة ولم يُحفظ. ارفعه من جديد.');
  const id = path.slice(PRIVATE_DOC_PREFIX.length);
  const meta = await getDoc(doc(db, 'privateDocs', id));
  if (!meta.exists()) throw new Error('الملف غير موجود.');
  const { chunkCount, mime, name } = meta.data() as { chunkCount: number; mime: string; name: string };
  const parts = await Promise.all(Array.from({ length: chunkCount }, (_, i) => getDoc(doc(db, 'privateDocs', id, 'chunks', String(i)))));
  const bin = atob(parts.map((p) => (p.data()?.data as string) || '').join(''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.download = `${id}.${mime === 'application/pdf' ? 'pdf' : 'jpg'}`;
  void name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

// ---------------------------------------------------------------------------
// Imams
// ---------------------------------------------------------------------------

/** Fields an imam (or admin) may edit. */
export type ImamEditableFields = Pick<
  ImamProfile,
  | 'name'
  | 'age'
  | 'country'
  | 'nationality'
  | 'titles'
  | 'currentJob'
  | 'experiences'
  | 'certificates'
  | 'preferredLocations'
  | 'languageList'
  | 'maritalStatus'
  | 'khateeb'
  | 'livesInEurope'
  | 'hasVisa'
  | 'visaDetails'
  | 'hasCerts'
  | 'degree'
  | 'riwaya'
  | 'languages'
  | 'germanLevel'
  | 'youtubeUrl'
  | 'cvText'
  | 'availabilityState'
  | 'ramadanNote'
  | 'availableAfterDate'
>;

// ---------------------------------------------------------------------------
// Edit log: when an imam or a mosque changes its own profile, the change is written next to the save
// (same batch) so the admin can review it, and undo it if needed.
// ---------------------------------------------------------------------------

const UNLOGGED_KEYS = new Set(['updatedAt', 'createdAt', 'photo']);

/** Field-by-field difference between the stored profile and the new one (only fields the new data sets). */
function diffForLog(before: Record<string, unknown>, after: Record<string, unknown>) {
  const changes: ProfileEdit['changes'] = {};
  let photoChanged = false;
  for (const k of Object.keys(after)) {
    if (k === 'photo') {
      if ((before.photo ?? '') !== (after.photo ?? '')) photoChanged = true;
      continue;
    }
    if (UNLOGGED_KEYS.has(k) || after[k] === undefined) continue;
    if (JSON.stringify(before[k] ?? null) === JSON.stringify(after[k] ?? null)) continue;
    changes[k] = { before: before[k] ?? null, after: after[k], had: k in before };
  }
  return { changes, photoChanged };
}

/** Adds the log entry of an owner's edit to the batch (nothing is written when nothing changed). */
function addProfileEditLog(
  batch: WriteBatch,
  p: { targetType: 'imam' | 'mosque'; targetId: string; targetName: string; ownerUid: string; editorUid: string; changes: ProfileEdit['changes']; photoChanged: boolean },
) {
  if (!Object.keys(p.changes).length && !p.photoChanged) return;
  // Stored values must be plain data (no undefined).
  const clean = JSON.parse(JSON.stringify(p.changes)) as ProfileEdit['changes'];
  batch.set(doc(collection(db, 'profileEdits')), {
    targetType: p.targetType,
    targetId: p.targetId,
    targetName: (p.targetName || '').slice(0, 150),
    ownerUid: p.ownerUid,
    editorUid: p.editorUid,
    at: nowIso(),
    changes: clean,
    photoChanged: p.photoChanged,
    reviewedAt: null,
    reviewedBy: null,
    revertedAt: null,
  });
}

/** Owner-side single-field change (availability, Ramadan note, opening or closing a mosque), logged when the owner makes it. */
async function patchWithLog(targetType: 'imam' | 'mosque', id: string, patch: Record<string, unknown>) {
  const ref = doc(db, targetType === 'imam' ? 'imams' : 'mosques', id);
  const before = ((await getDoc(ref)).data() ?? {}) as Record<string, unknown>;
  const batch = writeBatch(db);
  batch.update(ref, patch);
  const uid = auth.currentUser?.uid;
  if (uid && uid === before.ownerUid) {
    const { changes, photoChanged } = diffForLog(before, patch);
    addProfileEditLog(batch, {
      targetType,
      targetId: id,
      targetName: String(before.name ?? before.mosqueName ?? ''),
      ownerUid: String(before.ownerUid),
      editorUid: uid,
      changes,
      photoChanged,
    });
  }
  await batch.commit();
}

/** Admin: the latest profile edits made by imams and mosques, live. */
export function useProfileEdits(enabled: boolean): { edits: ProfileEdit[]; unreviewed: number; loading: boolean } {
  const [edits, setEdits] = useState<ProfileEdit[]>([]);
  const [loading, setLoading] = useState(enabled);
  useEffect(() => {
    if (!enabled) return;
    return onSnapshot(
      query(collection(db, 'profileEdits'), orderBy('at', 'desc'), limit(200)),
      (snap) => {
        setEdits(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProfileEdit, 'id'>) })));
        setLoading(false);
      },
      (err) => {
        console.warn('[profileEdits]', err);
        setLoading(false);
      },
    );
  }, [enabled]);
  const unreviewed = edits.filter((e) => !e.reviewedAt && !e.revertedAt).length;
  return { edits, unreviewed, loading };
}

/** Admin: marks an edit as looked at. */
export async function markProfileEditReviewed(id: string) {
  await updateDoc(doc(db, 'profileEdits', id), { reviewedAt: nowIso(), reviewedBy: auth.currentUser?.uid ?? '' });
}

/** Admin: puts the profile back as it was before this edit, and marks the edit as undone. */
export async function revertProfileEdit(edit: ProfileEdit) {
  const coll = edit.targetType === 'imam' ? 'imams' : 'mosques';
  const patch: Record<string, unknown> = { updatedAt: nowIso() };
  for (const [k, c] of Object.entries(edit.changes)) patch[k] = c.had ? c.before : deleteField();
  const batch = writeBatch(db);
  batch.update(doc(db, coll, edit.targetId), patch);
  batch.update(doc(db, 'profileEdits', edit.id), { revertedAt: nowIso(), reviewedAt: nowIso(), reviewedBy: auth.currentUser?.uid ?? '' });
  await batch.commit();
  if (edit.targetType === 'imam') contactCache.delete(`imam:${edit.targetId}`);
}

export async function saveImam(params: {
  existing: ImamProfile | null;
  fields: ImamEditableFields;
  contact: Omit<ImamContact, 'ownerUid'>;
  files: ImamFormFiles;
  actorUid: string;
  actorIsAdmin: boolean;
}): Promise<string> {
  const { existing, fields, contact, files, actorUid, actorIsAdmin } = params;

  // Self-registered imams: document id === uid (one profile per account).
  const id = existing?.id ?? (actorIsAdmin ? doc(collection(db, 'imams')).id : actorUid);
  const ownerUid = existing?.ownerUid ?? actorUid;

  const data: Record<string, unknown> = {
    ...fields,
    age: Math.round(Number(fields.age)),
    updatedAt: nowIso(),
  };
  if (files.photo !== undefined) data.photo = files.photo;

  // Private documents go to Firestore (owner and admins only).
  if (files.visaFile) {
    const up = await uploadPrivateDocument(ownerUid, id, 'visa', files.visaFile);
    data.visaFilePath = up.path;
    data.visaFileName = up.name;
    if (existing?.visaFilePath !== up.path) await deletePrivateDocument(existing?.visaFilePath);
  }
  if (files.certsFile) {
    const up = await uploadPrivateDocument(ownerUid, id, 'certs', files.certsFile);
    data.certsFilePath = up.path;
    data.certsFileName = up.name;
    if (existing?.certsFilePath !== up.path) await deletePrivateDocument(existing?.certsFilePath);
  }

  const batch = writeBatch(db);
  if (existing) {
    batch.set(doc(db, 'imams', id), data, { merge: true });
  } else {
    batch.set(doc(db, 'imams', id), {
      photo: '',
      ...data,
      ownerUid,
      approvalStatus: actorIsAdmin ? 'approved' : 'pending',
      isVerified: actorIsAdmin,
      createdAt: nowIso(),
    });
  }
  batch.set(doc(db, 'imamContacts', id), { ...contact, ownerUid });
  if (existing && !actorIsAdmin && existing.ownerUid === actorUid) {
    const { changes, photoChanged } = diffForLog(existing as unknown as Record<string, unknown>, data);
    addProfileEditLog(batch, { targetType: 'imam', targetId: id, targetName: existing.name, ownerUid, editorUid: actorUid, changes, photoChanged });
  }
  await batch.commit();
  contactCache.delete(`imam:${id}`);
  return id;
}

export async function updateImamAvailability(id: string, availabilityState: AvailabilityState) {
  await patchWithLog('imam', id, { availabilityState, updatedAt: nowIso() });
}

export async function updateImamRamadan(id: string, ramadanNote: string, availableAfterDate: string) {
  await patchWithLog('imam', id, { ramadanNote, availableAfterDate, updatedAt: nowIso() });
}

export async function setImamApproval(id: string, status: 'approved' | 'rejected') {
  await updateDoc(doc(db, 'imams', id), {
    approvalStatus: status,
    isVerified: status === 'approved',
    updatedAt: nowIso(),
  });
}

export async function deleteImam(imam: ImamProfile) {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'imams', imam.id));
  batch.delete(doc(db, 'imamContacts', imam.id));
  // Only when there is a sample: most imams never recorded one (older rules refused deleting a missing document).
  if (imam.recitationMeta) batch.delete(doc(db, 'recitations', imam.id));
  await batch.commit();
  contactCache.delete(`imam:${imam.id}`);
  await deletePrivateDocument(imam.visaFilePath);
  await deletePrivateDocument(imam.certsFilePath);
}

// ---------------------------------------------------------------------------
// Recitation sample (audio in recitations/{imamId}, public summary in imams/{imamId}.recitationMeta)
// ---------------------------------------------------------------------------

/** Saves (or replaces) the imam's recitation sample. */
export async function saveRecitation(imam: Pick<ImamProfile, 'id' | 'ownerUid'>, meta: Omit<RecitationMeta, 'createdAt'>, audio: string) {
  const createdAt = nowIso();
  const summary: RecitationMeta = { ...meta, title: meta.title.trim().slice(0, 120), createdAt };
  const batch = writeBatch(db);
  batch.set(doc(db, 'recitations', imam.id), { ...summary, ownerUid: imam.ownerUid, audio } satisfies Recitation);
  batch.update(doc(db, 'imams', imam.id), { recitationMeta: summary, updatedAt: nowIso() });
  await batch.commit();
  recitationCache.delete(imam.id);
}

/** Changes who may listen, without re-uploading the audio. */
export async function setRecitationVisibility(imam: Pick<ImamProfile, 'id' | 'recitationMeta'>, visibility: RecitationMeta['visibility']) {
  if (!imam.recitationMeta) return;
  const batch = writeBatch(db);
  batch.update(doc(db, 'recitations', imam.id), { visibility });
  batch.update(doc(db, 'imams', imam.id), { recitationMeta: { ...imam.recitationMeta, visibility }, updatedAt: nowIso() });
  await batch.commit();
  recitationCache.delete(imam.id);
}

export async function deleteRecitation(imamId: string) {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'recitations', imamId));
  batch.update(doc(db, 'imams', imamId), { recitationMeta: null, updatedAt: nowIso() });
  await batch.commit();
  recitationCache.delete(imamId);
}

const recitationCache = new Map<string, string | null>();

/**
 * Loads the audio of a recitation sample when the viewer opens the profile (never autoplayed).
 * `denied` = the imam's privacy setting does not allow this viewer.
 */
export function useRecitationAudio(imamId: string | undefined, enabled: boolean, version?: string) {
  const [state, setState] = useState<{ audio: string | null; loading: boolean; denied: boolean }>({ audio: null, loading: false, denied: false });
  useEffect(() => {
    if (!imamId || !enabled) {
      setState({ audio: null, loading: false, denied: false });
      return;
    }
    if (recitationCache.has(imamId)) {
      setState({ audio: recitationCache.get(imamId) ?? null, loading: false, denied: false });
      return;
    }
    let cancelled = false;
    setState({ audio: null, loading: true, denied: false });
    getDoc(doc(db, 'recitations', imamId))
      .then((snap) => {
        const audio = snap.exists() ? (snap.data() as Recitation).audio : null;
        recitationCache.set(imamId, audio);
        if (!cancelled) setState({ audio, loading: false, denied: false });
      })
      .catch(() => !cancelled && setState({ audio: null, loading: false, denied: true }));
    return () => {
      cancelled = true;
    };
  }, [imamId, enabled, version]);
  return state;
}

// ---------------------------------------------------------------------------
// Mosques
// ---------------------------------------------------------------------------

export type MosqueEditableFields = Pick<
  MosqueJob,
  | 'mosqueName'
  | 'legalName'
  | 'country'
  | 'city'
  | 'fullAddress'
  | 'lookingType'
  | 'riwayaRequired'
  | 'activeState'
  | 'requirements'
  | 'details'
  | 'salaryAndBenefits'
  | 'housingProvided'
  | 'photo'
>;

export async function saveMosque(params: {
  existing: MosqueJob | null;
  fields: MosqueEditableFields;
  contact: Omit<MosqueContact, 'ownerUid'>;
  actorUid: string;
  actorIsAdmin: boolean;
}): Promise<string> {
  const { existing, fields, contact, actorUid, actorIsAdmin } = params;
  const id = existing?.id ?? doc(collection(db, 'mosques')).id;
  const ownerUid = existing?.ownerUid ?? actorUid;

  const batch = writeBatch(db);
  if (existing) {
    batch.set(doc(db, 'mosques', id), { ...fields, updatedAt: nowIso() }, { merge: true });
    if (!actorIsAdmin && existing.ownerUid === actorUid) {
      const { changes } = diffForLog(existing as unknown as Record<string, unknown>, fields as unknown as Record<string, unknown>);
      addProfileEditLog(batch, { targetType: 'mosque', targetId: id, targetName: existing.mosqueName, ownerUid, editorUid: actorUid, changes, photoChanged: false });
    }
  } else {
    batch.set(doc(db, 'mosques', id), {
      ...fields,
      ownerUid,
      approvalStatus: actorIsAdmin ? 'approved' : 'pending',
      ...(actorIsAdmin ? { approvedAt: nowIso() } : {}),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });
  }
  batch.set(doc(db, 'mosqueContacts', id), { ...contact, ownerUid });
  await batch.commit();
  contactCache.delete(`mosque:${id}`);
  return id;
}

/**
 * Approving a mosque also marks its owner as a "verified mosque", which unlocks imam contact details.
 */
export async function setMosqueApproval(mosque: MosqueJob, status: 'approved' | 'rejected', adminUid: string) {
  const batch = writeBatch(db);
  // approvedAt: when it was first approved; the hourly job announces new mosques to the imams from it
  // (scripts/announce-new-mosques.mjs), so approving again later doesn't announce it twice.
  batch.update(doc(db, 'mosques', mosque.id), {
    approvalStatus: status,
    updatedAt: nowIso(),
    ...(status === 'approved' && !mosque.approvedAt ? { approvedAt: nowIso() } : {}),
  });
  if (status === 'approved' && mosque.ownerUid !== adminUid) {
    batch.update(doc(db, 'users', mosque.ownerUid), { verified: true });
  }
  await batch.commit();
  if (status === 'rejected' && mosque.ownerUid !== adminUid) await refreshOwnerVerified(mosque.ownerUid);
}

/**
 * Removes the "verified mosque" flag from an owner who no longer has any approved mosque
 * (after a rejection or a deletion), so they stop seeing imam contact details.
 * Callable by an admin or by the owner (the rules only let owners set verified to false).
 */
async function refreshOwnerVerified(ownerUid: string) {
  try {
    const owned = await getDocs(query(collection(db, 'mosques'), where('ownerUid', '==', ownerUid)));
    if (owned.docs.some((d) => d.data().approvalStatus === 'approved')) return;
    await updateDoc(doc(db, 'users', ownerUid), { verified: false });
  } catch (err) {
    console.warn('[verified]', err);
  }
}

export async function setMosqueActive(id: string, activeState: 'active' | 'closed') {
  await patchWithLog('mosque', id, { activeState, updatedAt: nowIso() });
}

export async function deleteMosque(mosque: Pick<MosqueJob, 'id' | 'ownerUid'>, refreshVerified = true) {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'mosques', mosque.id));
  batch.delete(doc(db, 'mosqueContacts', mosque.id));
  await batch.commit();
  contactCache.delete(`mosque:${mosque.id}`);
  if (refreshVerified && mosque.ownerUid) await refreshOwnerVerified(mosque.ownerUid);
}

// ---------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------

export async function applyToMosque(mosque: MosqueJob, imam: ImamProfile, imamUid: string, note: string) {
  const id = `${mosque.id}_${imamUid}`;
  const app: Omit<Application, 'id'> = {
    mosqueId: mosque.id,
    mosqueOwnerUid: mosque.ownerUid,
    mosqueName: mosque.mosqueName,
    imamId: imam.id,
    imamUid,
    imamName: imam.name,
    imamCountry: imam.country,
    imamRiwaya: imam.riwaya,
    appliedAt: nowIso(),
    status: 'pending',
    note: note.trim().slice(0, 2000),
  };
  await setDoc(doc(db, 'applications', id), app);
}

export async function setApplicationStatus(id: string, status: ApplicationStatus) {
  await updateDoc(doc(db, 'applications', id), { status });
}

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

export type NewMessage = Omit<PlatformMessage, 'id' | 'sentAt' | 'isRead' | 'participants'>;

export async function sendMessage(msg: NewMessage) {
  const clean: Record<string, unknown> = {
    ...msg,
    subject: msg.subject.trim().slice(0, 200),
    content: msg.content.trim().slice(0, 5000),
    participants: [msg.senderUid, msg.receiverUid],
    sentAt: nowIso(),
    isRead: false,
  };
  // Firestore rejects `undefined` values.
  Object.keys(clean).forEach((k) => clean[k] === undefined && delete clean[k]);
  await addDoc(collection(db, 'messages'), clean);
}

export async function markMessageRead(id: string) {
  try {
    await updateDoc(doc(db, 'messages', id), { isRead: true, readAt: nowIso() });
  } catch {
    // Security rules published before «readAt» existed: still mark it as read.
    await updateDoc(doc(db, 'messages', id), { isRead: true });
  }
}

export async function deleteMessage(id: string) {
  await deleteDoc(doc(db, 'messages', id));
}

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

export async function createReport(report: Omit<ReportItem, 'id' | 'reportedAt' | 'status'>) {
  await addDoc(collection(db, 'reports'), {
    ...report,
    reason: report.reason.slice(0, 300),
    details: report.details.trim().slice(0, 2000),
    reportedAt: nowIso(),
    status: 'pending',
  });
}

export async function resolveReport(id: string) {
  await updateDoc(doc(db, 'reports', id), { status: 'reviewed' });
}

// ---------------------------------------------------------------------------
// Feedback ("contact the admin" / suggestions) — anyone may send, only admins read
// ---------------------------------------------------------------------------

export async function sendFeedback(item: Pick<FeedbackItem, 'kind' | 'name' | 'email' | 'message'>) {
  const uid = auth.currentUser?.uid;
  await addDoc(collection(db, 'feedback'), {
    kind: item.kind,
    name: item.name.trim().slice(0, 120),
    email: item.email.trim().slice(0, 200),
    message: item.message.trim().slice(0, 3000),
    ...(uid ? { senderUid: uid } : {}),
    createdAt: nowIso(),
    status: 'new',
  });
}

export async function setFeedbackHandled(id: string) {
  await updateDoc(doc(db, 'feedback', id), { status: 'handled' });
}

export async function deleteFeedback(id: string) {
  await deleteDoc(doc(db, 'feedback', id));
}

// ---------------------------------------------------------------------------
// Account deletion (GDPR "right to erasure")
// ---------------------------------------------------------------------------

/** Date on which an account whose deletion was requested is removed for good. */
export function accountDeletionDate(requestedAt: string): Date {
  return new Date(new Date(requestedAt).getTime() + ACCOUNT_DELETION_GRACE_DAYS * 24 * 3600 * 1000);
}

/**
 * «Delete my account», step 1: hide the imam profile and the mosque ads at once and note the date.
 * Everything is deleted for good ACCOUNT_DELETION_GRACE_DAYS later (daily GitHub job, or «delete now»),
 * unless the user signs in and restores the account first.
 */
export async function requestAccountDeletion(uid: string) {
  const restore: NonNullable<UserProfile['deletionRestore']> = { imamAvailability: null, activeMosqueIds: [] };
  const imamSnap = await getDoc(doc(db, 'imams', uid)).catch(() => null);
  if (imamSnap?.exists()) {
    const state = (imamSnap.data() as ImamProfile).availabilityState;
    if (state !== 'paused') {
      restore.imamAvailability = state || 'available_now';
      await updateImamAvailability(uid, 'paused');
    }
  }
  const myMosques = await getDocs(query(collection(db, 'mosques'), where('ownerUid', '==', uid)));
  for (const m of myMosques.docs) {
    if ((m.data() as MosqueJob).activeState !== 'closed') {
      restore.activeMosqueIds.push(m.id);
      await setMosqueActive(m.id, 'closed');
    }
  }
  await updateDoc(doc(db, 'users', uid), { deletionRequestedAt: nowIso(), deletionRestore: restore });
}

/** «Restore my account»: cancels the planned deletion and shows the profile / ads again as they were. */
export async function cancelAccountDeletion(uid: string, profile: UserProfile) {
  const r = profile.deletionRestore;
  if (r?.imamAvailability) await updateImamAvailability(uid, r.imamAvailability).catch(() => {});
  for (const id of r?.activeMosqueIds ?? []) await setMosqueActive(id, 'active').catch(() => {});
  await updateDoc(doc(db, 'users', uid), { deletionRequestedAt: deleteField(), deletionRestore: deleteField() });
}

export async function deleteMyData(uid: string) {
  // Imam profile (id === uid for self-registered imams)
  const imamSnap = await getDoc(doc(db, 'imams', uid)).catch(() => null);
  if (imamSnap?.exists()) {
    await deleteImam({ ...(imamSnap.data() as ImamProfile), id: uid });
  }

  // Mosques owned by this user
  const myMosques = await getDocs(query(collection(db, 'mosques'), where('ownerUid', '==', uid)));
  for (const m of myMosques.docs) await deleteMosque({ id: m.id, ownerUid: uid }, false);

  // Applications sent as an imam, and applications received as a mosque
  const myApps = await getDocs(query(collection(db, 'applications'), where('imamUid', '==', uid)));
  for (const a of myApps.docs) await deleteDoc(a.ref);
  const receivedApps = await getDocs(query(collection(db, 'applications'), where('mosqueOwnerUid', '==', uid)));
  for (const a of receivedApps.docs) await deleteDoc(a.ref);

  // Messages sent or received
  const myMsgs = await getDocs(query(collection(db, 'messages'), where('participants', 'array-contains', uid)));
  for (const m of myMsgs.docs) await deleteDoc(m.ref);

  // Community: own posts, saved posts and notifications (comments on others' posts stay, under the author's name).
  const myPosts = await getDocs(query(collection(db, 'posts'), where('authorUid', '==', uid))).catch(() => null);
  for (const p of myPosts?.docs ?? []) await deleteDoc(p.ref).catch(() => {});
  for (const sub of ['saved', 'notifications']) {
    const snap = await getDocs(collection(db, 'users', uid, sub)).catch(() => null);
    for (const d of snap?.docs ?? []) await deleteDoc(d.ref).catch(() => {});
  }

  await deleteDoc(doc(db, 'users', uid));

  // Finally the Firebase Auth account. The caller re-authenticates first (reauthenticate() in lib/auth),
  // otherwise Firebase refuses with "requires-recent-login" after the data is already gone.
  if (auth.currentUser && auth.currentUser.uid === uid) {
    await auth.currentUser.delete();
  }
}

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

export function describeError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  if (code.includes('permission-denied')) return t('ليست لديك صلاحية لتنفيذ هذا الإجراء.');
  if (code.includes('resource-exhausted')) return t('المنصة تشهد إقبالاً كبيراً الآن، فتعذّر تحميل بعض البيانات. حاول مرة أخرى بعد قليل.');
  if (code.includes('unavailable') || code.includes('network')) return t('تعذر الاتصال بالخادم. تحقق من اتصالك بالإنترنت.');
  if (code.includes('requires-recent-login')) return t('لأسباب أمنية، يرجى تسجيل الخروج ثم الدخول مجدداً وإعادة المحاولة.');
  if (code.includes('popup-closed-by-user') || code.includes('cancelled-popup-request')) return t('تم إغلاق نافذة تسجيل الدخول قبل الإكمال.');
  if (code.includes('popup-blocked')) return t('المتصفح منع نافذة تسجيل الدخول. اسمح بالنوافذ المنبثقة لهذا الموقع.');
  if (code.includes('account-exists-with-different-credential'))
    return t('هذا البريد مسجل مسبقاً بطريقة دخول أخرى. جرّب الدخول بجوجل.');
  if (code.includes('unauthorized-domain'))
    return t('الدخول بجوجل غير متاح على هذا العنوان بعد. استعمل «الدخول أو إنشاء حساب بالبريد الإلكتروني» في الأسفل.');
  if (code.includes('operation-not-allowed')) return t('طريقة تسجيل الدخول هذه غير مفعلة في إعدادات Firebase.');
  if (code.includes('storage/')) return t('تعذر رفع الملف. تحقق من حجمه ونوعه ثم أعد المحاولة.');
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
    return t('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
  if (code.includes('email-already-in-use')) return t('هذا البريد مسجّل مسبقاً. سجّل الدخول، أو استعمل «نسيت كلمة المرور».');
  if (code.includes('weak-password')) return t('كلمة المرور ضعيفة. استعمل 8 أحرف على الأقل.');
  if (code.includes('invalid-email')) return t('البريد الإلكتروني غير صحيح.');
  if (code.includes('invalid-phone-number')) return t('رقم الهاتف غير صحيح. اكتبه بالصيغة الدولية، مثل ‎+49 151 2345678');
  if (code.includes('invalid-verification-code')) return t('رمز التحقق غير صحيح.');
  if (code.includes('code-expired')) return t('انتهت صلاحية الرمز. اطلب رمزاً جديداً.');
  if (code.includes('too-many-requests')) return t('محاولات كثيرة. انتظر قليلاً ثم حاول مجدداً.');
  if (code.includes('billing-not-enabled') || code.includes('quota-exceeded'))
    return t('الدخول بالهاتف غير متاح حالياً (يتطلب تفعيل الرسائل في Firebase).');
  return t('حدث خطأ غير متوقع. حاول مرة أخرى.');
}

/**
 * Admins only: the latest messages between imams and mosques (not the ones with the administration), for the
 * «متابعة التواصل» tab. Read once on demand, not live, to keep Firestore reads low.
 */
export async function loadMemberConversations(max = 500): Promise<PlatformMessage[]> {
  const snap = await getDocs(query(collection(db, 'messages'), orderBy('sentAt', 'desc'), limit(max)));
  return snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<PlatformMessage, 'id'>) }))
    .filter((m) => m.senderType !== 'admin' && m.receiverType !== 'admin' && !m.participants.includes(ADMIN_INBOX));
}

/** Imam's switch «المساجد الجديدة بالبريد» (read by scripts/announce-new-mosques.mjs). */
export async function setMosqueAlertEmails(uid: string, on: boolean) {
  await updateDoc(doc(db, 'users', uid), { mosqueAlertEmails: on });
}
