#!/usr/bin/env node
/**
 * E-mails every new «راسل الإدارة» message (feedback/{id}) to the admin mailbox, so it doesn't have to be
 * checked in the admin panel. Sent through Resend (https://resend.com), from the alerts.aemmah.com subdomain
 * (kept apart from aemmah.com, whose mail is Zoho's), with Reply-To set to the visitor's e-mail when there is one.
 * Run by .github/workflows/email-feedback.yml.
 *
 * Only messages created on or after SINCE are sent, each one once: the job keeps feedbackEmails/{id}
 * (no website user can read or write that collection).
 *
 * Environment:
 *   ACCESS_TOKEN    OAuth token with the cloud-platform scope (the emulators accept "owner")
 *   PROJECT_ID      Firebase project id
 *   DATABASE_ID     Firestore database id
 *   RESEND_API_KEY  Resend API key (Sending access is enough)
 *   MAIL_FROM       default «منصة أئمة <contact@alerts.aemmah.com>»; the domain must be verified in Resend
 *   MAIL_TO         default admin@aemmah.com
 *   SINCE           ISO date; older messages are skipped (default 2026-12-02)
 *   DRY_RUN=1       only list what would be sent
 *   FIRESTORE_BASE  default https://firestore.googleapis.com   (emulator: http://127.0.0.1:8085)
 *   RESEND_BASE     default https://api.resend.com
 */

const env = process.env;
const TOKEN = env.ACCESS_TOKEN;
const PROJECT = env.PROJECT_ID;
const DATABASE = env.DATABASE_ID || '(default)';
const RESEND_KEY = env.RESEND_API_KEY;
const FROM = env.MAIL_FROM || 'منصة أئمة <contact@alerts.aemmah.com>';
const TO = env.MAIL_TO || 'admin@aemmah.com';
const SINCE = env.SINCE || '2026-12-02';
const DRY = env.DRY_RUN === '1';
const FS = (env.FIRESTORE_BASE || 'https://firestore.googleapis.com').replace(/\/$/, '');
const RESEND = (env.RESEND_BASE || 'https://api.resend.com').replace(/\/$/, '');

if (!TOKEN || !PROJECT || (!RESEND_KEY && !DRY)) {
  console.error('ACCESS_TOKEN, PROJECT_ID and RESEND_API_KEY are required.');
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
const fields = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, str(v)]));
const get = (doc, k) => doc.fields?.[k]?.stringValue ?? '';

const KINDS = { message: 'رسالة', suggestion: 'اقتراح', problem: 'مشكلة' };
const isEmail = (s) => /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(s);
/** One line, no control characters, for the subject. */
const oneLine = (s, max) => s.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);

export function feedbackEmail(id, f) {
  const kind = KINDS[f.kind] || 'رسالة';
  const name = oneLine(f.name, 120) || 'زائر';
  return {
    from: FROM,
    to: [TO],
    ...(isEmail(f.email) ? { reply_to: f.email } : {}),
    subject: `[منصة أئمة] ${kind} من ${name}`,
    text: `من صفحة «راسل الإدارة» (${kind}):

الاسم: ${name}
البريد: ${f.email || '— (لم يترك بريداً)'}
${f.senderUid ? `حساب في المنصة: ${f.senderUid}\n` : ''}التاريخ: ${f.createdAt}

${f.message}

—
${isEmail(f.email) ? 'للرد: اضغط «رد» في بريدك، فيصل الرد إلى المرسل مباشرة.\n' : ''}وتجدها أيضاً في لوحة الإدارة ← رسائل الزوار (رقمها ${id}).
https://aemmah.com/#/admin`,
  };
}

async function send(id, email) {
  const res = await fetch(`${RESEND}/emails`, {
    method: 'POST',
    // Same key for 24 h → Resend sends it only once, even if the job is retried before feedbackEmails/{id} is written.
    headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `feedback-${id}` },
    body: JSON.stringify(email),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Resend → ${res.status} ${text.slice(0, 300)}`);
  return JSON.parse(text).id;
}

async function main() {
  const out = await api('POST', `${FS}/v1/${ROOT}:runQuery`, {
    structuredQuery: {
      from: [{ collectionId: 'feedback' }],
      where: { fieldFilter: { field: { fieldPath: 'createdAt' }, op: 'GREATER_THAN_OR_EQUAL', value: str(SINCE) } },
      orderBy: [{ field: { fieldPath: 'createdAt' } }],
    },
  });
  const items = (out || []).filter((r) => r.document).map((r) => r.document);
  let sent = 0;
  let failed = 0;
  for (const d of items) {
    const id = d.name.split('/').pop();
    if (await api('GET', `${FS}/v1/${ROOT}/feedbackEmails/${id}`)) continue; // already e-mailed
    const f = Object.fromEntries(['kind', 'name', 'email', 'message', 'senderUid', 'createdAt'].map((k) => [k, get(d, k)]));
    console.log(`${DRY ? '[dry run] ' : ''}e-mail → ${KINDS[f.kind] || f.kind} from ${oneLine(f.name, 120) || '?'} (${id})`);
    if (DRY) continue;
    try {
      const resendId = await send(id, feedbackEmail(id, f));
      await api('PATCH', `${FS}/v1/${ROOT}/feedbackEmails/${id}`, { fields: fields({ sentAt: new Date().toISOString(), resendId }) });
      sent++;
    } catch (e) {
      // Keep going; it is tried again on the next run.
      console.error(`  failed: ${e.message}`);
      failed++;
    }
  }
  console.log(`${sent} e-mail(s) ${DRY ? 'would be ' : ''}sent to ${TO}${failed ? `, ${failed} failed` : ''}; ${items.length} message(s) since ${SINCE}.`);
  if (env.GITHUB_STEP_SUMMARY) {
    const { appendFileSync } = await import('node:fs');
    appendFileSync(env.GITHUB_STEP_SUMMARY, `### Contact-form e-mails\n${sent} sent to ${TO}${failed ? `, **${failed} failed**` : ''} (${items.length} messages since ${SINCE}).\n`);
  }
  if (failed) process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message); process.exit(1); });
