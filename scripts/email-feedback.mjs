#!/usr/bin/env node
/**
 * E-mails every new «راسل الإدارة» message (feedback/{id}) to the admin mailbox, so it doesn't have to be
 * checked in the admin panel. Sent through Resend (https://resend.com), from the alerts.aemmah.com subdomain
 * (kept apart from aemmah.com, whose mail is Zoho's), with Reply-To set to the visitor's e-mail when there is one.
 * Run by .github/workflows/hourly-jobs.yml.
 *
 * Only messages created on or after SINCE are sent, each one once: the job keeps feedbackEmails/{id}, and
 * how far it got in jobState/email-feedback (no website user can read or write either collection).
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
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ADMIN_URL = 'https://aemmah.com/#/admin';
/** The app icon, from the live site (e-mail clients don't show SVG or attached-by-path images). */
const LOGO_URL = 'https://aemmah.com/icon-192.png';
const when = (iso) => {
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return new Intl.DateTimeFormat('ar', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Europe/Berlin', numberingSystem: 'latn' }).format(d);
};

/** «Reply» button: opens a new e-mail to the visitor with the subject, a greeting and their message quoted. */
function replyLink(f) {
  const quoted = f.message.slice(0, 600).split('\n').map((l) => `> ${l}`).join('\n') + (f.message.length > 600 ? '\n> …' : '');
  const body = `السلام عليكم ورحمة الله وبركاته،\n\n\n\nإدارة منصة أئمة\nhttps://aemmah.com\n\n${quoted}`;
  // Address kept readable (some clients don't decode %40); only characters that would break the link are encoded.
  const to = f.email.replace(/[?&#%]/g, encodeURIComponent);
  return `mailto:${to}?subject=${encodeURIComponent('رد: رسالتك إلى منصة أئمة')}&body=${encodeURIComponent(body)}`;
}

const button = (href, label, primary) =>
  `<a href="${esc(href)}" style="display:inline-block;margin:4px;padding:12px 26px;border-radius:10px;font-weight:bold;font-size:15px;text-decoration:none;${
    primary ? 'background:#c9a24e;color:#0c1d22;' : 'background:#ffffff;color:#194844;border:1px solid #b0e0d7;'
  }">${label}</a>`;

const row = (label, value) =>
  `<tr><td style="padding:6px 0;color:#4fa89a;font-size:13px;white-space:nowrap;vertical-align:top;">${label}</td><td style="padding:6px 12px 6px 0;color:#153b38;font-size:14px;">${value}</td></tr>`;

function feedbackHtml(id, f, kind, name, canReply) {
  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#effaf8;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#effaf8;padding:24px 12px;font-family:Tahoma,'Segoe UI',Arial,sans-serif;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #d7f0eb;" dir="rtl">
  <tr><td style="background:#0c1d22;padding:18px 24px;border-bottom:3px solid #c9a24e;">
    <table role="presentation" cellpadding="0" cellspacing="0" dir="rtl"><tr>
      <td style="vertical-align:middle;padding-left:14px;"><img src="${LOGO_URL}" width="56" height="56" alt="منصة أئمة" style="display:block;border:0;border-radius:12px;"></td>
      <td style="vertical-align:middle;text-align:right;">
        <div style="color:#e4c67f;font-size:22px;font-weight:bold;">منصة أئمة</div>
        <div style="color:#d7f0eb;font-size:14px;margin-top:4px;">من صفحة «راسل الإدارة»</div>
      </td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:22px 28px 6px;text-align:right;">
    <table role="presentation" cellpadding="0" cellspacing="0" dir="rtl">
      ${row('النوع', `<span style="background:#d7f0eb;color:#194844;border-radius:999px;padding:2px 10px;font-size:13px;">${esc(kind)}</span>`)}
      ${row('الاسم', esc(name))}
      ${row('البريد', canReply ? `<a href="mailto:${esc(f.email)}" style="color:#137a8f;">${esc(f.email)}</a>` : `<span style="color:#4fa89a;">${f.email ? `${esc(f.email)} (غير صالح)` : 'لم يترك بريداً'}</span>`)}
      ${f.senderUid ? row('الحساب', 'مسجّل في المنصة') : ''}
      ${row('التاريخ', esc(when(f.createdAt)))}
    </table>
  </td></tr>
  <tr><td style="padding:12px 28px 4px;">
    <div dir="auto" style="background:#f7f3e8;border-right:4px solid #c9a24e;border-radius:8px;padding:16px 18px;color:#0c2539;font-size:15px;line-height:1.8;white-space:pre-wrap;text-align:start;">${esc(f.message)}</div>
  </td></tr>
  <tr><td align="center" style="padding:20px 28px 8px;">
    ${canReply ? button(replyLink(f), 'الرد على المرسل', true) : ''}
    ${button(ADMIN_URL, 'فتح لوحة الإدارة', !canReply)}
  </td></tr>
  <tr><td style="padding:8px 28px 22px;color:#4fa89a;font-size:12px;line-height:1.7;text-align:center;">
    ${canReply ? 'ويمكنك أيضاً الضغط على «رد» في بريدك، فيصل ردّك إلى المرسل مباشرة.<br>' : 'لم يترك المرسل بريداً صالحاً، فلا يمكن الرد عليه بالبريد.<br>'}
    الرسالة محفوظة أيضاً في لوحة الإدارة ← رسائل الزوار (${esc(id)}).
  </td></tr>
</table>
<div style="color:#4fa89a;font-size:11px;margin-top:12px;">aemmah.com</div>
</td></tr>
</table>
</body></html>`;
}

export function feedbackEmail(id, f) {
  const kind = KINDS[f.kind] || 'رسالة';
  const name = oneLine(f.name, 120) || 'زائر';
  const canReply = isEmail(f.email);
  return {
    from: FROM,
    to: [TO],
    ...(canReply ? { reply_to: f.email } : {}),
    subject: `[منصة أئمة] ${kind} من ${name}`,
    html: feedbackHtml(id, f, kind, name, canReply),
    text: `من صفحة «راسل الإدارة» (${kind}):

الاسم: ${name}
البريد: ${f.email || '— (لم يترك بريداً)'}
${f.senderUid ? 'الحساب: مسجّل في المنصة\n' : ''}التاريخ: ${when(f.createdAt)}

${f.message}

—
${canReply ? 'للرد: اضغط «رد» في بريدك، فيصل الرد إلى المرسل مباشرة.\n' : ''}وتجدها أيضاً في لوحة الإدارة ← رسائل الزوار (رقمها ${id}).
${ADMIN_URL}`,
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

/**
 * Where the last run got to: jobState/email-feedback.createdAt. Each run only reads messages from a day before
 * that point on, so a run with nothing new costs ~2 reads however many messages there are (the free Firestore
 * plan allows 50,000 reads a day for the whole site). createdAt comes from the visitor's clock, hence the day
 * of overlap; feedbackEmails/{id} keeps a message from being sent twice.
 */
const STATE = `${FS}/v1/${ROOT}/jobState/email-feedback`;
const OVERLAP_MS = 24 * 60 * 60 * 1000;

async function main() {
  const startedAt = new Date().toISOString();
  const state = await api('GET', STATE);
  const saved = state ? get(state, 'createdAt') : '';
  const dayBefore = saved ? new Date(Date.parse(saved) - OVERLAP_MS).toISOString() : '';
  const from = dayBefore > SINCE ? dayBefore : SINCE;
  const out = await api('POST', `${FS}/v1/${ROOT}:runQuery`, {
    structuredQuery: {
      from: [{ collectionId: 'feedback' }],
      where: { fieldFilter: { field: { fieldPath: 'createdAt' }, op: 'GREATER_THAN_OR_EQUAL', value: str(from) } },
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
  // Move forward only when everything went out (a failed one must stay in the window), and never past now,
  // in case a visitor's clock is ahead.
  const newest = items.length ? get(items[items.length - 1], 'createdAt') : '';
  const next = newest < startedAt ? newest : startedAt;
  if (!DRY && !failed && next > saved) await api('PATCH', STATE, { fields: fields({ createdAt: next, updatedAt: startedAt }) });
  console.log(`${sent} e-mail(s) ${DRY ? 'would be ' : ''}sent to ${TO}${failed ? `, ${failed} failed` : ''}; ${items.length} message(s) read since ${from}.`);
  if (env.GITHUB_STEP_SUMMARY) {
    const { appendFileSync } = await import('node:fs');
    appendFileSync(env.GITHUB_STEP_SUMMARY, `### Contact-form e-mails\n${sent} sent to ${TO}${failed ? `, **${failed} failed**` : ''} (${items.length} messages read since ${from}).\n`);
  }
  if (failed) process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message); process.exit(1); });
