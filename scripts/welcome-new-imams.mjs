#!/usr/bin/env node
/**
 * Welcome message for newly registered imams, sent once into their inbox on the platform
 * («إدارة منصة أئمة»), reminding them what makes a profile reach mosques: photo, recitation sample,
 * certificates, experience… Run by .github/workflows/welcome-new-imams.yml.
 *
 * Only imam profiles created on or after SINCE get it, each one once: the job keeps welcomes/{imamId}, and
 * how far it got in jobState/welcome-new-imams (no website user can read or write either collection).
 *
 * Environment:
 *   ACCESS_TOKEN    OAuth token with the cloud-platform scope (the emulators accept "owner")
 *   PROJECT_ID      Firebase project id
 *   DATABASE_ID     Firestore database id
 *   SINCE           ISO date; imams created before it are skipped (default 2026-12-01)
 *   DRY_RUN=1       only list who would get the message
 *   FIRESTORE_BASE  default https://firestore.googleapis.com   (emulator: http://127.0.0.1:8085)
 */

const env = process.env;
const TOKEN = env.ACCESS_TOKEN;
const PROJECT = env.PROJECT_ID;
const DATABASE = env.DATABASE_ID || '(default)';
const SINCE = env.SINCE || '2026-12-01';
const DRY = env.DRY_RUN === '1';
const FS = (env.FIRESTORE_BASE || 'https://firestore.googleapis.com').replace(/\/$/, '');

if (!TOKEN || !PROJECT) {
  console.error('ACCESS_TOKEN and PROJECT_ID are required.');
  process.exit(1);
}

const ROOT = `projects/${PROJECT}/databases/${DATABASE}/documents`;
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
    Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? { arrayValue: { values: v.map(str) } } : typeof v === 'boolean' ? { booleanValue: v } : str(v)])
  );
const get = (doc, k) => doc.fields?.[k]?.stringValue ?? '';

/** Name without a leading «الشيخ» (the message adds it). */
const shortName = (n) => (n || '').trim().replace(/^الشيخ\s+/, '');

export const welcomeText = (name) =>
  `السلام عليكم ورحمة الله وبركاته، الشيخ ${shortName(name)} ✋

أهلاً بكم في «منصة أئمة»، وجزاكم الله خيراً على تسجيلكم.

ليصل ملفكم إلى المساجد بأفضل صورة، نرجو التأكد من:
• صورة شخصية واضحة.
• عيّنة تلاوة قصيرة أو مقطع من خطبة (تسجيل من الهاتف يكفي).
• الشواهد والإجازات وسنواتها.
• الخبرات: أين أممتم أو خطبتم أو حفّظتم القرآن.
• حالة التفرغ محدّثة، ونبذة قصيرة في السيرة الذاتية.

تجدون في «حسابي ← ملفي الشخصي كإمام» قائمة بما ينقص ملفكم.

ويمكنكم تحميل سيرتكم الذاتية صورةً جميلة ونشرها على وسائل التواصل الاجتماعي.
وحين يكتمل عدد مهم من الأئمة سنطلق حملة إعلانية لتصل المنصة إلى أغلب المساجد بإذن الله.

إدارة منصة أئمة — aemmah.com`;

/**
 * Where the last run got to: jobState/welcome-new-imams.createdAt. Each run only reads imams from a day before
 * that point on, so a run with nothing new costs ~2 reads however many imams there are (the free Firestore plan
 * allows 50,000 reads a day for the whole site). createdAt comes from the imam's clock, hence the day of
 * overlap; welcomes/{imamId} keeps an imam from being welcomed twice.
 */
const STATE = `${FS}/v1/${ROOT}/jobState/welcome-new-imams`;
const OVERLAP_MS = 24 * 60 * 60 * 1000;

async function main() {
  const startedAt = new Date().toISOString();
  const state = await api('GET', STATE);
  const saved = state ? get(state, 'createdAt') : '';
  const dayBefore = saved ? new Date(Date.parse(saved) - OVERLAP_MS).toISOString() : '';
  const from = dayBefore > SINCE ? dayBefore : SINCE;
  const out = await api('POST', `${FS}/v1/${ROOT}:runQuery`, {
    structuredQuery: {
      from: [{ collectionId: 'imams' }],
      where: { fieldFilter: { field: { fieldPath: 'createdAt' }, op: 'GREATER_THAN_OR_EQUAL', value: str(from) } },
      orderBy: [{ field: { fieldPath: 'createdAt' } }],
    },
  });
  const imams = (out || []).filter((r) => r.document).map((r) => r.document);
  let sent = 0;
  for (const d of imams) {
    const id = d.name.split('/').pop();
    const owner = get(d, 'ownerUid');
    const name = get(d, 'name');
    if (!owner) continue;
    if (await api('GET', `${FS}/v1/${ROOT}/welcomes/${id}`)) continue; // already welcomed
    console.log(`${DRY ? '[dry run] ' : ''}welcome → ${name} (${id})`);
    if (DRY) continue;
    const now = new Date().toISOString();
    await api('POST', `${FS}/v1/${ROOT}/messages`, {
      fields: fields({
        participants: ['admin', owner],
        senderUid: 'admin',
        senderType: 'admin',
        senderName: 'إدارة منصة أئمة',
        receiverUid: owner,
        receiverType: 'imam',
        receiverName: name,
        subject: 'أهلاً بكم في منصة أئمة: أكملوا ملفكم',
        content: welcomeText(name),
        sentAt: now,
        isRead: false,
        category: 'admin_alert',
        relatedImamId: id,
      }),
    });
    await api('PATCH', `${FS}/v1/${ROOT}/welcomes/${id}`, { fields: fields({ sentAt: now, ownerUid: owner }) });
    sent++;
  }
  // Errors above stop the run before this point, so the position only moves when everyone was handled;
  // never past now, in case an imam's clock is ahead.
  const newest = imams.length ? get(imams[imams.length - 1], 'createdAt') : '';
  const next = newest < startedAt ? newest : startedAt;
  if (!DRY && next > saved) await api('PATCH', STATE, { fields: fields({ createdAt: next, updatedAt: startedAt }) });
  console.log(`${sent} welcome message(s) ${DRY ? 'would be ' : ''}sent; ${imams.length} imam(s) read since ${from}.`);
  if (env.GITHUB_STEP_SUMMARY) {
    const { appendFileSync } = await import('node:fs');
    appendFileSync(env.GITHUB_STEP_SUMMARY, `### Welcome messages\n${sent} sent (${imams.length} imams read since ${from}).\n`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message); process.exit(1); });
