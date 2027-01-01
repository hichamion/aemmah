#!/usr/bin/env node
/**
 * Gives every Firebase account the custom claim role = "authenticated", which Supabase needs to accept its ID
 * token as a signed-in user (third-party auth). The account's other claims are kept as they are; an account
 * whose claims already use "role" for something else is reported and left unchanged.
 *
 * Run once for the existing accounts (the migration), then every hour by .github/workflows/hourly-jobs.yml as a
 * safety net: new accounts normally get the claim at their first sign-in from supabase/functions/firebase-role.
 * A changed claim reaches the user with their next ID token (the site asks for a fresh one when it is missing).
 *
 * Environment:
 *   ACCESS_TOKEN   OAuth token allowed to manage Firebase Authentication accounts
 *   PROJECT_ID     default applied-sunspot-701dl
 *   ONLY_UIDS      optional comma-separated uids (e.g. the synthetic test accounts)
 *   DRY_RUN=1      only count what would change
 */
import { pathToFileURL } from 'node:url';
import { appendSummary, firebaseAuthAdmin, withSupabaseRole } from './lib/admin-clients.mjs';

export async function ensureRoleClaims({ auth, only = null, dry = false, log = console.log }) {
  const users = (await auth.listUsers()).filter((u) => !only || only.has(u.localId));
  let changed = 0;
  let already = 0;
  const problems = [];
  for (const u of users) {
    let next;
    try {
      next = withSupabaseRole(u.customAttributes);
    } catch (err) {
      problems.push(`${u.localId}: ${err.message}`);
      continue;
    }
    if (!next) {
      already++;
      continue;
    }
    if (!dry) await auth.setClaims(u.localId, next);
    changed++;
  }
  log(`${users.length} account(s): ${already} already had the role claim, ${changed} ${dry ? 'would get' : 'got'} it${problems.length ? `, ${problems.length} left unchanged` : ''}.`);
  for (const p of problems) log(`  left unchanged: ${p}`);
  return { total: users.length, already, changed, problems };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const only = process.env.ONLY_UIDS ? new Set(process.env.ONLY_UIDS.split(',').map((s) => s.trim()).filter(Boolean)) : null;
  ensureRoleClaims({ auth: firebaseAuthAdmin(), only, dry: process.env.DRY_RUN === '1' })
    .then(async (r) => {
      await appendSummary(`### Supabase role claim\n${r.total} accounts, ${r.changed} updated, ${r.problems.length} left unchanged.`);
      if (r.problems.length) process.exitCode = 1;
    })
    .catch((e) => {
      console.error(e.message);
      process.exit(1);
    });
}
