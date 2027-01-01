# Capacity, limits and what to do in a spike

Read this before a busy period, and first when the site is slow or failing under load.

Applies to the site on Supabase (Firebase is used for sign-in only). Limits were checked on 2027-01-01 against the
providers' pricing and documentation pages; check them again before relying on them.

**Next expected spike: Ramadan 2027, starting around 8 February.**

## What normal and busy look like (measured 2027-01-01, before the switch)

| | |
|---|---|
| Visits per day | about 30; up to 140 after a new mosque was announced to the imams (November and December 2026) |
| Accounts / imam profiles | 117 / 66 |
| Database / files | 17 MB / about 18 MB |
| Download per load of the public lists | about 60 KB compressed |
| All photos, first-time visitor | up to about 1 MB |
| One recitation play | about 200 KB |

The site has **not been load-tested** on Supabase.

## Before Ramadan (by 1 February 2027)

- [ ] Fix the 1,000-row cap (limit 1 below).
- [ ] Read the current month's download usage: Supabase dashboard → organization → Usage.
- [ ] Decide in advance whether to pay for Supabase Pro ($25/month) and Resend Pro ($20/month) if a limit is near,
      and who is allowed to do it.
- [ ] Make a manual backup to a private place (`scripts/backup-supabase.mjs`; see `open-issues.md`).

## Limits

### 1. 1,000 rows per request — OPEN, fails silently
- **Symptom:** a long list is incomplete, with no error. Which rows are missing is not predictable when the query has
  no order.
- **Most exposed:** messages (231 rows on 2027-01-01). Also any other list that grows past 1,000 rows.
- **Not affected:** visit statistics (a database function) and the scripts (`db.select` reads in pages).
- **Check** (SQL Editor): `select relname, n_live_tup from pg_stat_user_tables where schemaname = 'public' order by 2 desc;`
- **Stop-gap:** Supabase dashboard → Project Settings → Data API → Max rows: 10000, then Save. It only moves the
  limit, and it is a project setting: set it again if the project is recreated. **Set to 10000 on 2027-01-01.**
- **Lasting fix (for later):**
  1. Add a helper next to `must` (`src/lib/errors.ts`) that reads a query in pages with `.range(from, from + 999)`
     until a page is short. Every paged query needs a fixed order ending in a unique column, or rows can be skipped
     or repeated between pages.
  2. Use it for every list that can grow: `src/lib/db.ts`, `src/lib/community.ts` and the other `subscribeLive` loads.
  3. For messages, which grow by one per imam with each new mosque, show the newest ones and load older ones on
     request instead of downloading all of them (this also saves download allowance).
  4. Give `db.select` (`scripts/lib/admin-clients.mjs`), used by backups and the jobs, a fixed order too.
  5. Test with more than 1,000 rows.

### 2. E-mail: Resend, 100 per day and 3,000 per month (free plan)
- Applied already before the switch. One new mosque e-mails every imam who has alerts on (about 60), so two
  announcements on one day exceed the limit. Welcome e-mails use the same allowance.
- **Symptom:** the hourly job logs «Resend daily limit reached»; e-mails arrive a day or more late. The announcements
  stay `pending` and are sent by later runs. The health check may report late welcome e-mails.
- **In-app messages are not affected:** they are written before any e-mail, by the next hourly job after approval.
- **Decision (2027-01-01):** late e-mails are acceptable while the in-app messages arrive the same day.
- **Action if that changes:** approve new mosques on different days, or upgrade to Resend Pro (50,000 per month, no
  daily cap).

### 3. Downloads: 5 GB per month, plus 5 GB cached (photos)
- Rough capacity: 80,000 loads of the lists, 25,000 recitation plays, or 5,000 new visitors who see every photo. Every
  visitor downloads the whole list, so imams × visitors is what matters: with five times as many imams, about 1,400
  new visitors could use up the cached allowance.
- **Symptom:** a notice from Supabase and a warning in the dashboard. After a grace period (shorter or none the next
  time): HTTP 402 for requests, downloads and uploads fail, and the project can be paused or set read-only.
- **Check:** dashboard → Usage. The hourly health check does **not** watch this. Look a week after the switch, after
  each new mosque, and weekly during Ramadan.
- **Action now:** upgrade to Pro (250 GB + 250 GB), which lifts a restriction at once. Otherwise it lasts until the
  next billing cycle; support does not make exceptions.
- **Action in code:** load the lists and photos in pages; make reloads rarer (`POLL_MS`, `MIN_RELOAD_MS` in
  `src/lib/live.ts`).
- **Read-only fallback (built):** when a list cannot be loaded, the site shows a plain text copy of the approved imams
  and mosque ads with a notice (`src/components/FallbackLists.tsx`). See «Fallback copy» below.

### 4. Live updates: 200 connections at once
- Used by signed-in users, and by visitors on a shared profile link or the support page.
- **Symptom:** pages still load, but changes no longer appear by themselves.
- **Action:** give visitors no live connection (pass `realtime = false` to `subscribeLive` in `subscribeRecord`,
  `src/lib/db.ts`, and `useSupport`, `src/components/SupportSettings.tsx`), or upgrade to Pro (500).

### 5. Sign-in: Firebase Authentication (Spark plan)
- 100 new accounts per hour **from one IP address** (a sign-up event on a shared Wi-Fi can reach it), 1,000
  verification e-mails per day, 150 password-reset e-mails per day.
- **Action:** before a sign-up event, schedule a temporary increase in the Firebase console.

### 6. Server size: shared CPU, 500 MB RAM
- **Symptom:** slow pages or time-outs while the usage figures are within limits.
- **Action:** dashboard → Reports and Logs to confirm, then upgrade the plan or compute size.

### 7. Storage: 500 MB database, 1 GB files
- Far from both. The health check warns at 400 MB and 800 MB.
- **Action:** remove unneeded data or upgrade. Supabase can set a project that stays over its limits read-only.

### Other
- A free project is **paused after a week without activity**: restore it in the dashboard.
- 500,000 Edge Function calls and 50,000 monthly active users: not a realistic risk at this size.
- **No automatic backups** on the free plan (`open-issues.md`).

## Fallback copy on Cloudflare

The Worker `aemmah-public-counts` (`cloudflare/public-counts`) copies the public lists from Supabase once a day
(03:17 UTC) and keeps the last good copy while Supabase refuses requests. After **7 days** without a successful copy
it serves nothing. Photos, recitations, contacts, shared profile links and saving do not work from it, and a profile
hidden or deleted since the last copy still appears in it.

- **Check:** `curl -s https://aemmah-public-counts.aemmah-platform.workers.dev/v1/fallback | head -c 100` shows
  `generatedAt` (milliseconds since 1970). The health check does not watch it.
- **Deploy** (not part of the site's deployment): `cd cloudflare/public-counts && npx wrangler deploy`.
- **Delete the copy** (for example after an urgent removal request; the next daily run makes a new one):
  `cd cloudflare/public-counts && npx wrangler kv key delete public-fallback-v1 --binding PUBLIC_COUNTS --remote`

## When something breaks during a spike

| What you see | Look at | Do |
|---|---|---|
| The site shows «read-only copy» | Supabase status and Usage | The causes below; the copy ends after 7 days |
| Errors with HTTP 402, uploads or downloads fail | Supabase → Usage | Upgrade to Pro (limit 3) |
| Everything fails, project shown as paused | Supabase dashboard | Restore, or upgrade if it was a usage restriction |
| Slow or time-outs | Supabase → Reports, Logs | Limit 6 |
| A list is missing entries | Row counts | Limit 1 |
| Announcement or welcome e-mails late | «Hourly jobs» log, Resend dashboard | Limit 2 |
| No instant updates | Realtime report | Limit 4 |
| New users cannot register | Firebase console → Authentication | Limit 5 |

Going back to Firestore does not help with a spike: its free plan stops at 50,000 document reads per day.
