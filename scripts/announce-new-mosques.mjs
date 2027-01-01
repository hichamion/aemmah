#!/usr/bin/env node
/**
 * When an admin approves a new mosque, tells the imams once, in their inbox on the platform («إدارة منصة أئمة»)
 * and by e-mail: which mosque, where, what it is looking for, a link to the full ad, and a kind request to apply
 * or write to the mosque only if their profile meets its requirements and the mosque suits them.
 * Run by .github/workflows/hourly-jobs.yml.
 *
 * E-mail: to the contact e-mail of the imam's profile, else the e-mail of the account; not to imams who turned
 * the alerts off (users.mosque_alert_emails = false, a switch in their inbox). mosque_announcements keeps email
 * ("pending" / "sent") and emailed_to, so an e-mail is never sent twice, and what could not be sent
 * (no key yet, Resend's daily limit) goes out on a later run.
 *
 * Who gets it: every imam whose profile is approved and not paused, except the mosque's own owner.
 * Each mosque is announced once: the job keeps mosque_announcements (id = mosque id), and how far it got in
 * job_state 'announce-new-mosques' (no website user can read or write either table).
 *
 * New mosques are found by mosques.approved_at (set by the database on the first approval). On the very first
 * run, mosques approved before that field existed are found by approval_status, and announced if they were
 * created on or after SINCE (updated_at is not used: an old mosque that was only edited is not new).
 *
 * Environment:
 *   SUPABASE_URL, SUPABASE_SECRET_KEY   the project and its secret key (the tables bypass row level security)
 *   SINCE           ISO date for that first run (default 2026-12-11)
 *   DRY_RUN=1       only list what would be sent
 *   RESEND_API_KEY  Resend API key; without it the e-mails wait («pending») until it is set
 *   MAIL_FROM       default «منصة أئمة <contact@alerts.aemmah.com>»;  REPLY_TO  default admin@aemmah.com
 *   RESEND_BASE     default https://api.resend.com
 */
import { pathToFileURL } from 'node:url';
import { appendSummary, supabaseAdmin } from './lib/admin-clients.mjs';

const env = process.env;
const SINCE = env.SINCE || '2026-12-11';
const DRY = env.DRY_RUN === '1';
const RESEND_KEY = env.RESEND_API_KEY;
const FROM = env.MAIL_FROM || 'منصة أئمة <contact@alerts.aemmah.com>';
const REPLY_TO = env.REPLY_TO || 'admin@aemmah.com';
const RESEND = (env.RESEND_BASE || 'https://api.resend.com').replace(/\/$/, '');

let db; // supabaseAdmin(), created by main() (the texts below are also imported by the tests)

// Rows of the tables, read with the field names of the texts (camelCase → column).
const column = (k) => k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const get = (row, k) => (row?.[column(k)] == null ? '' : String(row[column(k)]));
const getBool = (row, k) => row?.[column(k)] === true;
const idOf = (row) => row.id;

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

/** Imams who get the announcement: approved, published (not paused), with an owner. */
async function recipients() {
  const imams = await db.select('imams', 'select=id,owner_uid,name,availability_state&approval_status=eq.approved');
  return imams.filter((d) => get(d, 'ownerUid') && get(d, 'availabilityState') !== 'paused');
}

/** Writes the messages, up to 400 per request. */
async function sendAll(messages) {
  for (let i = 0; i < messages.length; i += 400) await db.insert('messages', messages.slice(i, i + 400));
}

// ---------- e-mail ----------

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || '');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** The app icon, from the live site (e-mail clients don't show SVG). */
const LOGO_URL = 'https://aemmah.com/icon-192.png';
const adUrl = (m) => `https://aemmah.com/#/mosques/${idOf(m)}`;
const OPT_OUT =
  'تصلكم هذه الرسالة لأن ملفكم منشور في «منصة أئمة». لإيقاف تنبيهات المساجد الجديدة بالبريد: افتحوا «علبة الرسائل» في المنصة وأزيلوا علامة «المساجد الجديدة بالبريد»، أو ردّوا على هذا البريد بكلمة «إيقاف».';

export function announcementHtml(imamName, m) {
  const linkify = (t) => esc(t).replace(/https:\/\/[^\s<]+/g, (u) => `<a href="${u}" style="color:#0f766e;">${u}</a>`);
  const blocks = [];
  // The link line and the closing signature are replaced by the button and the footer.
  for (const line of announcementText(imamName, m).split('\n')) {
    if (/^https:\/\//.test(line) || /^الإعلان كاملاً/.test(line) || /^إدارة منصة أئمة/.test(line)) continue;
    if (line.startsWith('•')) {
      const li = `<li style="margin:6px 0;">${linkify(line.slice(1).trim())}</li>`;
      if (blocks.at(-1)?.startsWith('<ul')) blocks[blocks.length - 1] = blocks.at(-1).replace('</ul>', `${li}</ul>`);
      else blocks.push(`<ul style="margin:8px 0 14px;padding-right:22px;color:#153b38;">${li}</ul>`);
    } else if (line.trim()) {
      blocks.push(`<p style="margin:0 0 12px;">${linkify(line)}</p>`);
    }
  }
  // The button goes right after the list of details.
  const at = blocks.findIndex((b) => b.startsWith('<ul')) + 1;
  blocks.splice(at, 0, `<p style="text-align:center;margin:18px 0 20px;"><a href="${adUrl(m)}" style="display:inline-block;padding:12px 26px;border-radius:10px;font-weight:bold;font-size:15px;text-decoration:none;background:#c9a24e;color:#0c1d22;">عرض إعلان المسجد وشروطه</a></p>`);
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
        <div style="color:#d7f0eb;font-size:14px;margin-top:4px;">مسجد جديد انضمّ إلى المنصة</div>
      </td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:24px 28px 8px;color:#0c2539;font-size:15px;line-height:1.9;text-align:right;">
    ${blocks.join('\n    ')}
    <p style="margin:0 0 12px;">إدارة منصة أئمة</p>
  </td></tr>
  <tr><td style="padding:8px 28px 22px;color:#4fa89a;font-size:12px;line-height:1.7;text-align:center;border-top:1px solid #eef7f5;">
    ${esc(OPT_OUT)}
  </td></tr>
</table>
<div style="color:#4fa89a;font-size:11px;margin-top:12px;"><a href="https://aemmah.com/" style="color:#4fa89a;">aemmah.com</a></div>
</td></tr>
</table>
</body></html>`;
}

/**
 * imam uid → e-mail, for the imams who did not turn the alerts off: the contact e-mail of the profile, else the
 * e-mail of the account. Two queries in all (the job's token reads every document).
 */
async function emailsOf(imams) {
  const users = new Map((await db.select('users', 'select=uid,email,mosque_alert_emails&role=eq.imam')).map((u) => [u.uid, u]));
  const contacts = new Map((await db.select('imam_contacts', 'select=imam_id,email')).map((c) => [c.imam_id, c]));
  const out = new Map();
  for (const d of imams) {
    const uid = get(d, 'ownerUid');
    const user = users.get(uid);
    if (user?.mosque_alert_emails === false) continue;
    const c = contacts.get(idOf(d)) ? get(contacts.get(idOf(d)), 'email').trim() : '';
    const u = user ? get(user, 'email').trim() : '';
    const to = isEmail(c) ? c : isEmail(u) ? u : '';
    if (to) out.set(uid, { to: to.toLowerCase(), name: get(d, 'name') });
  }
  return out;
}

class DailyLimit extends Error {}

/**
 * One Resend batch call (up to 100 e-mails). The key makes a retry within 24 h harmless. «permissive»: an
 * invalid address is reported and skipped instead of failing the whole batch (it would block it every hour).
 * Returns how many were refused.
 */
async function sendBatch(key, emails) {
  const res = await fetch(`${RESEND}/emails/batch`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': key, 'x-batch-validation': 'permissive' },
    body: JSON.stringify(emails),
  });
  const text = await res.text();
  if (res.status === 429) throw new DailyLimit(`Resend → 429 ${text.slice(0, 200)}`);
  if (!res.ok) throw new Error(`Resend → ${res.status} ${text.slice(0, 300)}`);
  const errors = (text && JSON.parse(text).errors) || [];
  for (const e of errors) console.log(`e-mail ${emails[e.index]?.to?.[0] ?? e.index} refused: ${e.message}`);
  return errors.length;
}

const BATCH = 50;

/**
 * Sends the announcement e-mails still owed: the mosques announced in this run and any left «pending» before
 * (no key yet, the daily limit, an error). Each sent address is added to emailedTo, batch by batch.
 */
async function sendPendingEmails(imams) {
  const pending = await db.select('mosque_announcements', 'select=*&email=eq.pending');
  if (!pending.length) return { emailed: 0, waiting: 0, note: '' };
  imams ??= await recipients();
  const byUid = await emailsOf(imams);
  let emailed = 0;
  let waiting = 0;
  let note = '';
  for (const a of pending) {
    const id = idOf(a);
    const m = await db.one('mosques', `select=*&id=eq.${encodeURIComponent(id)}`);
    const done = new Set(a.emailed_to || []);
    const owner = m ? get(m, 'ownerUid') : '';
    const todo = m && get(m, 'approvalStatus') === 'approved' && get(m, 'activeState') !== 'closed'
      ? [...byUid.entries()].filter(([uid, r]) => uid !== owner && !done.has(r.to)).map(([, r]) => r)
      : [];
    // Same address on two profiles: one e-mail.
    const seen = new Set();
    const list = todo.filter((r) => !seen.has(r.to) && seen.add(r.to)).sort((x, y) => x.to.localeCompare(y.to));
    if (!list.length) {
      if (!DRY) await db.update('mosque_announcements', `id=eq.${encodeURIComponent(id)}`, { email: 'sent' });
      continue;
    }
    if (DRY || !RESEND_KEY || note) {
      waiting += list.length;
      continue;
    }
    for (let i = 0; i < list.length; i += BATCH) {
      const chunk = list.slice(i, i + BATCH);
      let refused = 0;
      try {
        refused = await sendBatch(
          `mosque-${id}-${chunk[0].to}-${chunk.length}`.slice(0, 256),
          chunk.map((r) => ({
            from: FROM,
            to: [r.to],
            reply_to: REPLY_TO,
            subject: subjectFor(m),
            html: announcementHtml(r.name, m),
            text: `${announcementText(r.name, m)}\n\n${OPT_OUT}`,
            headers: { 'List-Unsubscribe': `<mailto:${REPLY_TO}?subject=unsubscribe>` },
          }))
        );
      } catch (e) {
        // Daily limit or an error: keep the rest «pending» for a later run.
        note = e instanceof DailyLimit ? 'Resend daily limit reached, the rest goes out later' : e.message;
        waiting += list.length - i;
        break;
      }
      chunk.forEach((r) => done.add(r.to)); // refused addresses too: they would fail again
      emailed += chunk.length - refused;
      const finished = i + BATCH >= list.length;
      await db.update('mosque_announcements', `id=eq.${encodeURIComponent(id)}`, {
        emailed_to: [...done], email: finished ? 'sent' : 'pending', emailed_at: new Date().toISOString(),
      });
    }
  }
  return { emailed, waiting, note };
}

const STATE = 'announce-new-mosques';
// Read a day back (a row may be written late); mosque_announcements prevents doubles.
const OVERLAP_MS = 24 * 60 * 60 * 1000;
const iso = (v) => (v ? new Date(v).toISOString() : '');

async function main() {
  db = supabaseAdmin();
  const startedAt = new Date().toISOString();
  const state = await db.state(STATE);
  const saved = state?.approvedAt || '';
  let candidates;
  if (!state) {
    // First run: also the mosques approved before approved_at existed.
    const approved = await db.select('mosques', 'select=*&approval_status=eq.approved');
    candidates = approved.filter((m) => (iso(m.approved_at) || iso(m.created_at)) >= SINCE);
  } else {
    const from = saved ? new Date(Date.parse(saved) - OVERLAP_MS).toISOString() : SINCE;
    candidates = await db.select('mosques', `select=*&approved_at=gte.${encodeURIComponent(from)}&order=approved_at`);
  }

  let imams = null;
  let announced = 0;
  let sentMessages = 0;
  for (const m of candidates) {
    const id = idOf(m);
    if (get(m, 'approvalStatus') !== 'approved' || get(m, 'activeState') === 'closed') continue;
    if (await db.one('mosque_announcements', `select=id&id=eq.${encodeURIComponent(id)}`)) continue; // already announced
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
        sender_uid: 'admin',
        sender_type: 'admin',
        sender_name: 'إدارة منصة أئمة',
        receiver_uid: get(d, 'ownerUid'),
        receiver_type: 'imam',
        receiver_name: get(d, 'name'),
        subject: subjectFor(m),
        content: announcementText(get(d, 'name'), m),
        sent_at: now,
        is_read: false,
        category: 'admin_alert',
        related_mosque_id: id,
      }))
    );
    await db.upsert('mosque_announcements', [{ id, sent_at: now, mosque_name: get(m, 'mosqueName'), imams: to.length, email: 'pending', emailed_to: [] }]);
    announced++;
    sentMessages += to.length;
  }

  // Errors above stop the run before this point, so the position only moves once every mosque was handled.
  const newest = candidates.map((m) => iso(m.approved_at)).filter(Boolean).sort().at(-1) || '';
  const next = newest && newest < startedAt ? newest : startedAt;
  if (!DRY && next > saved) await db.saveState(STATE, { approvedAt: next, updatedAt: startedAt });

  const mail = DRY && announced ? { emailed: 0, waiting: 0, note: '(e-mails of new mosques not counted in a dry run)' } : await sendPendingEmails(imams);
  const line =
    `${announced} new mosque(s) ${DRY ? 'would be ' : ''}announced, ${sentMessages} message(s); ${candidates.length} mosque(s) read; ` +
    `${mail.emailed} e-mail(s) sent${mail.waiting ? `, ${mail.waiting} waiting${!RESEND_KEY && !DRY ? ' for RESEND_API_KEY' : ''}` : ''}` +
    `${mail.note ? ` — ${mail.note}` : ''}.`;
  console.log(line);
  await appendSummary(`### New mosques\n${line}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e) => { console.error(e.message); process.exit(1); });
