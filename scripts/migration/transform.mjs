/**
 * Firestore export (scripts/migration/firestore-export.mjs) → rows of the Supabase tables and the files to upload.
 * Pure functions: no network. Used by sync-to-supabase.mjs and by the tests.
 *
 * Every row is complete (all columns, with the schema's defaults for fields older documents don't have), so the
 * import can upsert whole rows. Files that Firestore kept as base64 (photos, recitations, private documents in
 * chunks, community images and PDFs, announcement images) become Storage objects whose name contains the first
 * 16 hex digits of their SHA-256: re-running the migration re-uploads only what changed.
 *
 * Anything that is not migrated — an unknown field, an orphaned record, a damaged file — is listed in `report`
 * so it can be reviewed; nothing is dropped silently.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// ---------------------------------------------------------------------------
// Firestore REST values
// ---------------------------------------------------------------------------

export function decode(value) {
  if (value == null) return null;
  if ('stringValue' in value) return value.stringValue;
  if ('booleanValue' in value) return value.booleanValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return Number(value.doubleValue);
  if ('nullValue' in value) return null;
  if ('timestampValue' in value) return new Date(value.timestampValue).toISOString();
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(decode);
  if ('mapValue' in value) return Object.fromEntries(Object.entries(value.mapValue.fields || {}).map(([k, v]) => [k, decode(v)]));
  throw new Error(`Unsupported Firestore value type: ${Object.keys(value)[0]}`);
}

export function loadExport(dir) {
  const read = (kind) => {
    const file = join(dir, `${kind.replace(/\//g, '__')}.ndjson`);
    if (!existsSync(file)) return [];
    return readFileSync(file, 'utf8').split('\n').filter(Boolean).map((line) => {
      const raw = JSON.parse(line);
      const parts = raw.name.split('/');
      return {
        path: raw.name,
        id: decodeURIComponent(parts[parts.length - 1]),
        parentId: parts.length >= 3 ? decodeURIComponent(parts[parts.length - 3]) : null,
        createTime: raw.createTime,
        updateTime: raw.updateTime,
        data: Object.fromEntries(Object.entries(raw.fields || {}).map(([k, v]) => [k, decode(v)])),
      };
    });
  };
  const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
  return { manifest, read, kinds: Object.keys(manifest.counts) };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const ts = (v) => (typeof v === 'string' && v.trim() ? new Date(v).toISOString() : null);
const str = (v, d = '') => (typeof v === 'string' ? v : v == null ? d : String(v));
const bool = (v, d = false) => (typeof v === 'boolean' ? v : d);
const int = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : d);
const list = (v) => (Array.isArray(v) ? v : []);
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);

const DATA_URL = /^data:([a-z]+\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=\s]*)$/i;
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'audio/mpeg': 'mp3', 'application/pdf': 'pdf' };

/** Magic bytes of the formats the site accepts. */
export function sniff(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (bytes.length >= 12 && bytes.subarray(0, 4).toString('latin1') === 'RIFF' && bytes.subarray(8, 12).toString('latin1') === 'WEBP') return 'image/webp';
  if (bytes.length >= 5 && bytes.subarray(0, 5).toString('latin1') === '%PDF-') return 'application/pdf';
  if (bytes.length >= 3 && (bytes.subarray(0, 3).toString('latin1') === 'ID3' || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0))) return 'audio/mpeg';
  return null;
}

/** All columns of each table, with the schema's default for a missing value. */
const COLUMNS = {
  admins: { uid: null, note: '', created_at: null },
  users: {
    uid: null, email: '', display_name: '', photo_url: null, provider: '', role: null, verified: false, created_at: null,
    privacy_accepted_at: null, deletion_requested_at: null, deletion_restore: null, mosque_alert_emails: true, legacy: {}, updated_at: null,
  },
  imams: {
    id: null, owner_uid: null, name: null, age: 0, country: '', nationality: '', titles: [], current_job: '', experiences: [],
    certificates: [], preferred_locations: [], language_list: [], marital_status: '', khateeb: null, lives_in_europe: false,
    recitation_meta: null, has_visa: 'no', visa_details: '', has_certs: 'no', degree: '', riwaya: '', languages: '',
    german_level: '', youtube_url: '', cv_text: '', availability_state: 'available_now', ramadan_note: '',
    available_after_date: '', photo_path: null, visa_file_path: null, visa_file_name: null, certs_file_path: null,
    certs_file_name: null, approval_status: 'pending', is_verified: false, created_at: null, updated_at: null,
  },
  imam_contacts: { imam_id: null, owner_uid: null, phone: '', whatsapp: '', email: '' },
  private_docs: { id: null, owner_uid: null, imam_id: null, kind: null, name: null, mime: null, size: null, storage_path: null, sha256: null, created_at: null },
  recitations: { imam_id: null, owner_uid: null, kind: null, title: '', duration_sec: null, visibility: null, storage_path: null, size: null, sha256: null, created_at: null },
  mosques: {
    id: null, owner_uid: null, mosque_name: null, legal_name: '', country: null, city: null, full_address: '', looking_type: '',
    riwaya_required: '', active_state: 'active', requirements: [], details: '', salary_and_benefits: '', housing_provided: false,
    photo_path: null, approval_status: 'pending', approved_at: null, created_at: null, updated_at: null,
  },
  mosque_contacts: { mosque_id: null, owner_uid: null, contact_person: '', phone: '', whatsapp: '', email: '' },
  applications: {
    id: null, mosque_id: null, mosque_owner_uid: null, mosque_name: '', imam_id: null, imam_uid: null, imam_name: '', imam_country: '',
    imam_riwaya: '', applied_at: null, status: 'pending', note: '',
  },
  messages: {
    id: null, participants: null, sender_uid: null, sender_type: null, sender_name: '', receiver_uid: null, receiver_type: null,
    receiver_name: '', subject: null, content: null, sent_at: null, is_read: false, read_at: null, category: null,
    related_mosque_id: null, related_imam_id: null,
  },
  reports: { id: null, target_type: null, target_id: null, target_name: '', reason: null, details: '', reporter_uid: null, reporter_role: '', reported_at: null, status: 'pending' },
  feedback: { id: null, kind: null, name: '', email: '', message: null, sender_uid: null, created_at: null, status: 'new' },
  testimonials: {
    id: null, name: null, role: null, bio: '', city: '', idea: '', design: '', suggestions: '', text: null, created_at: null,
    status: 'pending', pinned: false, uid: null, edited_at: null,
  },
  testimonial_contacts: { testimonial_id: null, contact: null, created_at: null },
  community_settings: { id: null, posting_enabled: true, categories: null, library_categories: null, templates: null, extra: {} },
  posts: {
    id: null, author_uid: null, author_name: '', author_imam_id: '', type: null, category: '', title: null, body: '', images: [],
    files: [], poll: null, poll_counts: [], status: 'draft', pinned: false, in_library: false, library_category: '', like_count: 0,
    dislike_count: 0, comment_count: 0, last_comment_id: '', created_at: null, updated_at: null, published_at: null,
  },
  post_votes: { post_id: null, uid: null, value: null },
  post_poll_votes: { post_id: null, uid: null, option: null },
  post_comments: { id: null, post_id: null, author_uid: null, author_name: '', author_imam_id: '', body: null, parent_id: '', created_at: null },
  media: { id: null, owner_uid: null, storage_path: null, mime: 'image/jpeg', size: null, sha256: null, created_at: null },
  files: { id: null, owner_uid: null, name: null, size: null, mime: 'application/pdf', storage_path: null, sha256: null, created_at: null },
  saved_posts: { uid: null, post_id: null, saved_at: null, folder: '' },
  notifications: { id: null, uid: null, type: null, post_id: null, post_title: '', from_uid: null, from_name: '', created_at: null, read: false },
  visits: { id: null, at: null },
  visitors: { id: null, at: null },
  profile_stats: { id: null, views: 0, plays: 0 },
  announcements: {
    id: null, chip: '', title: null, text: '', cta: '', target: null, url: '', image_path: null, sort_order: 0, active: true,
    created_at: null, updated_at: null,
  },
  site_settings: { id: null, show_default_slides: true, enabled: null, handle: null, people: null, mosques: null },
  job_state: { id: null, data: {}, updated_at: null },
  welcomes: { id: null, kind: null, owner_uid: null, name: null, sent_at: null, email: null, email_id: null, emailed_at: null },
  feedback_emails: { id: null, resend_id: null, sent_at: null },
  mosque_announcements: { id: null, mosque_name: null, sent_at: null, imams: null, email: null, emailed_to: [], emailed_at: null, data: {} },
  profile_edits: {
    id: null, target_type: null, target_id: null, target_name: '', owner_uid: null, editor_uid: null, at: null, changes: {},
    photo_changed: false, reviewed_at: null, reviewed_by: null, reverted_at: null,
  },
};

/** Parents before children (upsert order). */
export const TABLE_ORDER = Object.keys(COLUMNS);
export const PRIMARY_KEYS = {
  admins: ['uid'], users: ['uid'], imam_contacts: ['imam_id'], recitations: ['imam_id'], mosque_contacts: ['mosque_id'],
  testimonial_contacts: ['testimonial_id'], post_votes: ['post_id', 'uid'], post_poll_votes: ['post_id', 'uid'], saved_posts: ['uid', 'post_id'],
};
export const pkOf = (table) => PRIMARY_KEYS[table] || ['id'];

// ---------------------------------------------------------------------------
// Transformation
// ---------------------------------------------------------------------------

/**
 * @param {{ read: (kind: string) => any[], kinds: string[] }} source  loadExport() result
 * @returns {{ tables: Record<string, object[]>, files: {bucket, path, mime, sha256, size, base64, source}[], report: object }}
 */
export function transform(source, { supabaseUrl } = {}) {
  const tables = Object.fromEntries(TABLE_ORDER.map((t) => [t, []]));
  const files = [];
  const report = { unmappedFields: {}, skipped: [], fileProblems: [], notes: [] };
  const handled = new Set();

  const take = (kind) => {
    handled.add(kind);
    return source.read(kind);
  };
  const row = (table, values) => {
    const out = {};
    for (const [col, def] of Object.entries(COLUMNS[table])) {
      const v = values[col];
      out[col] = v === undefined || (v === null && def !== null) ? structuredClone(def) : v;
    }
    tables[table].push(out);
    return out;
  };
  const unmapped = (kind, doc, known) => {
    for (const k of Object.keys(doc.data)) {
      if (!known.includes(k)) (report.unmappedFields[`${kind}.${k}`] ??= []).push(doc.id);
    }
  };
  const addFile = (bucket, path, bytes, mime, sourceRef) => {
    const digest = sha256(bytes);
    const fullPath = path.replace('{sha}', digest.slice(0, 16));
    files.push({ bucket, path: fullPath, mime, sha256: digest, size: bytes.length, base64: bytes.toString('base64'), source: sourceRef });
    return { path: fullPath, sha256: digest, size: bytes.length };
  };
  /** A data URL from a document field → a Storage object; null if empty or not a usable image. */
  const dataUrlFile = (value, bucket, path, sourceRef, accept) => {
    if (typeof value !== 'string' || !value) return null;
    const m = value.match(DATA_URL);
    if (!m) {
      report.fileProblems.push({ source: sourceRef, problem: 'not a base64 data URL; kept out' });
      return null;
    }
    const bytes = Buffer.from(m[2].replace(/\s+/g, ''), 'base64');
    const mime = sniff(bytes);
    if (!mime || !accept.includes(mime)) {
      report.fileProblems.push({ source: sourceRef, problem: `content is ${mime || 'unknown'} (declared ${m[1]}); kept out` });
      return null;
    }
    if (mime !== m[1].toLowerCase()) report.notes.push(`${sourceRef}: declared ${m[1]}, content is ${mime}`);
    return { ...addFile(bucket, path.replace('{ext}', EXT[mime]), bytes, mime, sourceRef), mime };
  };
  const publicUrl = (bucket, path) => `${supabaseUrl.replace(/\/$/, '')}/storage/v1/object/public/${bucket}/${path}`;

  // --- admins (admins/{uid}; the stray admins/{x}/admins/{y} grants nothing in the rules) ---
  for (const d of take('admins')) {
    unmapped('admins', d, ['note']);
    row('admins', { uid: d.id, note: str(d.data.note), created_at: ts(d.createTime) });
  }
  for (const d of take('admins/admins')) report.skipped.push({ source: d.path, reason: 'subcollection under admins/{uid}: not read by the site or the rules' });

  // --- users ---
  const USER_FIELDS = ['uid', 'email', 'displayName', 'photoURL', 'provider', 'role', 'verified', 'createdAt', 'privacyAcceptedAt',
    'deletionRequestedAt', 'deletionRestore', 'mosqueAlertEmails'];
  const userIds = new Set();
  for (const d of take('users')) {
    const x = d.data;
    const legacy = Object.fromEntries(Object.entries(x).filter(([k]) => !USER_FIELDS.includes(k)));
    if (x.uid !== undefined && x.uid !== d.id) report.notes.push(`users/${d.id}: uid field differs from the document id (id kept)`);
    let photoUrl = typeof x.photoURL === 'string' && x.photoURL ? x.photoURL : null;
    if (photoUrl?.startsWith('data:image/svg+xml')) {
      // A drawn avatar of the sign-in provider: the same picture stays in the Firebase Auth profile, which is what
      // the site shows. SVG is not accepted in the public bucket (it could carry scripts).
      report.notes.push(`users/${d.id}.photoURL: SVG avatar of the sign-in provider, kept in Firebase Auth only`);
      photoUrl = null;
    } else if (photoUrl?.startsWith('data:')) {
      const f = dataUrlFile(photoUrl, 'photos', `${d.id}/account-{sha}.{ext}`, `users/${d.id}.photoURL`, ['image/jpeg', 'image/png', 'image/webp']);
      photoUrl = f ? publicUrl('photos', f.path) : null;
    } else if (photoUrl && !/^https:\/\//.test(photoUrl)) {
      report.fileProblems.push({ source: `users/${d.id}.photoURL`, problem: 'not an https URL; kept out' });
      photoUrl = null;
    }
    userIds.add(d.id);
    row('users', {
      uid: d.id, email: str(x.email), display_name: str(x.displayName), photo_url: photoUrl, provider: str(x.provider),
      role: x.role, verified: bool(x.verified), created_at: ts(x.createdAt), privacy_accepted_at: ts(x.privacyAcceptedAt),
      deletion_requested_at: ts(x.deletionRequestedAt), deletion_restore: obj(x.deletionRestore),
      mosque_alert_emails: bool(x.mosqueAlertEmails, true), legacy, updated_at: ts(x.createdAt) || new Date(0).toISOString(),
    });
  }

  // --- imams, contacts, private documents, recitations ---
  const IMAM_FIELDS = ['ownerUid', 'name', 'age', 'country', 'nationality', 'titles', 'currentJob', 'experiences', 'certificates',
    'preferredLocations', 'languageList', 'maritalStatus', 'khateeb', 'livesInEurope', 'recitationMeta', 'hasVisa', 'visaDetails',
    'hasCerts', 'degree', 'riwaya', 'languages', 'germanLevel', 'youtubeUrl', 'cvText', 'availabilityState', 'ramadanNote',
    'availableAfterDate', 'photo', 'visaFilePath', 'visaFileName', 'certsFilePath', 'certsFileName', 'approvalStatus', 'isVerified',
    'createdAt', 'updatedAt'];
  const imams = new Map();
  for (const d of take('imams')) {
    const x = d.data;
    unmapped('imams', d, IMAM_FIELDS);
    const photo = dataUrlFile(x.photo, 'photos', `${x.ownerUid}/imam-${d.id}-{sha}.{ext}`, `imams/${d.id}.photo`, ['image/jpeg', 'image/png', 'image/webp']);
    const r = row('imams', {
      id: d.id, owner_uid: x.ownerUid, name: str(x.name), age: int(x.age), country: str(x.country), nationality: str(x.nationality),
      titles: list(x.titles), current_job: str(x.currentJob), experiences: list(x.experiences), certificates: list(x.certificates),
      preferred_locations: list(x.preferredLocations), language_list: list(x.languageList), marital_status: str(x.maritalStatus),
      khateeb: obj(x.khateeb), lives_in_europe: bool(x.livesInEurope), recitation_meta: obj(x.recitationMeta),
      has_visa: x.hasVisa ?? 'no', visa_details: str(x.visaDetails), has_certs: x.hasCerts ?? 'no', degree: str(x.degree),
      riwaya: str(x.riwaya), languages: str(x.languages), german_level: str(x.germanLevel), youtube_url: str(x.youtubeUrl),
      cv_text: str(x.cvText), availability_state: x.availabilityState ?? 'available_now', ramadan_note: str(x.ramadanNote),
      available_after_date: str(x.availableAfterDate), photo_path: photo?.path ?? null,
      visa_file_path: x.visaFilePath || null, visa_file_name: x.visaFileName || null,
      certs_file_path: x.certsFilePath || null, certs_file_name: x.certsFileName || null,
      approval_status: x.approvalStatus, is_verified: bool(x.isVerified), created_at: ts(x.createdAt), updated_at: ts(x.updatedAt) || ts(x.createdAt),
    });
    imams.set(d.id, r);
  }
  for (const d of take('imamContacts')) {
    unmapped('imamContacts', d, ['ownerUid', 'phone', 'whatsapp', 'email']);
    if (!imams.has(d.id)) {
      report.skipped.push({ source: d.path, reason: 'contact of an imam profile that no longer exists' });
      continue;
    }
    row('imam_contacts', { imam_id: d.id, owner_uid: d.data.ownerUid ?? imams.get(d.id).owner_uid, phone: str(d.data.phone), whatsapp: str(d.data.whatsapp), email: str(d.data.email) });
  }

  const chunksOf = (kind) => {
    const byParent = new Map();
    for (const c of take(kind)) {
      if (!byParent.has(c.parentId)) byParent.set(c.parentId, new Map());
      byParent.get(c.parentId).set(c.id, str(c.data.data));
    }
    return byParent;
  };
  const docChunks = chunksOf('privateDocs/chunks');
  const referenced = new Set();
  for (const r of imams.values()) for (const p of [r.visa_file_path, r.certs_file_path]) if (p) referenced.add(p);
  for (const d of take('privateDocs')) {
    const x = d.data;
    unmapped('privateDocs', d, ['ownerUid', 'imamId', 'kind', 'name', 'mime', 'size', 'chunkCount', 'createdAt']);
    const parts = docChunks.get(d.id) || new Map();
    const n = int(x.chunkCount);
    const missing = Array.from({ length: n }, (_, i) => String(i)).filter((i) => !parts.has(i));
    if (!imams.has(x.imamId)) {
      report.skipped.push({ source: d.path, reason: 'private document of an imam profile that no longer exists' });
      continue;
    }
    if (missing.length) {
      report.fileProblems.push({ source: d.path, problem: `chunks ${missing.join(',')} missing; kept out` });
      continue;
    }
    const bytes = Buffer.from(Array.from({ length: n }, (_, i) => parts.get(String(i))).join(''), 'base64');
    const mime = sniff(bytes);
    if (mime !== x.mime) {
      report.fileProblems.push({ source: d.path, problem: `content is ${mime || 'unknown'}, declared ${x.mime}; kept out` });
      continue;
    }
    if (Math.abs(bytes.length - int(x.size)) > 3) report.notes.push(`${d.path}: size ${x.size} declared, ${bytes.length} decoded`);
    const f = addFile('private-docs', `${x.ownerUid}/${d.id}-{sha}.${EXT[mime]}`, bytes, mime, d.path);
    if (!referenced.has(`privateDocs/${d.id}`)) report.notes.push(`${d.path}: not referenced by its imam profile (kept)`);
    row('private_docs', {
      id: d.id, owner_uid: x.ownerUid, imam_id: x.imamId, kind: x.kind, name: str(x.name).slice(0, 150) || `${x.kind}.${EXT[mime]}`, mime,
      size: bytes.length, storage_path: f.path, sha256: f.sha256, created_at: ts(x.createdAt),
    });
  }
  for (const r of imams.values()) {
    for (const k of ['visa', 'certs']) {
      const p = r[`${k}_file_path`];
      if (p && !tables.private_docs.some((pd) => `privateDocs/${pd.id}` === p)) {
        report.notes.push(`imams/${r.id}.${k}FilePath points to ${p}, which has no stored file (kept as it was)`);
      }
    }
  }

  for (const d of take('recitations')) {
    const x = d.data;
    unmapped('recitations', d, ['ownerUid', 'audio', 'kind', 'title', 'durationSec', 'visibility', 'createdAt']);
    if (!imams.has(d.id)) {
      report.skipped.push({ source: d.path, reason: 'recitation of an imam profile that no longer exists' });
      continue;
    }
    const f = dataUrlFile(x.audio, 'recitations', `${d.id}/{sha}.{ext}`, `${d.path}.audio`, ['audio/mpeg']);
    if (!f) continue;
    row('recitations', {
      imam_id: d.id, owner_uid: x.ownerUid, kind: x.kind, title: str(x.title), duration_sec: Number(x.durationSec), visibility: x.visibility,
      storage_path: f.path, size: f.size, sha256: f.sha256, created_at: ts(x.createdAt),
    });
  }
  // The public summary on the imam must match the stored recitation (the trigger keeps it so from now on).
  for (const r of imams.values()) {
    const rec = tables.recitations.find((x) => x.imam_id === r.id);
    if (!rec && r.recitation_meta) report.notes.push(`imams/${r.id}: recitationMeta without a stored recitation (kept as it was)`);
  }

  // --- mosques ---
  const MOSQUE_FIELDS = ['ownerUid', 'mosqueName', 'legalName', 'country', 'city', 'fullAddress', 'lookingType', 'riwayaRequired',
    'activeState', 'requirements', 'details', 'salaryAndBenefits', 'housingProvided', 'photo', 'approvalStatus', 'approvedAt', 'createdAt', 'updatedAt'];
  const mosques = new Set();
  for (const d of take('mosques')) {
    const x = d.data;
    unmapped('mosques', d, MOSQUE_FIELDS);
    const photo = dataUrlFile(x.photo, 'photos', `${x.ownerUid}/mosque-${d.id}-{sha}.{ext}`, `mosques/${d.id}.photo`, ['image/jpeg', 'image/png', 'image/webp']);
    mosques.add(d.id);
    row('mosques', {
      id: d.id, owner_uid: x.ownerUid, mosque_name: str(x.mosqueName), legal_name: str(x.legalName), country: str(x.country), city: str(x.city),
      full_address: str(x.fullAddress), looking_type: str(x.lookingType), riwaya_required: str(x.riwayaRequired), active_state: x.activeState ?? 'active',
      requirements: list(x.requirements), details: str(x.details), salary_and_benefits: str(x.salaryAndBenefits), housing_provided: bool(x.housingProvided),
      photo_path: photo?.path ?? null, approval_status: x.approvalStatus, approved_at: ts(x.approvedAt), created_at: ts(x.createdAt),
      updated_at: ts(x.updatedAt) || ts(x.createdAt),
    });
  }
  for (const d of take('mosqueContacts')) {
    unmapped('mosqueContacts', d, ['ownerUid', 'contactPerson', 'phone', 'whatsapp', 'email']);
    if (!mosques.has(d.id)) {
      report.skipped.push({ source: d.path, reason: 'contact of a mosque that no longer exists' });
      continue;
    }
    row('mosque_contacts', { mosque_id: d.id, owner_uid: d.data.ownerUid, contact_person: str(d.data.contactPerson), phone: str(d.data.phone), whatsapp: str(d.data.whatsapp), email: str(d.data.email) });
  }

  // --- applications, messages, reports, feedback ---
  for (const d of take('applications')) {
    const x = d.data;
    unmapped('applications', d, ['mosqueId', 'mosqueOwnerUid', 'mosqueName', 'imamId', 'imamUid', 'imamName', 'imamCountry', 'imamRiwaya', 'appliedAt', 'status', 'note']);
    if (d.id !== `${x.mosqueId}_${x.imamUid}`) report.notes.push(`${d.path}: id is not {mosqueId}_{imamUid}`);
    row('applications', {
      id: d.id, mosque_id: x.mosqueId, mosque_owner_uid: x.mosqueOwnerUid, mosque_name: str(x.mosqueName), imam_id: x.imamId, imam_uid: x.imamUid,
      imam_name: str(x.imamName), imam_country: str(x.imamCountry), imam_riwaya: str(x.imamRiwaya), applied_at: ts(x.appliedAt),
      status: x.status ?? 'pending', note: str(x.note),
    });
  }
  for (const d of take('messages')) {
    const x = d.data;
    unmapped('messages', d, ['participants', 'senderUid', 'senderType', 'senderName', 'receiverUid', 'receiverType', 'receiverName', 'subject',
      'content', 'sentAt', 'isRead', 'readAt', 'category', 'relatedMosqueId', 'relatedImamId']);
    row('messages', {
      id: d.id, participants: list(x.participants), sender_uid: x.senderUid, sender_type: x.senderType, sender_name: str(x.senderName),
      receiver_uid: x.receiverUid, receiver_type: x.receiverType, receiver_name: str(x.receiverName), subject: str(x.subject), content: str(x.content),
      sent_at: ts(x.sentAt), is_read: bool(x.isRead), read_at: ts(x.readAt), category: x.category,
      related_mosque_id: x.relatedMosqueId || null, related_imam_id: x.relatedImamId || null,
    });
  }
  for (const d of take('reports')) {
    const x = d.data;
    unmapped('reports', d, ['targetType', 'targetId', 'targetName', 'reason', 'details', 'reporterUid', 'reporterRole', 'reportedAt', 'status']);
    row('reports', {
      id: d.id, target_type: x.targetType, target_id: str(x.targetId), target_name: str(x.targetName), reason: str(x.reason), details: str(x.details),
      reporter_uid: x.reporterUid, reporter_role: str(x.reporterRole), reported_at: ts(x.reportedAt), status: x.status ?? 'pending',
    });
  }
  for (const d of take('feedback')) {
    const x = d.data;
    unmapped('feedback', d, ['kind', 'name', 'email', 'message', 'senderUid', 'createdAt', 'status']);
    row('feedback', {
      id: d.id, kind: x.kind, name: str(x.name), email: str(x.email), message: str(x.message), sender_uid: x.senderUid || null,
      created_at: ts(x.createdAt), status: x.status ?? 'new',
    });
  }

  // --- testimonials ---
  const testimonials = new Set();
  for (const d of take('testimonials')) {
    const x = d.data;
    unmapped('testimonials', d, ['name', 'role', 'bio', 'city', 'idea', 'design', 'suggestions', 'text', 'createdAt', 'status', 'pinned', 'uid', 'editedAt']);
    testimonials.add(d.id);
    row('testimonials', {
      id: d.id, name: str(x.name), role: x.role, bio: str(x.bio), city: str(x.city), idea: str(x.idea), design: str(x.design),
      suggestions: str(x.suggestions), text: typeof x.text === 'string' ? x.text : null, created_at: ts(x.createdAt),
      status: x.status ?? 'pending', pinned: bool(x.pinned), uid: x.uid || null, edited_at: ts(x.editedAt),
    });
  }
  for (const d of take('testimonialContacts')) {
    unmapped('testimonialContacts', d, ['contact', 'createdAt']);
    if (!testimonials.has(d.id)) {
      report.skipped.push({ source: d.path, reason: 'contact of an opinion that no longer exists' });
      continue;
    }
    row('testimonial_contacts', { testimonial_id: d.id, contact: str(d.data.contact), created_at: ts(d.data.createdAt) });
  }

  // --- community ---
  for (const d of take('communitySettings')) {
    const x = d.data;
    const known = ['postingEnabled', 'categories', 'libraryCategories', 'templates'];
    row('community_settings', {
      id: d.id, posting_enabled: bool(x.postingEnabled, true), categories: Array.isArray(x.categories) ? x.categories : null,
      library_categories: Array.isArray(x.libraryCategories) ? x.libraryCategories : null, templates: obj(x.templates),
      extra: Object.fromEntries(Object.entries(x).filter(([k]) => !known.includes(k))),
    });
  }
  const mediaRows = new Map();
  for (const d of take('media')) {
    const x = d.data;
    unmapped('media', d, ['ownerUid', 'data', 'createdAt']);
    const f = dataUrlFile(x.data, 'community', `images/${x.ownerUid}/${d.id}-{sha}.{ext}`, `${d.path}.data`, ['image/jpeg', 'image/png', 'image/webp']);
    if (!f) continue;
    mediaRows.set(d.id, row('media', { id: d.id, owner_uid: x.ownerUid, storage_path: f.path, mime: f.mime, size: f.size, sha256: f.sha256, created_at: ts(x.createdAt) }));
  }
  const fileChunks = chunksOf('files/chunks');
  const fileRows = new Map();
  for (const d of take('files')) {
    const x = d.data;
    unmapped('files', d, ['ownerUid', 'name', 'size', 'chunkCount', 'mime', 'createdAt']);
    const parts = fileChunks.get(d.id) || new Map();
    const n = int(x.chunkCount);
    const missing = Array.from({ length: n }, (_, i) => String(i)).filter((i) => !parts.has(i));
    if (missing.length) {
      report.fileProblems.push({ source: d.path, problem: `chunks ${missing.join(',')} missing; kept out` });
      continue;
    }
    const bytes = Buffer.from(Array.from({ length: n }, (_, i) => parts.get(String(i))).join(''), 'base64');
    if (sniff(bytes) !== 'application/pdf') {
      report.fileProblems.push({ source: d.path, problem: 'content is not a PDF; kept out' });
      continue;
    }
    if (bytes.length !== int(x.size)) report.notes.push(`${d.path}: size ${x.size} declared, ${bytes.length} decoded`);
    const f = addFile('community', `files/${x.ownerUid}/${d.id}-{sha}.pdf`, bytes, 'application/pdf', d.path);
    fileRows.set(d.id, row('files', { id: d.id, owner_uid: x.ownerUid, name: str(x.name), size: bytes.length, mime: 'application/pdf', storage_path: f.path, sha256: f.sha256, created_at: ts(x.createdAt) }));
  }

  const posts = new Set();
  for (const d of take('posts')) {
    const x = d.data;
    unmapped('posts', d, ['authorUid', 'authorName', 'authorImamId', 'type', 'category', 'title', 'body', 'images', 'files', 'poll', 'pollCounts',
      'status', 'pinned', 'inLibrary', 'libraryCategory', 'likeCount', 'dislikeCount', 'commentCount', 'lastCommentId', 'createdAt', 'updatedAt', 'publishedAt']);
    const images = list(x.images).filter((id) => {
      if (mediaRows.has(id)) return true;
      report.notes.push(`${d.path}: image ${id} has no stored file (left out of the post)`);
      return false;
    });
    const attached = list(x.files).filter((f) => {
      if (fileRows.has(f?.id)) return true;
      report.notes.push(`${d.path}: attachment ${f?.id} has no stored file (left out of the post)`);
      return false;
    });
    posts.add(d.id);
    row('posts', {
      id: d.id, author_uid: x.authorUid, author_name: str(x.authorName), author_imam_id: str(x.authorImamId), type: x.type, category: str(x.category),
      title: str(x.title), body: str(x.body), images, files: attached, poll: obj(x.poll), poll_counts: list(x.pollCounts), status: x.status ?? 'draft',
      pinned: bool(x.pinned), in_library: bool(x.inLibrary), library_category: str(x.libraryCategory), like_count: int(x.likeCount),
      dislike_count: int(x.dislikeCount), comment_count: int(x.commentCount), last_comment_id: str(x.lastCommentId), created_at: ts(x.createdAt),
      updated_at: ts(x.updatedAt) || ts(x.createdAt), published_at: ts(x.publishedAt),
    });
  }
  const sub = (kind, table, build, fields) => {
    for (const d of take(kind)) {
      unmapped(kind, d, fields);
      if (!posts.has(d.parentId)) {
        report.skipped.push({ source: d.path, reason: 'belongs to a post that no longer exists' });
        continue;
      }
      row(table, build(d));
    }
  };
  sub('posts/votes', 'post_votes', (d) => ({ post_id: d.parentId, uid: d.id, value: int(d.data.value) }), ['value']);
  sub('posts/pollVotes', 'post_poll_votes', (d) => ({ post_id: d.parentId, uid: d.id, option: int(d.data.option) }), ['option']);
  sub('posts/comments', 'post_comments', (d) => ({
    id: d.id, post_id: d.parentId, author_uid: d.data.authorUid, author_name: str(d.data.authorName), author_imam_id: str(d.data.authorImamId),
    body: str(d.data.body), parent_id: str(d.data.parentId), created_at: ts(d.data.createdAt),
  }), ['authorUid', 'authorName', 'authorImamId', 'body', 'parentId', 'createdAt']);

  for (const d of take('users/saved')) {
    unmapped('users/saved', d, ['savedAt', 'folder']);
    if (!posts.has(d.id)) {
      report.skipped.push({ source: d.path, reason: 'saved post that no longer exists' });
      continue;
    }
    row('saved_posts', { uid: d.parentId, post_id: d.id, saved_at: ts(d.data.savedAt), folder: str(d.data.folder) });
  }
  for (const d of take('users/notifications')) {
    const x = d.data;
    unmapped('users/notifications', d, ['type', 'postId', 'postTitle', 'fromUid', 'fromName', 'createdAt', 'read']);
    row('notifications', {
      id: d.id, uid: d.parentId, type: x.type, post_id: str(x.postId), post_title: str(x.postTitle), from_uid: x.fromUid, from_name: str(x.fromName),
      created_at: ts(x.createdAt), read: bool(x.read),
    });
  }

  // --- statistics and home page ---
  for (const kind of ['visits', 'visitors']) {
    for (const d of take(kind)) {
      unmapped(kind, d, ['at']);
      row(kind, { id: d.id, at: ts(d.data.at) });
    }
  }
  for (const d of take('profileStats')) {
    unmapped('profileStats', d, ['views', 'plays']);
    if (!/^(imam|mosque)_[A-Za-z0-9_-]{1,80}$/.test(d.id)) {
      report.skipped.push({ source: d.path, reason: 'counter id not in the {imam|mosque}_{id} form' });
      continue;
    }
    row('profile_stats', { id: d.id, views: int(d.data.views), plays: int(d.data.plays) });
  }
  for (const d of take('announcements')) {
    const x = d.data;
    unmapped('announcements', d, ['chip', 'title', 'text', 'cta', 'target', 'url', 'image', 'order', 'active', 'createdAt', 'updatedAt']);
    const image = dataUrlFile(x.image, 'photos', `announcements/${d.id}-{sha}.{ext}`, `${d.path}.image`, ['image/jpeg', 'image/png', 'image/webp']);
    row('announcements', {
      id: d.id, chip: str(x.chip), title: str(x.title), text: str(x.text), cta: str(x.cta), target: x.target, url: str(x.url),
      image_path: image?.path ?? null, sort_order: int(x.order), active: bool(x.active, true), created_at: ts(x.createdAt), updated_at: ts(x.updatedAt) || ts(x.createdAt),
    });
  }
  for (const d of take('siteSettings')) {
    const x = d.data;
    unmapped('siteSettings', d, d.id === 'support' ? ['enabled', 'handle', 'people', 'mosques'] : ['showDefaultSlides']);
    row('site_settings', { id: d.id, show_default_slides: x.showDefaultSlides !== false, enabled: x.enabled, handle: x.handle, people: x.people, mosques: x.mosques });
  }
  for (const d of take('profileEdits')) {
    const x = d.data;
    unmapped('profileEdits', d, ['targetType', 'targetId', 'targetName', 'ownerUid', 'editorUid', 'at', 'changes', 'photoChanged', 'reviewedAt', 'reviewedBy', 'revertedAt']);
    row('profile_edits', {
      id: d.id, target_type: x.targetType, target_id: str(x.targetId), target_name: str(x.targetName).slice(0, 150), owner_uid: x.ownerUid,
      editor_uid: x.editorUid, at: ts(x.at) || ts(d.createTime), changes: obj(x.changes), photo_changed: bool(x.photoChanged),
      reviewed_at: ts(x.reviewedAt), reviewed_by: x.reviewedBy ?? null, reverted_at: ts(x.revertedAt),
    });
  }

  // --- state of the scheduled jobs ---
  for (const d of take('jobState')) row('job_state', { id: d.id, data: d.data, updated_at: ts(d.data.updatedAt) || new Date(0).toISOString() });
  for (const d of take('welcomes')) {
    const x = d.data;
    unmapped('welcomes', d, ['kind', 'ownerUid', 'name', 'sentAt', 'email', 'emailId', 'emailedAt']);
    row('welcomes', {
      id: d.id, kind: x.kind ?? null, owner_uid: x.ownerUid ?? null, name: x.name ?? null, sent_at: ts(x.sentAt),
      email: x.email ?? null, email_id: x.emailId ?? null, emailed_at: ts(x.emailedAt),
    });
  }
  for (const d of take('feedbackEmails')) {
    unmapped('feedbackEmails', d, ['resendId', 'sentAt']);
    row('feedback_emails', { id: d.id, resend_id: d.data.resendId ?? null, sent_at: ts(d.data.sentAt) });
  }
  for (const d of take('mosqueAnnouncements')) {
    const x = d.data;
    const known = ['mosqueName', 'sentAt', 'imams', 'email', 'emailedTo', 'emailedAt'];
    row('mosque_announcements', {
      id: d.id, mosque_name: x.mosqueName ?? null, sent_at: ts(x.sentAt), imams: typeof x.imams === 'number' ? x.imams : null,
      email: x.email ?? null, emailed_to: list(x.emailedTo), emailed_at: ts(x.emailedAt),
      data: Object.fromEntries(Object.entries(x).filter(([k]) => !known.includes(k))),
    });
  }

  for (const kind of source.kinds) {
    if (!handled.has(kind)) report.skipped.push({ source: kind, reason: 'collection not known to the migration' });
  }
  return { tables, files, report };
}
