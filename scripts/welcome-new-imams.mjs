#!/usr/bin/env node
/**
 * Welcome message for newly registered imams, sent once into their inbox on the platform
 * («إدارة منصة أئمة»), reminding them what makes a profile reach mosques: photo, recitation sample,
 * certificates, experience… Run by .github/workflows/welcome-new-imams.yml.
 *
 * Only imam profiles created on or after SINCE get it, each one once: the job keeps
 * welcomes/{imamId} (no website user can read or write that collection).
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

async function main() {
  const out = await api('POST', `${FS}/v1/${ROOT}:runQuery`, {
    structuredQuery: {
      from: [{ collectionId: 'imams' }],
      where: { fieldFilter: { field: { fieldPath: 'createdAt' }, op: 'GREATER_THAN_OR_EQUAL', value: str(SINCE) } },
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
  console.log(`${sent} welcome message(s) ${DRY ? 'would be ' : ''}sent; ${imams.length} imam(s) registered since ${SINCE}.`);
  if (env.GITHUB_STEP_SUMMARY) {
    const { appendFileSync } = await import('node:fs');
    appendFileSync(env.GITHUB_STEP_SUMMARY, `### Welcome messages\n${sent} sent (${imams.length} imams registered since ${SINCE}).\n`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message); process.exit(1); });
