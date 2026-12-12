#!/usr/bin/env node
/**
 * When an admin approves a new mosque, tells the imams once, in their inbox on the platform («إدارة منصة أئمة»):
 * which mosque, where, what it is looking for, a link to the full ad, and a kind request to apply or write to
 * the mosque only if their profile meets its requirements and the mosque suits them.
 * Run by .github/workflows/hourly-jobs.yml.
 *
 * Who gets it: every imam whose profile is approved and not paused, except the mosque's own owner.
 * Each mosque is announced once: the job keeps mosqueAnnouncements/{mosqueId}, and how far it got in
 * jobState/announce-new-mosques (no website user can read or write either collection).
 *
 * New mosques are found by mosques.approvedAt (set by the admin panel on the first approval). On the very first
 * run, mosques approved before that field existed are found by approvalStatus, and announced if they were
 * created on or after SINCE (updatedAt is not used: an old mosque that was only edited is not new).
 *
 * Environment:
 *   ACCESS_TOKEN    OAuth token with the cloud-platform scope (the emulators accept "owner")
 *   PROJECT_ID      Firebase project id
 *   DATABASE_ID     Firestore database id
 *   SINCE           ISO date for that first run (default 2026-12-11)
 *   DRY_RUN=1       only list what would be sent
 *   FIRESTORE_BASE  default https://firestore.googleapis.com   (emulator: http://127.0.0.1:8085)
 */
import { randomBytes } from 'node:crypto';

const env = process.env;
const TOKEN = env.ACCESS_TOKEN;
const PROJECT = env.PROJECT_ID;
const DATABASE = env.DATABASE_ID || '(default)';
const SINCE = env.SINCE || '2026-12-11';
const DRY = env.DRY_RUN === '1';
const FS = (env.FIRESTORE_BASE || 'https://firestore.googleapis.com').replace(/\/$/, '');

if (!TOKEN || !PROJECT) {
  console.error('ACCESS_TOKEN and PROJECT_ID are required.');
  process.exit(1);
}

const DB = `projects/${PROJECT}/databases/${DATABASE}`;
const ROOT = `${DB}/documents`;
const headers = { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json', 'x-goog-user-project': PROJECT };

async function api(method, url, body) {
  const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  if (res.status === 404 && method === 'GET') return null;
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${url} → ${res.status} ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}

const str = (v) => ({ stringValue: String(v) });
const fields = (o) =>
  Object.fromEntries(
    Object.entries(o).map(([k, v]) => [
      k,
      Array.isArray(v) ? { arrayValue: { values: v.map(str) } } : typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? { integerValue: String(v) } : str(v),
    ])
  );
const get = (doc, k) => doc.fields?.[k]?.stringValue ?? '';
const getBool = (doc, k) => doc.fields?.[k]?.booleanValue === true;
const idOf = (doc) => doc.name.split('/').pop();

async function runQuery(structuredQuery) {
  const out = await api('POST', `${FS}/v1/${ROOT}:runQuery`, { structuredQuery });
  return (out || []).filter((r) => r.document).map((r) => r.document);
}

/** Name without a leading «الشيخ» (the message adds it). */
const shortName = (n) => (n || '').trim().replace(/^الشيخ\s+/, '');

export function announcementText(imamName, m) {
  const place = [get(m, 'city'), get(m, 'country')].filter(Boolean).join('، ');
  const line = (label, value) => (value ? `• ${label}: ${value}\n` : '');
  return `السلام عليكم ورحمة الله وبركاته، الشيخ ${shortName(imamName)} ✋

انضمّ إلى «منصة أئمة» مسجد جديد، وأحببنا أن تكونوا من أوائل من يعلم به:

${line('المسجد', get(m, 'mosqueName'))}${line('المكان', place)}${line('يبحث عن', get(m, 'lookingType'))}${line('الرواية المطلوبة', get(m, 'riwayaRequired'))}• السكن: ${getBool(m, 'housingProvided') ? 'متوفر' : 'غير متوفر'}

الإعلان كاملاً بشروطه:
https://aemmah.com/#/mosques/${idOf(m)}

نرجو منكم، بارك الله فيكم، أن تطّلعوا على الإعلان وشروطه أولاً، وألّا تتقدّموا إليه أو تراسلوا المسجد إلا إذا كان ملفكم مناسباً لمتطلباته، وكان المسجد مناسباً لكم أيضاً. فهذا يحفظ وقت الجميع، ويزيد ثقة المساجد بأئمة المنصة.

وإن لم يكن مناسباً لكم فلا حاجة للرد على هذه الرسالة.

إدارة منصة أئمة — aemmah.com`;
}

const subjectFor = (m) => `مسجد جديد على المنصة: ${get(m, 'mosqueName')}${get(m, 'city') ? ` (${get(m, 'city')})` : ''}`;

/** Firestore-style random document id. */
const newId = () => {
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  return [...randomBytes(20)].map((b) => abc[b % abc.length]).join('');
};

/** Imams who get the announcement: approved, published (not paused), with an owner. */
async function recipients() {
  const imams = await runQuery({
    from: [{ collectionId: 'imams' }],
    where: { fieldFilter: { field: { fieldPath: 'approvalStatus' }, op: 'EQUAL', value: str('approved') } },
  });
  return imams.filter((d) => get(d, 'ownerUid') && get(d, 'availabilityState') !== 'paused');
}

/** Writes the messages, up to 400 per commit. */
async function sendAll(messages) {
  for (let i = 0; i < messages.length; i += 400) {
    const writes = messages.slice(i, i + 400).map((f) => ({
      update: { name: `${ROOT}/messages/${newId()}`, fields: fields(f) },
      currentDocument: { exists: false },
    }));
    await api('POST', `${FS}/v1/${DB}/documents:commit`, { writes });
  }
}

const STATE = `${FS}/v1/${ROOT}/jobState/announce-new-mosques`;
// approvedAt comes from the admin's clock: read a day back, mosqueAnnouncements/{id} prevents doubles.
const OVERLAP_MS = 24 * 60 * 60 * 1000;

async function main() {
  const startedAt = new Date().toISOString();
  const state = await api('GET', STATE);
  const saved = state ? get(state, 'approvedAt') : '';
  let candidates;
  if (!state) {
    // First run: also the mosques approved before approvedAt existed.
    const approved = await runQuery({
      from: [{ collectionId: 'mosques' }],
      where: { fieldFilter: { field: { fieldPath: 'approvalStatus' }, op: 'EQUAL', value: str('approved') } },
    });
    candidates = approved.filter((m) => (get(m, 'approvedAt') || get(m, 'createdAt')) >= SINCE);
  } else {
    const from = saved ? new Date(Date.parse(saved) - OVERLAP_MS).toISOString() : SINCE;
    candidates = await runQuery({
      from: [{ collectionId: 'mosques' }],
      where: { fieldFilter: { field: { fieldPath: 'approvedAt' }, op: 'GREATER_THAN_OR_EQUAL', value: str(from) } },
      orderBy: [{ field: { fieldPath: 'approvedAt' } }],
    });
  }

  let imams = null;
  let announced = 0;
  let sentMessages = 0;
  for (const m of candidates) {
    const id = idOf(m);
    if (get(m, 'approvalStatus') !== 'approved' || get(m, 'activeState') === 'closed') continue;
    if (await api('GET', `${FS}/v1/${ROOT}/mosqueAnnouncements/${id}`)) continue; // already announced
    imams ??= await recipients();
    const to = imams.filter((d) => get(d, 'ownerUid') !== get(m, 'ownerUid'));
    console.log(`${DRY ? '[dry run] ' : ''}new mosque ${get(m, 'mosqueName')} (${id}) → ${to.length} imam(s)`);
    if (DRY) {
      announced++;
      sentMessages += to.length;
      continue;
    }
    const now = new Date().toISOString();
    await sendAll(
      to.map((d) => ({
        participants: ['admin', get(d, 'ownerUid')],
        senderUid: 'admin',
        senderType: 'admin',
        senderName: 'إدارة منصة أئمة',
        receiverUid: get(d, 'ownerUid'),
        receiverType: 'imam',
        receiverName: get(d, 'name'),
        subject: subjectFor(m),
        content: announcementText(get(d, 'name'), m),
        sentAt: now,
        isRead: false,
        category: 'admin_alert',
        relatedMosqueId: id,
      }))
    );
    await api('PATCH', `${FS}/v1/${ROOT}/mosqueAnnouncements/${id}`, {
      fields: fields({ sentAt: now, mosqueName: get(m, 'mosqueName'), imams: to.length }),
    });
    announced++;
    sentMessages += to.length;
  }

  // Errors above stop the run before this point, so the position only moves once every mosque was handled.
  const newest = candidates.map((m) => get(m, 'approvedAt')).filter(Boolean).sort().at(-1) || '';
  const next = newest && newest < startedAt ? newest : startedAt;
  if (!DRY && next > saved) await api('PATCH', STATE, { fields: fields({ approvedAt: next, updatedAt: startedAt }) });

  const line = `${announced} new mosque(s) ${DRY ? 'would be ' : ''}announced, ${sentMessages} message(s); ${candidates.length} mosque(s) read.`;
  console.log(line);
  if (env.GITHUB_STEP_SUMMARY) {
    const { appendFileSync } = await import('node:fs');
    appendFileSync(env.GITHUB_STEP_SUMMARY, `### New mosques\n${line}\n`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message); process.exit(1); });
