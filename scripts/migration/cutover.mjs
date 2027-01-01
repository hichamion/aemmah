#!/usr/bin/env node
/**
 * The cutover from Firestore to Supabase, steps 1–4 (the site itself switches when this branch reaches main).
 * Run from the repository root of the migration branch, with the firebase-tools login of the project owner.
 *
 *   node scripts/migration/cutover.mjs --check     preconditions only (changes nothing)
 *   node scripts/migration/cutover.mjs --go        1. freeze Firestore (reads as before, writes refused)
 *                                                  2. export Firestore and copy everything to Supabase
 *                                                  3. verify every row and file
 *                                                  on ANY error or difference: Firestore is unfrozen at once
 *                                                  4. close the Firestore import (job_state migration:cutover)
 *   node scripts/migration/cutover.mjs --unfreeze  abort: publish the previous firestore.rules again
 *
 * After --go: merge the branch into main (GitHub Pages deploys the new site in ~2 minutes; until then the old
 * site works read-only). The frozen rules are also what firestore.rules contains on the branch, so the rules
 * workflow keeps Firestore frozen.
 *
 * Environment: ACCESS_TOKEN (Google OAuth, owner), SUPABASE_URL, SUPABASE_SECRET_KEY, SUPABASE_PUBLISHABLE_KEY,
 * FIREBASE_CLI (path of firebase-tools), WORK_DIR (private directory for the export, mode 700).
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { supabaseAdmin } from '../lib/admin-clients.mjs';
import { healthCheck } from '../health-check.mjs';
import { freezeRules } from './freeze-firestore-rules.mjs';

const env = process.env;
const mode = process.argv[2];
const DATABASE = 'ai-studio-mihrab-c46bc70f-faae-41ff-93c4-7abfe9c33fc3';
const ORIGINAL_RULES_COMMIT = '5f7f8c7'; // origin/main that this branch has merged
const log = (s) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${s}`);
const run = (cmd, args, extra = {}) => execFileSync(cmd, args, { stdio: 'inherit', env: { ...env, ...extra } });

function deployRules(text) {
  const dir = mkdtempSync(join(tmpdir(), 'aemmah-rules-'));
  writeFileSync(join(dir, 'firestore.rules'), text);
  writeFileSync(join(dir, 'firebase.json'), JSON.stringify({ firestore: [{ database: DATABASE, rules: 'firestore.rules' }] }));
  execFileSync(env.FIREBASE_CLI || 'firebase', ['deploy', '--only', 'firestore:rules', '--project', 'applied-sunspot-701dl', '--non-interactive'], { cwd: dir, stdio: 'inherit' });
}
const originalRules = () => execFileSync('git', ['show', `${ORIGINAL_RULES_COMMIT}:firestore.rules`], { encoding: 'utf8' });

/** Compiles rules on Firebase without publishing them; returns the errors. */
async function compileErrors(content) {
  const res = await fetch('https://firebaserules.googleapis.com/v1/projects/applied-sunspot-701dl:test', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ source: { files: [{ name: 'firestore.rules', content }] } }),
  });
  if (!res.ok) return [`compile check failed (${res.status})`];
  return ((await res.json()).issues || []).filter((i) => i.severity === 'ERROR').map((i) => `line ${i.sourcePosition?.line}: ${i.description}`);
}

async function preconditions() {
  const db = supabaseAdmin();
  const problems = [];
  const cut = await db.one('job_state', 'select=data&id=eq.migration:cutover');
  if (cut?.data?.done) problems.push('the cutover is already done');
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
  git('fetch', '-q', 'origin', 'main');
  if (!git('rev-parse', 'origin/main').startsWith(ORIGINAL_RULES_COMMIT)) {
    problems.push('main has changed since it was merged into this branch: merge and port it first (the rules and the site would be stale)');
  }
  const { problems: health } = await healthCheck({ db, url: env.SUPABASE_URL, publishableKey: env.SUPABASE_PUBLISHABLE_KEY });
  // Until --go copies again the data in Supabase is old, so these two say nothing about the live site.
  problems.push(...health.filter((p) => !/deletion date|welcome e-mail/.test(p)));
  if (!env.ACCESS_TOKEN) problems.push('ACCESS_TOKEN missing');
  if (readFileSync('firestore.rules', 'utf8') !== freezeRules(originalRules())) problems.push('firestore.rules on this branch is not the frozen version of the original rules');
  if (env.ACCESS_TOKEN) {
    for (const [name, text] of [['frozen', freezeRules(originalRules())], ['original', originalRules()]]) {
      problems.push(...(await compileErrors(text)).map((e) => `${name} rules do not compile: ${e}`));
    }
  }
  return problems;
}

if (mode === '--check' || mode === '--go') {
  const problems = await preconditions();
  for (const p of problems) log(`PROBLEM: ${p}`);
  if (problems.length) process.exit(1);
  log('preconditions OK');
  if (mode === '--go') {
    const started = Date.now();
    log('1. freezing Firestore (writes refused from now on)');
    deployRules(freezeRules(originalRules()));
    // From here on, ANY failure (error, difference, interruption) publishes the original rules again at once:
    // the live site must never stay frozen while someone investigates.
    const unfreeze = (why) => {
      log(`STOPPED: ${why}. Unfreezing Firestore (original rules) — the live site works as before.`);
      try {
        deployRules(originalRules());
        log('Firestore writable again. Nothing was switched; Supabase is only a copy. Investigate later, then run --go again.');
      } catch (err) {
        log(`COULD NOT UNFREEZE (${err.message}). Run: node scripts/migration/cutover.mjs --unfreeze  (or see docs/cutover-runbook.md)`);
      }
      process.exit(1);
    };
    for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => unfreeze(`interrupted (${sig})`));
    try {
      deployRules(freezeRules(originalRules()));
      await new Promise((r) => setTimeout(r, 15_000)); // rules take a few seconds to apply everywhere
      const work = env.WORK_DIR || mkdtempSync(join(tmpdir(), 'aemmah-cutover-'));
      mkdirSync(work, { recursive: true, mode: 0o700 });
      const out = join(work, `export-final-${new Date().toISOString().replace(/[:.]/g, '-')}`);
      log(`2. exporting Firestore → ${out}`);
      run(process.execPath, ['scripts/migration/firestore-export.mjs'], { OUT_DIR: out });
      log('2. copying to Supabase and 3. verifying');
      run(process.execPath, ['scripts/migration/sync-to-supabase.mjs', '--export', out]); // exits non-zero on any difference
      log('4. closing the Firestore import');
      await supabaseAdmin().saveState('migration:cutover', { done: true, at: new Date().toISOString(), export: out.split('/').pop() });
      log(`done in ${Math.round((Date.now() - started) / 1000)} s. Firestore stays frozen: now merge the branch into main within minutes, or run --unfreeze.`);
    } catch (err) {
      unfreeze(err.message.split('\n')[0].slice(0, 200));
    }
  }
} else if (mode === '--unfreeze') {
  log('publishing the original firestore.rules again (writes open)');
  deployRules(originalRules());
  log('Firestore writable again; the live site works as before.');
  // If the site was never switched, a later --go must be able to copy again.
  try {
    run(process.execPath, ['scripts/migration/verify-live.mjs', 'old']);
    await supabaseAdmin().saveState('migration:cutover', { done: false, at: new Date().toISOString() });
    log('the Firestore import is open again for a later attempt');
  } catch {
    log('the new site may still be live: the Firestore import stays closed, so a copy cannot overwrite what was written there');
  }
} else {
  console.error('Usage: node scripts/migration/cutover.mjs --check | --go | --unfreeze');
  process.exit(1);
}
