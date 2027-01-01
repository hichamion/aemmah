#!/usr/bin/env node
/**
 * Hourly health check (.github/workflows/hourly-jobs.yml). Fails — so GitHub e-mails the repository owner — when:
 *  - the public API does not answer as it does for a visitor (public_counts),
 *  - the function that gives new accounts their Supabase role (firebase-role) is not reachable,
 *  - the database or the files approach the limits of the free Supabase plan (500 MB database, 1 GB files),
 *  - an account is past its deletion date (the daily purge is not working), or welcome e-mails are stuck,
 *  - the API was left in maintenance (read-only) mode.
 *
 * Environment: SUPABASE_URL, SUPABASE_SECRET_KEY, SUPABASE_PUBLISHABLE_KEY (public), and optional limits
 * DB_LIMIT_MB (default 400), STORAGE_LIMIT_MB (default 800).
 */
import { pathToFileURL } from 'node:url';
import { appendSummary, supabaseAdmin } from './lib/admin-clients.mjs';

const MB = 1024 * 1024;

export async function healthCheck({ db, url, publishableKey, dbLimitMb = 400, storageLimitMb = 800, fetchImpl = fetch }) {
  const problems = [];
  const base = url.replace(/\/$/, '');
  const started = Date.now();
  const counts = await fetchImpl(`${base}/rest/v1/rpc/public_counts`, {
    method: 'POST', headers: { apikey: publishableKey, 'Content-Type': 'application/json' }, body: '{}',
  });
  const latencyMs = Date.now() - started;
  const body = counts.ok ? await counts.json() : null;
  if (!counts.ok || typeof body?.approvedImams !== 'number') problems.push(`public API: HTTP ${counts.status}`);
  else if (latencyMs > 5000) problems.push(`public API slow: ${latencyMs} ms`);

  // Without a token the function must refuse (401): it is deployed and running.
  const fn = await fetchImpl(`${base}/functions/v1/firebase-role`, { method: 'POST', headers: { apikey: publishableKey } });
  if (fn.status !== 401) problems.push(`firebase-role function: HTTP ${fn.status} (expected 401 without a token)`);

  const r = await db.rpc('usage_report');
  const storageBytes = Object.values(r.storage || {}).reduce((n, b) => n + Number(b.bytes || 0), 0);
  if (r.databaseBytes > dbLimitMb * MB) problems.push(`database ${(r.databaseBytes / MB).toFixed(0)} MB (> ${dbLimitMb} MB of 500 MB free)`);
  if (storageBytes > storageLimitMb * MB) problems.push(`files ${(storageBytes / MB).toFixed(0)} MB (> ${storageLimitMb} MB of 1 GB free)`);
  if (r.overdueDeletions) problems.push(`${r.overdueDeletions} account(s) past their deletion date`);
  if (r.pendingWelcomeEmails) problems.push(`${r.pendingWelcomeEmails} welcome e-mail(s) pending for more than a day`);
  if (r.readOnly) problems.push('the API is in maintenance (read-only) mode');
  return {
    problems,
    summary: `API ${latencyMs} ms; database ${(r.databaseBytes / MB).toFixed(1)} MB; files ${(storageBytes / MB).toFixed(1)} MB; ` +
      `${r.rows.users} accounts, ${r.rows.imams} imams, ${r.rows.mosques} mosques, ${r.rows.messages} messages`,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const env = process.env;
  healthCheck({
    db: supabaseAdmin(),
    url: env.SUPABASE_URL,
    publishableKey: env.SUPABASE_PUBLISHABLE_KEY,
    dbLimitMb: Number(env.DB_LIMIT_MB || 400),
    storageLimitMb: Number(env.STORAGE_LIMIT_MB || 800),
  })
    .then(async ({ problems, summary }) => {
      console.log(summary);
      for (const p of problems) console.error(`PROBLEM: ${p}`);
      await appendSummary(`### Health\n${summary}${problems.length ? `\n\n**Problems:**\n${problems.map((p) => `- ${p}`).join('\n')}` : ''}`);
      if (problems.length) process.exitCode = 1;
    })
    .catch((e) => {
      console.error(e.message);
      process.exit(1);
    });
}
