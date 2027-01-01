import { useEffect, useMemo, useState } from 'react';
import { auth } from '../firebase';
import { supabase } from '../supabase';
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
  RecitationMeta,
  ReportItem,
  UserProfile,
  UserRole,
} from '../types';
import { t } from '../i18n';
import { maybe, must, toDataError } from './errors';
import { fromRow, fromRows, Row, toRow } from './rows';
import { subscribeLive, Watch } from './live';

export const nowIso = () => new Date().toISOString();

// ---------------------------------------------------------------------------
// Rows → the site's objects, files
// ---------------------------------------------------------------------------

const toImam = (r: Row): ImamProfile => {
  const imam = fromRow<ImamProfile>(r);
  return { ...imam, photo: imam.photo ?? '' };
};
const toMosque = (r: Row): MosqueJob => fromRow<MosqueJob>(r);

const byDesc = <T,>(key: (x: T) => string | undefined) => (a: T, b: T) =>
  (key(b) || '').localeCompare(key(a) || '');

/** A random object name (the address of a public photo must not be guessable). */
export const randomName = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
};

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  return (await fetch(dataUrl)).blob();
}

export async function uploadObject(bucket: string, path: string, body: Blob, contentType: string) {
  await must(supabase.storage.from(bucket).upload(path, body, { contentType, cacheControl: '31536000', upsert: false }));
  return path;
}

/** Deletes Storage objects; a failure is not critical (the nightly clean-up removes files no row uses). */
export async function removeObjects(objects: { bucket: string; path: string | null | undefined }[]) {
  const byBucket = new Map<string, string[]>();
  for (const o of objects) if (o.path) byBucket.set(o.bucket, [...(byBucket.get(o.bucket) ?? []), o.path]);
  await Promise.all(
    Array.from(byBucket, ([bucket, paths]) =>
      supabase.storage.from(bucket).remove(paths).then(({ error }) => {
        if (error) console.warn('[storage] remove', error.message);
      })
    )
  );
}

/** Uploads a compressed picture (data URL) to the public "photos" bucket; '' → no picture (null). */
export async function uploadPhoto(ownerUid: string, kind: 'imam' | 'mosque' | 'announcement', dataUrl: string): Promise<string | null> {
  if (!dataUrl) return null;
  const blob = await dataUrlToBlob(dataUrl);
  const type = ['image/png', 'image/webp'].includes(blob.type) ? blob.type : 'image/jpeg';
  const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
  const folder = kind === 'announcement' ? 'announcements' : ownerUid;
  return uploadObject('photos', `${folder}/${kind}-${randomName()}.${ext}`, blob, type);
}

/** Path in the "photos" bucket of a picture's public address (to delete it when it is replaced). */
export function photoPathOf(url: string | undefined): string | null {
  const marker = '/storage/v1/object/public/photos/';
  if (!url || !url.includes(marker)) return null;
  return url.slice(url.indexOf(marker) + marker.length).split('/').map(decodeURIComponent).join('/');
}

// ---------------------------------------------------------------------------
// Live data
// ---------------------------------------------------------------------------

export interface PlatformData {
  imams: ImamProfile[];
  mosques: MosqueJob[];
  applications: Application[];
  messages: PlatformMessage[];
  reports: ReportItem[];
  feedback: FeedbackItem[];
  loading: boolean;
  /** A list that could not be loaded at all: the site shows the read-only copy instead (lib/fallback). */
  imamsFailed: boolean;
  mosquesFailed: boolean;
  /** Which data failed to load and why (error code), e.g. { source: 'البلاغات', code: 'permission-denied' }. */
  error: { source: string; code: string } | null;
}

interface PublicCatalogCounts {
  imams: number;
  mosques: number;
  approvedImams: number;
  approvedMosques: number;
}

export function usePublicCatalogCounts(enabled: boolean) {
  const [counts, setCounts] = useState<PublicCatalogCounts | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setError(null);
    must(supabase.rpc('public_counts'))
      .then((c) => {
        if (!cancelled) setCounts(c as PublicCatalogCounts);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('[data] public catalog counts:', err);
        setError(toDataError(err).code);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return { counts: enabled ? counts : null, error: enabled ? error : null };
}

/**
 * Loads everything the current user is allowed to see, live. Row level security decides what each query may
 * return; the filters keep each list to what the page needs (as the Firestore queries did).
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
  const sourceKey = `${uid ?? ''}:${role}`;
  const [imamFailedKey, setImamFailedKey] = useState<string | null>(null);
  const [mosqueFailedKey, setMosqueFailedKey] = useState<string | null>(null);
  const isAdmin = role === 'admin';
  const ownImam = !!uid && role === 'imam';
  const ownMosques = !!uid && role === 'mosque';

  const reportError = (source: string) => (err: Error) => {
    // A listener from the previous account (just after signing in/out) may fail before it is replaced; ignore it.
    if ((auth.currentUser?.uid ?? null) !== uid) return;
    console.error(`[data] ${source}:`, err);
    setError({ source, code: (err as { code?: string }).code || err.message });
  };

  useEffect(() => {
    if (!loadImams && !ownImam) return;
    const load = async () => {
      let q = supabase.from('imams').select('*');
      if (!isAdmin) {
        if (loadImams && ownImam) q = q.or(`approval_status.eq.approved,id.eq.${uid}`);
        else if (loadImams) q = q.eq('approval_status', 'approved');
        else q = q.eq('id', uid!);
      }
      return fromRows<Row>(await must(q)).map(toImam).sort(byDesc((i) => i.createdAt));
    };
    // Admins and the owner see changes at once; the public list is refreshed on return to the page.
    const watch: Watch[] = isAdmin ? [{ table: 'imams' }] : ownImam ? [{ table: 'imams', filter: `owner_uid=eq.${uid}` }] : [];
    return subscribeLive(watch, load, (items) => {
      setImamFailedKey(null);
      setImamResult({ key: sourceKey, items });
    }, (err) => {
      setImamFailedKey(sourceKey);
      reportError('الأئمة')(err);
    }, watch.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, role, sourceKey, loadImams, ownImam]);

  useEffect(() => {
    if (!loadMosques && !ownMosques) return;
    const load = async () => {
      let q = supabase.from('mosques').select('*');
      if (!isAdmin) {
        if (loadMosques && ownMosques) q = q.or(`approval_status.eq.approved,owner_uid.eq.${uid}`);
        else if (loadMosques) q = q.eq('approval_status', 'approved');
        else q = q.eq('owner_uid', uid!);
      }
      return fromRows<Row>(await must(q)).map(toMosque).sort(byDesc((m) => m.createdAt));
    };
    const watch: Watch[] = isAdmin ? [{ table: 'mosques' }] : ownMosques ? [{ table: 'mosques', filter: `owner_uid=eq.${uid}` }] : [];
    return subscribeLive(watch, load, (items) => {
      setMosqueFailedKey(null);
      setMosqueResult({ key: sourceKey, items });
    }, (err) => {
      setMosqueFailedKey(sourceKey);
      reportError('المساجد')(err);
    }, watch.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, role, sourceKey, loadMosques, ownMosques]);

  useEffect(() => {
    setError(null);
    const unsubs: (() => void)[] = [];
    if (loadApplications && (isAdmin || (uid && (role === 'imam' || role === 'mosque')))) {
      const column = role === 'imam' ? 'imam_uid' : 'mosque_owner_uid';
      unsubs.push(subscribeLive(
        // Applications are not in the Realtime publication (a deletion would reveal who applied where): a
        // per-user signal row tells when they changed.
        [{ table: 'live_signals', filter: `uid=eq.${isAdmin ? 'admin' : uid}` }],
        async () => {
          let q = supabase.from('applications').select('*');
          if (!isAdmin) q = q.eq(column, uid!);
          return fromRows<Application>(await must(q)).sort(byDesc((a) => a.appliedAt));
        },
        setApplications,
        reportError('طلبات الترشح')
      ));
    } else setApplications([]);
    if (isAdmin && loadAdminData) {
      unsubs.push(subscribeLive(
        [{ table: 'reports' }],
        async () => fromRows<ReportItem>(await must(supabase.from('reports').select('*'))).sort(byDesc((r) => r.reportedAt)),
        setReports,
        reportError('البلاغات')
      ));
      unsubs.push(subscribeLive(
        [{ table: 'feedback' }],
        async () => fromRows<FeedbackItem>(await must(supabase.from('feedback').select('*'))).sort(byDesc((f) => f.createdAt)),
        setFeedback,
        reportError('رسائل الزوار')
      ));
    } else {
      setReports([]);
      setFeedback([]);
    }
    return () => unsubs.forEach((u) => u());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, role, loadApplications, loadAdminData]);

  useEffect(() => {
    if (!uid || role === 'visitor') {
      setMessages([]);
      return;
    }
    // Mine (sent or received), and for admins also the platform's inbox.
    const filter = role === 'admin' ? `participants.cs.{${uid}},receiver_uid.eq.${ADMIN_INBOX}` : `participants.cs.{${uid}}`;
    return subscribeLive(
      [{ table: 'messages' }],
      async () => fromRows<PlatformMessage>(await must(supabase.from('messages').select('*').or(filter))).sort(byDesc((m) => m.sentAt)),
      setMessages,
      reportError('الرسائل')
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, role]);

  const imams = useMemo(
    () => ((loadImams || ownImam) && imamResult?.key === sourceKey ? imamResult.items : []),
    [loadImams, ownImam, imamResult, sourceKey]
  );
  const mosques = useMemo(
    () => ((loadMosques || ownMosques) && mosqueResult?.key === sourceKey ? mosqueResult.items : []),
    [loadMosques, ownMosques, mosqueResult, sourceKey]
  );
  return {
    imams,
    mosques,
    applications,
    messages,
    reports,
    feedback,
    loading: (loadImams && imamResult?.key !== sourceKey) || (loadMosques && mosqueResult?.key !== sourceKey),
    imamsFailed: loadImams && imamFailedKey === sourceKey && imamResult?.key !== sourceKey,
    mosquesFailed: loadMosques && mosqueFailedKey === sourceKey && mosqueResult?.key !== sourceKey,
    error,
  };
}

/** One imam profile or mosque ad, live (shared links #/imam/{id}, #/mosque/{id}). null = not found or not allowed. */
export function subscribeRecord<K extends 'imam' | 'mosque'>(
  kind: K,
  id: string,
  onData: (item: (K extends 'imam' ? ImamProfile : MosqueJob) | null) => void,
  onError: (err: Error) => void
) {
  const table = kind === 'imam' ? 'imams' : 'mosques';
  return subscribeLive(
    [{ table, filter: `id=eq.${id}` }],
    async () => {
      const row = await maybe(supabase.from(table).select('*').eq('id', id).maybeSingle());
      return (row ? (kind === 'imam' ? toImam(row) : toMosque(row)) : null) as (K extends 'imam' ? ImamProfile : MosqueJob) | null;
    },
    onData,
    onError
  );
}

// ---------------------------------------------------------------------------
// Contact details (loaded on demand, protected by row level security)
// ---------------------------------------------------------------------------

const contactCache = new Map<string, ImamContact | MosqueContact | null>();

export function clearContactCache() {
  contactCache.clear();
}

/**
 * Loads the private contact details of an imam or a mosque.
 * `denied: true` if the request is refused. A contact the viewer may not see is simply not returned (shown as
 * missing); `enabled`, computed like the policies, keeps that case to stale permissions.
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
    const query = kind === 'imam'
      ? supabase.from('imam_contacts').select('owner_uid, phone, whatsapp, email').eq('imam_id', id).maybeSingle()
      : supabase.from('mosque_contacts').select('owner_uid, contact_person, phone, whatsapp, email').eq('mosque_id', id).maybeSingle();
    must(query)
      .then((row) => {
        const data = row ? fromRow<T>(row as Row) : null;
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
 * showed the onboarding again), it is left as it is and 'exists' is returned.
 */
export async function createUserProfile(profile: UserProfile): Promise<'created' | 'exists'> {
  if (await maybe(supabase.from('users').select('uid').eq('uid', profile.uid).maybeSingle())) return 'exists';
  const { error } = await supabase.from('users').insert(toRow({ ...profile }));
  if (error?.code === '23505') return 'exists';
  if (error) throw toDataError(error);
  return 'created';
}

// ---------------------------------------------------------------------------
// Private documents (visa, certificates): bucket "private-docs", owner and admins only
// ---------------------------------------------------------------------------

const MAX_DOC_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED_DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
/** imams.visaFilePath / certsFilePath = "privateDocs/{imamId}_{kind}", the id of the document in private_docs. */
export const PRIVATE_DOC_PREFIX = 'privateDocs/';

export function validateDocumentFile(file: File): string | null {
  if (!ALLOWED_DOC_TYPES.includes(file.type)) return t('نوع الملف غير مدعوم. المسموح: PDF أو JPG أو PNG أو WEBP.');
  // Photos are shrunk before upload, so only PDFs are limited by their raw size.
  if (file.type === 'application/pdf' && file.size > MAX_DOC_SIZE) return t('حجم ملف PDF أكبر من 2 ميغابايت. اضغطه أو صوّر الوثيقة بدلاً منه.');
  if (file.size > 15 * 1024 * 1024) return t('حجم الصورة أكبر من 15 ميغابايت.');
  return null;
}

async function uploadPrivateDocument(ownerUid: string, imamId: string, kind: 'visa' | 'certs', file: File) {
  let blob: Blob = file;
  let mime = file.type;
  if (mime.startsWith('image/')) {
    blob = await dataUrlToBlob(await compressImage(file, 1600, 1_200_000));
    mime = 'image/jpeg';
  }
  if (blob.size > 2_200_000) throw new Error('الملف كبير جداً بعد المعالجة (الحد 2 ميغابايت).');
  const id = `${imamId}_${kind}`;
  const old = await maybe(supabase.from('private_docs').select('storage_path').eq('id', id).maybeSingle()).catch(() => null);
  const ext = mime === 'application/pdf' ? 'pdf' : 'jpg';
  const path = await uploadObject('private-docs', `${ownerUid}/${id}-${randomName()}.${ext}`, new Blob([blob], { type: mime }), mime);
  const name = file.name.slice(0, 150);
  await must(supabase.from('private_docs').upsert({ id, owner_uid: ownerUid, imam_id: imamId, kind, name, mime, size: blob.size, storage_path: path }));
  if (old?.storage_path && old.storage_path !== path) await removeObjects([{ bucket: 'private-docs', path: old.storage_path }]);
  return { path: `${PRIVATE_DOC_PREFIX}${id}`, name };
}

/** Opens a private document (owner or admin) in a new tab / download. */
export async function openPrivateDocument(path: string) {
  if (!path.startsWith(PRIVATE_DOC_PREFIX)) throw new Error('هذا الملف رُفع بنسخة قديمة ولم يُحفظ. ارفعه من جديد.');
  const id = path.slice(PRIVATE_DOC_PREFIX.length);
  const meta = await maybe(supabase.from('private_docs').select('storage_path, mime').eq('id', id).maybeSingle());
  if (!meta) throw new Error('الملف غير موجود.');
  const blob = await must(supabase.storage.from('private-docs').download(meta.storage_path));
  const url = URL.createObjectURL(new Blob([blob], { type: meta.mime }));
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.download = `${id}.${meta.mime === 'application/pdf' ? 'pdf' : 'jpg'}`;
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
// Edit log: the database records an owner's change of their own profile (trigger, public.profile_edits), so the
// admin can review it, and undo it if needed.
// ---------------------------------------------------------------------------

/** Admin: the latest profile edits made by imams and mosques, live. */
export function useProfileEdits(enabled: boolean): { edits: ProfileEdit[]; unreviewed: number; loading: boolean } {
  const [edits, setEdits] = useState<ProfileEdit[]>([]);
  const [loading, setLoading] = useState(enabled);
  useEffect(() => {
    if (!enabled) return;
    return subscribeLive(
      [{ table: 'profile_edits' }],
      async () => fromRows<ProfileEdit>(await must(supabase.from('profile_edits').select('*').order('at', { ascending: false }).limit(200))),
      (rows) => {
        setEdits(rows);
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
  await must(supabase.from('profile_edits').update({ reviewed_at: nowIso(), reviewed_by: auth.currentUser?.uid ?? '' }).eq('id', id));
}

/** Admin: puts the profile back as it was before this edit, and marks the edit as undone. */
export async function revertProfileEdit(edit: ProfileEdit) {
  await maybe(supabase.rpc('revert_profile_edit', { p_id: edit.id }));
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

  const ownerUid = existing?.ownerUid ?? actorUid;
  const data: Row = toRow({ ...fields, age: Math.round(Number(fields.age)) || 0 });
  const oldPhoto = photoPathOf(existing?.photo);
  if (files.photo !== undefined) data.photo_path = await uploadPhoto(ownerUid, 'imam', files.photo);

  const save = async (imamId: string | null, extra: Row, create: boolean) =>
    (await must(supabase.rpc('save_imam', { p_id: imamId, p_fields: { ...data, ...extra }, p_contact: contact, p_create: create }))) as string;
  const uploadDocs = async (imamId: string) => {
    const docs: Row = {};
    if (files.visaFile) {
      const up = await uploadPrivateDocument(ownerUid, imamId, 'visa', files.visaFile);
      docs.visa_file_path = up.path;
      docs.visa_file_name = up.name;
    }
    if (files.certsFile) {
      const up = await uploadPrivateDocument(ownerUid, imamId, 'certs', files.certsFile);
      docs.certs_file_path = up.path;
      docs.certs_file_name = up.name;
    }
    return docs;
  };

  let id: string;
  if (existing) {
    id = await save(existing.id, await uploadDocs(existing.id), false);
  } else {
    // Self-registered imams: id = uid (one profile per account); an admin's new profile gets its id from the
    // database. The profile exists before its documents (the policies check who owns the profile).
    id = await save(actorIsAdmin ? null : actorUid, {}, true);
    const docs = await uploadDocs(id);
    if (Object.keys(docs).length) await save(id, docs, false);
  }
  if (files.photo !== undefined && oldPhoto && oldPhoto !== data.photo_path) await removeObjects([{ bucket: 'photos', path: oldPhoto }]);
  contactCache.delete(`imam:${id}`);
  return id;
}

export async function updateImamAvailability(id: string, availabilityState: AvailabilityState) {
  await must(supabase.from('imams').update({ availability_state: availabilityState }).eq('id', id));
}

export async function updateImamRamadan(id: string, ramadanNote: string, availableAfterDate: string) {
  await must(supabase.from('imams').update({ ramadan_note: ramadanNote, available_after_date: availableAfterDate }).eq('id', id));
}

export async function setImamApproval(id: string, status: 'approved' | 'rejected') {
  await must(supabase.from('imams').update({ approval_status: status, is_verified: status === 'approved' }).eq('id', id));
}

export async function deleteImam(imam: ImamProfile) {
  // The files to remove once the rows are gone (contacts, recitation and documents go with the profile).
  const [docs, recitation] = await Promise.all([
    must(supabase.from('private_docs').select('storage_path').eq('imam_id', imam.id)).catch(() => []),
    maybe(supabase.from('recitations').select('storage_path').eq('imam_id', imam.id).maybeSingle()).catch(() => null),
  ]);
  await must(supabase.from('imams').delete().eq('id', imam.id));
  contactCache.delete(`imam:${imam.id}`);
  await removeObjects([
    { bucket: 'photos', path: photoPathOf(imam.photo) },
    { bucket: 'recitations', path: recitation?.storage_path },
    ...(docs ?? []).map((d) => ({ bucket: 'private-docs', path: d.storage_path as string })),
  ]);
}

// ---------------------------------------------------------------------------
// Recitation sample (audio in the "recitations" bucket; public summary in imams.recitation_meta, kept by a trigger)
// ---------------------------------------------------------------------------

/** Saves (or replaces) the imam's recitation sample. `audio` is an MP3 data URL. */
export async function saveRecitation(imam: Pick<ImamProfile, 'id' | 'ownerUid'>, meta: Omit<RecitationMeta, 'createdAt'>, audio: string) {
  const blob = await dataUrlToBlob(audio);
  const old = await maybe(supabase.from('recitations').select('storage_path').eq('imam_id', imam.id).maybeSingle()).catch(() => null);
  const path = await uploadObject('recitations', `${imam.id}/${randomName()}.mp3`, new Blob([blob], { type: 'audio/mpeg' }), 'audio/mpeg');
  await must(supabase.from('recitations').upsert({
    imam_id: imam.id,
    owner_uid: imam.ownerUid,
    kind: meta.kind,
    title: meta.title.trim().slice(0, 120),
    duration_sec: meta.durationSec,
    visibility: meta.visibility,
    storage_path: path,
    size: blob.size,
  }));
  if (old?.storage_path && old.storage_path !== path) await removeObjects([{ bucket: 'recitations', path: old.storage_path }]);
  forgetRecitation(imam.id);
}

/** Changes who may listen, without re-uploading the audio. */
export async function setRecitationVisibility(imam: Pick<ImamProfile, 'id' | 'recitationMeta'>, visibility: RecitationMeta['visibility']) {
  if (!imam.recitationMeta) return;
  await must(supabase.from('recitations').update({ visibility }).eq('imam_id', imam.id));
  forgetRecitation(imam.id);
}

export async function deleteRecitation(imamId: string) {
  const old = await maybe(supabase.from('recitations').select('storage_path').eq('imam_id', imamId).maybeSingle()).catch(() => null);
  await must(supabase.from('recitations').delete().eq('imam_id', imamId));
  await removeObjects([{ bucket: 'recitations', path: old?.storage_path }]);
  forgetRecitation(imamId);
}

const recitationCache = new Map<string, string | null>();
function forgetRecitation(imamId: string) {
  const url = recitationCache.get(imamId);
  if (url) URL.revokeObjectURL(url);
  recitationCache.delete(imamId);
}

/**
 * Loads the audio of a recitation sample when the viewer opens the profile (never autoplayed): a local address of
 * the downloaded MP3. `denied` = the imam's privacy setting does not allow this viewer.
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
    (async () => {
      // The row (like the audio) is only returned to listeners the imam allows.
      const row = await maybe(supabase.from('recitations').select('storage_path').eq('imam_id', imamId).maybeSingle());
      if (!row) return { denied: true, audio: null };
      const blob = await must(supabase.storage.from('recitations').download(row.storage_path));
      const url = URL.createObjectURL(new Blob([blob], { type: 'audio/mpeg' }));
      recitationCache.set(imamId, url);
      return { denied: false, audio: url };
    })()
      .then((r) => {
        if (!cancelled) setState({ audio: r.audio, loading: false, denied: r.denied });
      })
      .catch(() => {
        if (!cancelled) setState({ audio: null, loading: false, denied: true });
      });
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
  const { existing, fields, contact, actorUid } = params;
  const ownerUid = existing?.ownerUid ?? actorUid;
  const { photo, ...rest } = fields;
  const data = toRow(rest);
  // The form passes the current picture's address back when it is not changed.
  const oldPhoto = photoPathOf(existing?.photo);
  if (photo !== undefined && photo !== (existing?.photo ?? '')) {
    data.photo_path = photo.startsWith('data:') ? await uploadPhoto(ownerUid, 'mosque', photo) : photoPathOf(photo);
  }
  const id = (await must(supabase.rpc('save_mosque', { p_id: existing?.id ?? null, p_fields: data, p_contact: contact }))) as string;
  if ('photo_path' in data && oldPhoto && oldPhoto !== data.photo_path) await removeObjects([{ bucket: 'photos', path: oldPhoto }]);
  contactCache.delete(`mosque:${id}`);
  return id;
}

/**
 * Approving a mosque also marks its owner as a "verified mosque" (unlocking imam contact details) and records the
 * first approval date (the hourly job announces new mosques from it); losing the last approved ad removes the
 * verification. The database does both (triggers on public.mosques).
 */
export async function setMosqueApproval(mosque: MosqueJob, status: 'approved' | 'rejected', _adminUid: string) {
  await must(supabase.from('mosques').update({ approval_status: status }).eq('id', mosque.id));
}

export async function setMosqueActive(id: string, activeState: 'active' | 'closed') {
  await must(supabase.from('mosques').update({ active_state: activeState }).eq('id', id));
}

export async function deleteMosque(mosque: Pick<MosqueJob, 'id' | 'ownerUid'> & { photo?: string }, _refreshVerified = true) {
  await must(supabase.from('mosques').delete().eq('id', mosque.id));
  contactCache.delete(`mosque:${mosque.id}`);
  await removeObjects([{ bucket: 'photos', path: photoPathOf(mosque.photo) }]);
}

// ---------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------

export async function applyToMosque(mosque: MosqueJob, imam: ImamProfile, imamUid: string, note: string) {
  await must(supabase.from('applications').insert({
    id: `${mosque.id}_${imamUid}`,
    mosque_id: mosque.id,
    mosque_owner_uid: mosque.ownerUid,
    mosque_name: mosque.mosqueName,
    imam_id: imam.id,
    imam_uid: imamUid,
    imam_name: imam.name,
    imam_country: imam.country,
    imam_riwaya: imam.riwaya,
    status: 'pending',
    note: note.trim().slice(0, 2000),
  }));
}

export async function setApplicationStatus(id: string, status: ApplicationStatus) {
  await must(supabase.from('applications').update({ status }).eq('id', id));
}

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

export type NewMessage = Omit<PlatformMessage, 'id' | 'sentAt' | 'isRead' | 'participants'>;

export async function sendMessage(msg: NewMessage) {
  await must(supabase.from('messages').insert(toRow({
    ...msg,
    subject: msg.subject.trim().slice(0, 200),
    content: msg.content.trim().slice(0, 5000),
    participants: [msg.senderUid, msg.receiverUid],
    isRead: false,
  })));
}

export async function markMessageRead(id: string) {
  await must(supabase.from('messages').update({ is_read: true, read_at: nowIso() }).eq('id', id));
}

export async function deleteMessage(id: string) {
  await must(supabase.from('messages').delete().eq('id', id));
}

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

export async function createReport(report: Omit<ReportItem, 'id' | 'reportedAt' | 'status'>) {
  await must(supabase.from('reports').insert(toRow({
    ...report,
    reason: report.reason.slice(0, 300),
    details: report.details.trim().slice(0, 2000),
    status: 'pending',
  })));
}

export async function resolveReport(id: string) {
  await must(supabase.from('reports').update({ status: 'reviewed' }).eq('id', id));
}

// ---------------------------------------------------------------------------
// Feedback ("contact the admin" / suggestions) — anyone may send, only admins read
// ---------------------------------------------------------------------------

export async function sendFeedback(item: Pick<FeedbackItem, 'kind' | 'name' | 'email' | 'message'>) {
  const uid = auth.currentUser?.uid;
  await must(supabase.from('feedback').insert({
    kind: item.kind,
    name: item.name.trim().slice(0, 120),
    email: item.email.trim().slice(0, 200),
    message: item.message.trim().slice(0, 3000),
    ...(uid ? { sender_uid: uid } : {}),
    status: 'new',
  }));
}

export async function setFeedbackHandled(id: string) {
  await must(supabase.from('feedback').update({ status: 'handled' }).eq('id', id));
}

export async function deleteFeedback(id: string) {
  await must(supabase.from('feedback').delete().eq('id', id));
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
 * Everything is deleted for good ACCOUNT_DELETION_GRACE_DAYS later (daily job, or «delete now»),
 * unless the user signs in and restores the account first.
 */
export async function requestAccountDeletion(_uid: string) {
  await must(supabase.rpc('request_account_deletion'));
}

/** «Restore my account»: cancels the planned deletion and shows the profile / ads again as they were. */
export async function cancelAccountDeletion(_uid: string, _profile: UserProfile) {
  await must(supabase.rpc('cancel_account_deletion'));
}

export async function deleteMyData(uid: string) {
  // Every row of the account in one transaction; it returns the files to remove.
  const objects = (await must(supabase.rpc('delete_my_data'))) as { bucket: string; path: string }[];
  await removeObjects(objects ?? []);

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
  if (code === 'maintenance') return t('المنصة في صيانة قصيرة: يمكنك التصفح، لكن الحفظ متوقف مؤقتاً. حاول مرة أخرى بعد قليل.');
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
 * «متابعة التواصل» tab. Read once on demand.
 */
export async function loadMemberConversations(max = 500): Promise<PlatformMessage[]> {
  const rows = await must(supabase.from('messages').select('*').order('sent_at', { ascending: false }).limit(max));
  return fromRows<PlatformMessage>(rows)
    .filter((m) => m.senderType !== 'admin' && m.receiverType !== 'admin' && !m.participants.includes(ADMIN_INBOX));
}

/** Imam's switch «المساجد الجديدة بالبريد» (read by scripts/announce-new-mosques.mjs). */
export async function setMosqueAlertEmails(uid: string, on: boolean) {
  await must(supabase.from('users').update({ mosque_alert_emails: on }).eq('uid', uid));
}
