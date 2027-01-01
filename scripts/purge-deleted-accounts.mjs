#!/usr/bin/env node
/**
 * Final deletion of accounts whose owner pressed «حذف حسابي» more than GRACE_DAYS ago
 * (users.deletion_requested_at) and did not restore them. Run daily by
 * .github/workflows/purge-deleted-accounts.yml. For each account: every row (public.purge_user, one transaction:
 * the same data as «احذف الآن» on the site), then its files in Storage, then the Firebase Auth account.
 *
 * Environment:
 *   SUPABASE_URL, SUPABASE_SECRET_KEY   the project and its secret key
 *   ACCESS_TOKEN    OAuth token allowed to delete Firebase Authentication accounts
 *   PROJECT_ID      Firebase project id (default applied-sunspot-701dl)
 *   GRACE_DAYS      default 7
 *   DRY_RUN=1       only list what would be deleted
 */
import { pathToFileURL } from 'node:url';
import { appendSummary, firebaseAuthAdmin, supabaseAdmin } from './lib/admin-clients.mjs';

export async function purgeDeletedAccounts({ db, auth, graceDays = 7, dry = false, now = Date.now(), log = console.log }) {
  const cutoff = new Date(now - graceDays * 24 * 3600 * 1000).toISOString();
  const due = await db.select('users', `select=uid,deletion_requested_at&deletion_requested_at=lte.${encodeURIComponent(cutoff)}`);
  log(`${due.length} account(s) asked for deletion before ${cutoff}${dry ? ' (dry run)' : ''}.`);
  let ok = 0;
  let failed = 0;
  let files = 0;
  for (const u of due) {
    log(`- ${u.uid} (requested ${new Date(u.deletion_requested_at).toISOString()})`);
    if (dry) {
      ok++;
      continue;
    }
    try {
      const objects = (await db.rpc('purge_user', { p_uid: u.uid })) || [];
      const byBucket = new Map();
      for (const o of objects) byBucket.set(o.bucket, [...(byBucket.get(o.bucket) || []), o.path]);
      for (const [bucket, paths] of byBucket) await db.storage.remove(bucket, paths);
      files += objects.length;
      await auth.deleteUser(u.uid);
      ok++;
    } catch (err) {
      failed++;
      log(`  failed: ${err.message}`);
    }
  }
  return { due: due.length, ok, failed, files };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dry = process.env.DRY_RUN === '1';
  const graceDays = Number(process.env.GRACE_DAYS || 7);
  purgeDeletedAccounts({ db: supabaseAdmin(), auth: dry ? null : firebaseAuthAdmin(), graceDays, dry })
    .then(async (r) => {
      const line = dry ? `Dry run: ${r.ok} account(s) would be deleted.` : `Done: ${r.ok} deleted, ${r.failed} failed, ${r.files} file(s) removed.`;
      console.log(line);
      await appendSummary(`### Account deletion\n${line} (grace period ${graceDays} days)`);
      if (r.failed) process.exitCode = 1;
    })
    .catch((e) => {
      console.error(e.message);
      process.exit(1);
    });
}
