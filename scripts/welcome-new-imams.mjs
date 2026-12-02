#!/usr/bin/env node
/**
 * Welcome message for newly registered imams, sent once into their inbox on the platform
 * («إدارة منصة أئمة»), reminding them what makes a profile reach mosques: photo, recitation sample,
 * certificates, experience… The same text also goes once by e-mail (Resend, from alerts.aemmah.com, replies to
 * admin@aemmah.com) when the imam has an e-mail address. Run by .github/workflows/hourly-jobs.yml.
 *
 * Only imam profiles created on or after SINCE get it, each one once: the job keeps welcomes/{imamId}, and
 * how far it got in jobState/welcome-new-imams (no website user can read or write either collection).
 *
 * Environment:
 *   ACCESS_TOKEN    OAuth token with the cloud-platform scope (the emulators accept "owner")
 *   PROJECT_ID      Firebase project id
 *   DATABASE_ID     Firestore database id
 *   SINCE           ISO date; imams created before it are skipped (default 2026-12-01)
 *   RESEND_API_KEY  Resend API key; without it the e-mails wait («pending») until it is set
 *   MAIL_FROM       default «منصة أئمة <contact@alerts.aemmah.com>»
 *   REPLY_TO        default admin@aemmah.com
 *   DRY_RUN=1       only list who would get the message
 *   FIRESTORE_BASE  default https://firestore.googleapis.com   (emulator: http://127.0.0.1:8085)
 *   RESEND_BASE     default https://api.resend.com
 */

const env = process.env;
const TOKEN = env.ACCESS_TOKEN;
const PROJECT = env.PROJECT_ID;
const DATABASE = env.DATABASE_ID || '(default)';
const SINCE = env.SINCE || '2026-12-01';
const DRY = env.DRY_RUN === '1';
const FS = (env.FIRESTORE_BASE || 'https://firestore.googleapis.com').replace(/\/$/, '');
const RESEND_KEY = env.RESEND_API_KEY;
const FROM = env.MAIL_FROM || 'منصة أئمة <contact@alerts.aemmah.com>';
const REPLY_TO = env.REPLY_TO || 'admin@aemmah.com';
const RESEND = (env.RESEND_BASE || 'https://api.resend.com').replace(/\/$/, '');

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

// ---------- the same welcome by e-mail (once), through Resend ----------

const isEmail = (s) => /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const SITE_URL = 'https://aemmah.com/';
/** The app icon, from the live site (e-mail clients don't show SVG or attached-by-path images). */
const LOGO_URL = 'https://aemmah.com/icon-192.png';

/** The contact e-mail of the imam's profile, else the e-mail of the account (none for phone sign-ins). */
async function imamEmail(id, ownerUid) {
  const contact = await api('GET', `${FS}/v1/${ROOT}/imamContacts/${id}`);
  const c = contact ? get(contact, 'email').trim() : '';
  if (isEmail(c)) return c;
  const user = ownerUid ? await api('GET', `${FS}/v1/${ROOT}/users/${ownerUid}`) : null;
  const u = user ? get(user, 'email').trim() : '';
  return isEmail(u) ? u : '';
}

/** welcomeText as HTML: «•» lines become a list, the others paragraphs. */
export function welcomeHtml(name) {
  const blocks = [];
  for (const line of welcomeText(name).split('\n')) {
    if (line.startsWith('•')) {
      const li = `<li style="margin:6px 0;">${esc(line.slice(1).trim())}</li>`;
      if (blocks.at(-1)?.startsWith('<ul')) blocks[blocks.length - 1] = blocks.at(-1).replace('</ul>', `${li}</ul>`);
      else blocks.push(`<ul style="margin:8px 0 14px;padding-right:22px;color:#153b38;">${li}</ul>`);
    } else if (line.trim()) {
      blocks.push(`<p style="margin:0 0 12px;">${esc(line)}</p>`);
    }
  }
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
        <div style="color:#d7f0eb;font-size:14px;margin-top:4px;">أهلاً بكم، أكملوا ملفكم</div>
      </td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:24px 28px 8px;color:#0c2539;font-size:15px;line-height:1.9;text-align:right;">
    ${blocks.join('\n    ')}
  </td></tr>
  <tr><td align="center" style="padding:8px 28px 12px;">
    <a href="${SITE_URL}" style="display:inline-block;padding:12px 28px;border-radius:10px;font-weight:bold;font-size:15px;text-decoration:none;background:#c9a24e;color:#0c1d22;">افتحوا منصة أئمة</a>
  </td></tr>
  <tr><td style="padding:8px 28px 22px;color:#4fa89a;font-size:12px;line-height:1.7;text-align:center;">
    وصلكم هذا البريد مرة واحدة لأنكم سجّلتم ملفكم كإمام في منصة أئمة.<br>للتواصل معنا يكفي الرد على هذا البريد.
  </td></tr>
</table>
<div style="color:#4fa89a;font-size:11px;margin-top:12px;">aemmah.com</div>
</td></tr>
</table>
</body></html>`;
}

async function sendEmail(id, to, name) {
  const res = await fetch(`${RESEND}/emails`, {
    method: 'POST',
    // Same key for 24 h → Resend sends it only once, even if the job is retried before welcomes/{id} is updated.
    headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `welcome-${id}` },
    body: JSON.stringify({
      from: FROM,
      to: [to],
      reply_to: REPLY_TO,
      subject: 'أهلاً بكم في منصة أئمة: أكملوا ملفكم',
      html: welcomeHtml(name),
      text: `${welcomeText(name)}\n\n${SITE_URL}`,
    }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Resend → ${res.status} ${text.slice(0, 300)}`);
  return JSON.parse(text).id;
}

/**
 * Sends the e-mails still waiting (welcomes/{id}.email == "pending"): new ones from this run, and any that failed
 * before. Imams welcomed before the e-mail existed have no «email» field and never get one.
 */
async function sendPendingEmails() {
  const out = await api('POST', `${FS}/v1/${ROOT}:runQuery`, {
    structuredQuery: {
      from: [{ collectionId: 'welcomes' }],
      where: { fieldFilter: { field: { fieldPath: 'email' }, op: 'EQUAL', value: str('pending') } },
      limit: 50,
    },
  });
  const pending = (out || []).filter((r) => r.document).map((r) => r.document);
  let emailed = 0;
  let failed = 0;
  if (pending.length && (DRY || !RESEND_KEY)) {
    console.log(`${pending.length} welcome e-mail(s) waiting${DRY ? '' : ' for RESEND_API_KEY'}.`);
    return { emailed, failed };
  }
  for (const w of pending) {
    const id = w.name.split('/').pop();
    const mark = (o) =>
      api('PATCH', `${FS}/v1/${ROOT}/welcomes/${id}?${Object.keys(o).map((k) => `updateMask.fieldPaths=${k}`).join('&')}`, { fields: fields(o) });
    try {
      const to = await imamEmail(id, get(w, 'ownerUid'));
      if (!to) {
        await mark({ email: 'none' }); // the e-mail was removed meanwhile
        continue;
      }
      const emailId = await sendEmail(id, to, get(w, 'name'));
      await mark({ email: 'sent', emailId, emailedAt: new Date().toISOString() });
      console.log(`  e-mail → ${get(w, 'name')} (${id})`);
      emailed++;
    } catch (e) {
      // Stays «pending»: tried again on the next run.
      console.error(`  e-mail failed for ${id}: ${e.message}`);
      failed++;
    }
  }
  return { emailed, failed };
}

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
    const to = await imamEmail(id, owner);
    console.log(`${DRY ? '[dry run] ' : ''}welcome → ${name} (${id})${to ? ' + e-mail' : ''}`);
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
    await api('PATCH', `${FS}/v1/${ROOT}/welcomes/${id}`, { fields: fields({ sentAt: now, ownerUid: owner, name, email: to ? 'pending' : 'none' }) });
    sent++;
  }
  // Errors above stop the run before this point, so the position only moves when everyone was handled;
  // never past now, in case an imam's clock is ahead.
  const newest = imams.length ? get(imams[imams.length - 1], 'createdAt') : '';
  const next = newest < startedAt ? newest : startedAt;
  if (!DRY && next > saved) await api('PATCH', STATE, { fields: fields({ createdAt: next, updatedAt: startedAt }) });
  const { emailed, failed } = await sendPendingEmails();
  const line = `${sent} welcome message(s) ${DRY ? 'would be ' : ''}sent, ${emailed} by e-mail${failed ? `, ${failed} e-mail(s) failed` : ''}; ${imams.length} imam(s) read since ${from}.`;
  console.log(line);
  if (env.GITHUB_STEP_SUMMARY) {
    const { appendFileSync } = await import('node:fs');
    appendFileSync(env.GITHUB_STEP_SUMMARY, `### Welcome messages\n${line}\n`);
  }
  if (failed) process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message); process.exit(1); });
