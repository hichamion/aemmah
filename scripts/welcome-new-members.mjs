#!/usr/bin/env node
/**
 * Welcome message for new members, sent once into their inbox on the platform («إدارة منصة أئمة»):
 *  - imams, when they create their imam profile: what makes a profile reach mosques (photo, recitation…);
 *  - mosque accounts, when they register: how to find an imam and publish a need.
 * Both link to the user guide (aemmah.com/#/guide/…). The same text also goes once by e-mail (Resend, from
 * alerts.aemmah.com, replies to admin@aemmah.com) when there is an address. Run by .github/workflows/hourly-jobs.yml.
 *
 * Only imam profiles / mosque accounts created on or after SINCE get it, each one once: the job keeps
 * welcomes "{imamId}" and "mosque-{uid}" (an imam profile's id is its owner's uid; a mosque account can
 * also have an imam profile, hence the prefix), and how far it got in job_state 'welcome-new-imams' and
 * 'welcome-new-mosques' (no website user can read or write either table).
 *
 * Environment:
 *   SUPABASE_URL, SUPABASE_SECRET_KEY   the project and its secret key (the tables bypass row level security)
 *   SINCE           ISO date; imam profiles created before it are skipped (default 2026-12-01)
 *   MOSQUES_SINCE   ISO date; mosque accounts created before it are skipped (default 2026-12-01)
 *   RESEND_API_KEY  Resend API key; without it the e-mails wait («pending») until it is set
 *   MAIL_FROM       default «منصة أئمة <contact@alerts.aemmah.com>»
 *   REPLY_TO        default admin@aemmah.com
 *   DRY_RUN=1       only list who would get the message
 *   RESEND_BASE     default https://api.resend.com
 */
import { pathToFileURL } from 'node:url';
import { appendSummary, inList, supabaseAdmin } from './lib/admin-clients.mjs';

const env = process.env;
const SINCE = env.SINCE || '2026-12-01';
const MOSQUES_SINCE = env.MOSQUES_SINCE || '2026-12-01';
const DRY = env.DRY_RUN === '1';
const RESEND_KEY = env.RESEND_API_KEY;
const FROM = env.MAIL_FROM || 'منصة أئمة <contact@alerts.aemmah.com>';
const REPLY_TO = env.REPLY_TO || 'admin@aemmah.com';
const RESEND = (env.RESEND_BASE || 'https://api.resend.com').replace(/\/$/, '');

let db; // supabaseAdmin(), created by main() (the texts below are also imported by the tests)

/** Name without a leading «الشيخ» (the message adds it). */
const shortName = (n) => (n || '').trim().replace(/^الشيخ\s+/, '');

const GUIDE_URL = { imam: 'https://aemmah.com/#/guide/imam', mosque: 'https://aemmah.com/#/guide/mosque' };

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

دليل استعمال المنصة خطوة بخطوة، مع أمثلة:
${GUIDE_URL.imam}

إدارة منصة أئمة — aemmah.com`;

export const mosqueWelcomeText = (name) =>
  `السلام عليكم ورحمة الله وبركاته${name.trim() ? `، ${name.trim()}` : ''} ✋

أهلاً بكم في «منصة أئمة»، وجزاكم الله خيراً على تسجيلكم.

المنصة تجمع لكم في مكان واحد أئمةً وقرّاء وخطباء بسيرهم ومؤهلاتهم وتلاواتهم، ومجاناً:
• تصفّحوا «الأئمة المتاحون» وابحثوا حسب الرواية والتفرغ والبلد، واستمعوا لعيّنات التلاوة قبل الاختيار.
• انشروا إعلان مسجدكم: نوع الحاجة (إمام راتب، تراويح، خطيب جمعة)، الرواية المطلوبة، الشروط، والسكن والمقابل إن وُجدا.
• بعد أن تراجع الإدارة إعلانكم وتوافق عليه يصبح حسابكم موثّقاً، فتظهر لكم أرقام الأئمة وبريدهم.
• تصلكم طلبات الأئمة في «طلبات الترشيح»، ويمكنكم مراسلتهم وتحديد موعد للمقابلة من داخل المنصة.

دليل استعمال المنصة خطوة بخطوة، مع أمثلة:
${GUIDE_URL.mosque}

لأي سؤال يكفي الرد على هذه الرسالة.

إدارة منصة أئمة — aemmah.com`;

/**
 * Where the last run got to: job_state 'welcome-new-imams'.createdAt (and …-mosques). Each run only reads what was
 * created from a day before that point on. The day of overlap covers rows written late; welcomes keeps anyone
 * from being welcomed twice.
 */
const OVERLAP_MS = 24 * 60 * 60 * 1000;

// ---------- e-mail (once), through Resend ----------

const isEmail = (s) => /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const SITE_URL = 'https://aemmah.com/';
/** The app icon, from the live site (e-mail clients don't show SVG or attached-by-path images). */
const LOGO_URL = 'https://aemmah.com/icon-192.png';

async function accountEmail(uid) {
  const user = uid ? await db.one('users', `select=email&uid=eq.${encodeURIComponent(uid)}`) : null;
  const u = (user?.email || '').trim();
  return isEmail(u) ? u : '';
}

/** The contact e-mail of the imam's profile, else the e-mail of the account (none for phone sign-ins). */
async function imamEmail(id, ownerUid) {
  const contact = await db.one('imam_contacts', `select=email&imam_id=eq.${encodeURIComponent(id)}`);
  const c = (contact?.email || '').trim();
  if (isEmail(c)) return c;
  return accountEmail(ownerUid);
}

/** The e-mail of the mosque account, else the contact e-mail of one of its mosques. */
async function mosqueEmail(uid) {
  const u = await accountEmail(uid);
  if (u) return u;
  const contacts = await db.select('mosque_contacts', `select=email&owner_uid=eq.${encodeURIComponent(uid)}&limit=5`);
  for (const contact of contacts) {
    const c = (contact.email || '').trim();
    if (isEmail(c)) return c;
  }
  return '';
}

/** What differs between the imam and the mosque welcome. */
const KINDS = {
  imam: {
    subject: 'أهلاً بكم في منصة أئمة: أكملوا ملفكم',
    tagline: 'أهلاً بكم، أكملوا ملفكم',
    text: welcomeText,
    email: (id, owner) => imamEmail(id, owner),
    why: 'وصلكم هذا البريد مرة واحدة لأنكم سجّلتم ملفكم كإمام في منصة أئمة.',
    button: ['افتحوا منصة أئمة', SITE_URL],
  },
  mosque: {
    subject: 'أهلاً بكم في منصة أئمة: كيف تجدون إماماً لمسجدكم',
    tagline: 'أهلاً بكم، ابدأوا من هنا',
    text: mosqueWelcomeText,
    email: (id, owner) => mosqueEmail(owner),
    why: 'وصلكم هذا البريد مرة واحدة لأنكم سجّلتم حساب مسجد في منصة أئمة.',
    button: ['تصفّحوا الأئمة المتاحين', 'https://aemmah.com/#/imams'],
  },
};
const kindOf = (w) => (w.kind === 'mosque' ? 'mosque' : 'imam');

/** The welcome text as HTML: «•» lines become a list, links become links, the others paragraphs. */
export function welcomeHtml(name, kind = 'imam') {
  const K = KINDS[kind];
  const blocks = [];
  const linkify = (s) => esc(s).replace(/https:\/\/[^\s<]+/g, (u) => `<a href="${u}" style="color:#0e6b5c;font-weight:bold;">${u.replace(/^https:\/\//, '')}</a>`);
  for (const line of K.text(name).split('\n')) {
    if (line.startsWith('•')) {
      const li = `<li style="margin:6px 0;">${linkify(line.slice(1).trim())}</li>`;
      if (blocks.at(-1)?.startsWith('<ul')) blocks[blocks.length - 1] = blocks.at(-1).replace('</ul>', `${li}</ul>`);
      else blocks.push(`<ul style="margin:8px 0 14px;padding-right:22px;color:#153b38;">${li}</ul>`);
    } else if (line.trim()) {
      blocks.push(`<p style="margin:0 0 12px;">${linkify(line)}</p>`);
    }
  }
  const btn = (label, href, primary) =>
    `<a href="${href}" style="display:inline-block;margin:4px;padding:12px 24px;border-radius:10px;font-weight:bold;font-size:15px;text-decoration:none;${primary ? 'background:#c9a24e;color:#0c1d22;' : 'background:#e8f6f3;color:#0c2539;border:1px solid #bfe6dd;'}">${label}</a>`;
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
        <div style="color:#d7f0eb;font-size:14px;margin-top:4px;">${K.tagline}</div>
      </td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:24px 28px 8px;color:#0c2539;font-size:15px;line-height:1.9;text-align:right;">
    ${blocks.join('\n    ')}
  </td></tr>
  <tr><td align="center" style="padding:8px 20px 12px;">
    ${btn(K.button[0], K.button[1], true)}${btn('دليل الاستعمال', GUIDE_URL[kind], false)}
  </td></tr>
  <tr><td style="padding:8px 28px 22px;color:#4fa89a;font-size:12px;line-height:1.7;text-align:center;">
    ${K.why}<br>للتواصل معنا يكفي الرد على هذا البريد.
  </td></tr>
</table>
<div style="color:#4fa89a;font-size:11px;margin-top:12px;">aemmah.com</div>
</td></tr>
</table>
</body></html>`;
}

async function sendEmail(id, to, name, kind) {
  const K = KINDS[kind];
  const res = await fetch(`${RESEND}/emails`, {
    method: 'POST',
    // Same key for 24 h → Resend sends it only once, even if the job is retried before its welcomes row is updated.
    headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `welcome-${id}` },
    body: JSON.stringify({
      from: FROM,
      to: [to],
      reply_to: REPLY_TO,
      subject: K.subject,
      html: welcomeHtml(name, kind),
      text: `${K.text(name)}\n\n${SITE_URL}`,
    }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Resend → ${res.status} ${text.slice(0, 300)}`);
  return JSON.parse(text).id;
}

/**
 * Sends the e-mails still waiting (welcomes.email = 'pending'): new ones from this run, and any that failed
 * before. Imams welcomed before the e-mail existed have no «email» value and never get one.
 */
async function sendPendingEmails() {
  const pending = await db.select('welcomes', 'select=*&email=eq.pending&order=id&limit=50');
  let emailed = 0;
  let failed = 0;
  if (pending.length && (DRY || !RESEND_KEY)) {
    console.log(`${pending.length} welcome e-mail(s) waiting${DRY ? '' : ' for RESEND_API_KEY'}.`);
    return { emailed, failed };
  }
  for (const w of pending) {
    const kind = kindOf(w);
    const mark = (o) => db.update('welcomes', `id=eq.${encodeURIComponent(w.id)}`, o);
    try {
      const to = await KINDS[kind].email(w.id, w.owner_uid);
      if (!to) {
        await mark({ email: 'none' }); // the e-mail was removed meanwhile
        continue;
      }
      const emailId = await sendEmail(w.id, to, w.name || '', kind);
      await mark({ email: 'sent', email_id: emailId, emailed_at: new Date().toISOString() });
      console.log(`  e-mail → ${w.name} (${kind} ${w.id})`);
      emailed++;
    } catch (e) {
      // Stays «pending»: tried again on the next run.
      console.error(`  e-mail failed for ${w.id}: ${e.message}`);
      failed++;
    }
  }
  return { emailed, failed };
}

/**
 * Welcomes, once each, the members created since the saved position:
 *  imam    → imam profiles (welcomed when the profile exists, it is what the message is about);
 *  mosque  → accounts with role «mosque» (welcomed at registration, before they post anything).
 */
async function welcomeNew(kind) {
  const startedAt = new Date().toISOString();
  const STATE = `welcome-new-${kind}s`;
  const since = kind === 'imam' ? SINCE : MOSQUES_SINCE;
  const saved = (await db.state(STATE))?.createdAt || '';
  const dayBefore = saved ? new Date(Date.parse(saved) - OVERLAP_MS).toISOString() : '';
  const from = dayBefore > since ? dayBefore : since;
  const docs = kind === 'imam'
    ? await db.select('imams', `select=id,owner_uid,name,created_at&created_at=gte.${encodeURIComponent(from)}&order=created_at`)
    : await db.select('users', `select=uid,display_name,created_at&role=eq.mosque&deletion_requested_at=is.null&created_at=gte.${encodeURIComponent(from)}&order=created_at`);
  const ids = docs.map((d) => (kind === 'imam' ? d.id : `mosque-${d.uid}`));
  const done = new Set(ids.length ? (await db.select('welcomes', `select=id&id=${encodeURIComponent(inList(ids))}`)).map((w) => w.id) : []);
  let sent = 0;
  for (const [i, d] of docs.entries()) {
    const id = ids[i];
    if (done.has(id)) continue; // already welcomed
    const owner = kind === 'imam' ? d.owner_uid : d.uid;
    const name = (kind === 'imam' ? d.name : d.display_name) || '';
    if (!owner) continue;
    const to = await KINDS[kind].email(id, owner);
    console.log(`${DRY ? '[dry run] ' : ''}welcome ${kind} → ${name} (${id})${to ? ' + e-mail' : ''}`);
    if (DRY) continue;
    const now = new Date().toISOString();
    await db.insert('messages', [{
      participants: ['admin', owner],
      sender_uid: 'admin',
      sender_type: 'admin',
      sender_name: 'إدارة منصة أئمة',
      receiver_uid: owner,
      receiver_type: kind,
      receiver_name: name,
      subject: KINDS[kind].subject,
      content: KINDS[kind].text(name),
      sent_at: now,
      is_read: false,
      category: 'admin_alert',
      ...(kind === 'imam' ? { related_imam_id: d.id } : {}),
    }]);
    await db.upsert('welcomes', [{ id, kind, sent_at: now, owner_uid: owner, name, email: to ? 'pending' : 'none' }]);
    sent++;
  }
  // Errors above stop the run before this point, so the position only moves when everyone was handled;
  // never past now.
  const newest = docs.length ? new Date(docs[docs.length - 1].created_at).toISOString() : '';
  const next = newest && newest < startedAt ? newest : startedAt;
  if (!DRY && next > saved) await db.saveState(STATE, { createdAt: next, updatedAt: startedAt });
  return `${sent} ${kind} welcome(s) ${DRY ? 'would be ' : ''}sent (${docs.length} read since ${from})`;
}

async function main() {
  db = supabaseAdmin();
  const lines = [await welcomeNew('imam'), await welcomeNew('mosque')];
  const { emailed, failed } = await sendPendingEmails();
  const line = `${lines.join('; ')}; ${emailed} by e-mail${failed ? `, ${failed} e-mail(s) failed` : ''}.`;
  console.log(line);
  await appendSummary(`### Welcome messages\n${line}`);
  if (failed) process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e) => { console.error(e.message); process.exit(1); });
