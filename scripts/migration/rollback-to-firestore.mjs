#!/usr/bin/env node
/**
 * Rollback: copies the data of Supabase back into Firestore, so the previous version of the site (Firestore) can
 * be deployed again with everything users wrote after the cutover. Files go back into the documents (data URLs,
 * chunks), as that version expects.
 *
 *   node scripts/migration/rollback-to-firestore.mjs [--dry-run] [--force]
 *
 * 1. Refuses unless the Supabase API is in maintenance (read-only), so nothing changes while copying (--force skips).
 * 2. Reads every table and file of Supabase, builds the Firestore documents (reverse.mjs).
 * 3. Reads Firestore (export) and writes only what differs: changed and new documents, and deletes the documents
 *    that no longer exist in Supabase (in the collections the site uses).
 * 4. Reads Firestore again and checks that transforming it gives exactly the Supabase rows.
 * Then: deploy firestore.rules (writes open again) and the previous site — see README «الرجوع إلى Firestore».
 *
 * Environment: SUPABASE_URL, SUPABASE_SECRET_KEY, ACCESS_TOKEN (Google OAuth, Firestore), PROJECT_ID, DATABASE_ID,
 * WORK_DIR (private directory for the two Firestore exports; default a new temporary directory).
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { supabaseAdmin } from '../lib/admin-clients.mjs';
import { TABLES, BUCKETS } from '../backup-supabase.mjs';
import { loadExport, transform } from './transform.mjs';
import { compareTables } from './sync-to-supabase.mjs';
import { encodeFields, TIMESTAMP, toFirestoreDocs } from './reverse.mjs';

const env = process.env;
const DRY = process.argv.includes('--dry-run');
const FORCE = process.argv.includes('--force');
const PROJECT = env.PROJECT_ID || 'applied-sunspot-701dl';
const DATABASE = env.DATABASE_ID || 'ai-studio-mihrab-c46bc70f-faae-41ff-93c4-7abfe9c33fc3';
const ROOT = `projects/${PROJECT}/databases/${DATABASE}/documents`;
const MANAGED = new Set(['admins', 'users', 'imams', 'imamContacts', 'privateDocs', 'recitations', 'mosques', 'mosqueContacts', 'applications',
  'messages', 'reports', 'feedback', 'testimonials', 'testimonialContacts', 'communitySettings', 'posts', 'media', 'files', 'visits',
  'visitors', 'profileStats', 'announcements', 'siteSettings', 'jobState', 'welcomes', 'feedbackEmails', 'mosqueAnnouncements', 'profileEdits']);

/** Fields as the export decodes them (a Firestore timestamp becomes its ISO string), to compare with it. */
const plainOf = (v) =>
  Array.isArray(v) ? v.map(plainOf)
    : v && typeof v === 'object' ? (TIMESTAMP in v ? v[TIMESTAMP] : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plainOf(x)])))
      : v;
const canonical = (v) =>
  Array.isArray(v) ? `[${v.map(canonical).join(',')}]`
    : v && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}`
      : JSON.stringify(v);

function exportFirestore(dir) {
  execFileSync(process.execPath, [new URL('./firestore-export.mjs', import.meta.url).pathname], {
    env: { ...env, OUT_DIR: dir, PROJECT_ID: PROJECT, DATABASE_ID: DATABASE }, stdio: ['ignore', 'inherit', 'inherit'],
  });
  return loadExport(dir);
}

async function commit(writes) {
  for (let i = 0; i < writes.length; i += 400) {
    const res = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/${DATABASE}/documents:commit`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.ACCESS_TOKEN}`, 'x-goog-user-project': PROJECT, 'Content-Type': 'application/json' },
      body: JSON.stringify({ writes: writes.slice(i, i + 400) }),
    });
    if (!res.ok) throw new Error(`Firestore commit → ${res.status} ${(await res.text()).slice(0, 300)}`);
  }
}

async function main() {
  const db = supabaseAdmin();
  const usage = await db.rpc('usage_report');
  if (!usage.readOnly && !FORCE) throw new Error('Put the Supabase API in maintenance first (README «الصيانة»), or pass --force.');

  // 2. Supabase → documents
  const tables = {};
  for (const t of TABLES) tables[t] = await db.select(t, 'select=*');
  const files = new Map();
  for (const bucket of BUCKETS) {
    for (const o of await db.storage.list(bucket)) files.set(`${bucket}/${o.name}`, Buffer.from(await db.storage.download(bucket, o.name)));
  }
  const fileOf = (bucket, path) => {
    const f = files.get(`${bucket}/${path}`);
    if (!f) throw new Error(`file missing in Storage: ${bucket}/${path}`);
    return f;
  };
  const wanted = toFirestoreDocs(tables, fileOf, { supabaseUrl: env.SUPABASE_URL });

  // 3. Firestore now → differences
  const work = env.WORK_DIR || mkdtempSync(join(tmpdir(), 'aemmah-rollback-'));
  const current = exportFirestore(join(work, 'before'));
  const existing = new Map();
  // Paths in the export are relative to the database root ("users/abc").
  for (const kind of current.kinds) for (const d of current.read(kind)) existing.set(d.path, d.data);
  const writes = [];
  let changed = 0;
  for (const [path, fields] of wanted) {
    const before = existing.get(path);
    if (before && canonical(before) === canonical(plainOf(fields))) continue;
    writes.push({ update: { name: `${ROOT}/${path}`, fields: encodeFields(fields) } });
    changed++;
  }
  let deleted = 0;
  for (const path of existing.keys()) {
    if (!MANAGED.has(path.split('/')[0]) || wanted.has(path)) continue;
    if (/^admins\/[^/]+\/./.test(path)) continue; // nothing the site writes: leave it
    writes.push({ delete: `${ROOT}/${path}` });
    deleted++;
  }
  console.log(`${wanted.size} documents from Supabase; ${changed} to write, ${deleted} to delete${DRY ? ' (dry run)' : ''}.`);
  if (DRY) return;
  await commit(writes);

  // 4. check
  const after = exportFirestore(join(work, 'after'));
  const again = transform(after, { supabaseUrl: env.SUPABASE_URL });
  for (const t of [tables, again.tables]) t.admins = t.admins.map(({ created_at, ...r }) => r);
  const expected = Object.fromEntries(Object.entries(tables).map(([t, rows]) => [t, rows.filter((r) => !(t === 'job_state' && /^(migration|maintenance):/.test(r.id)))]));
  const problems = compareTables(expected, again.tables);
  console.log(`check: ${problems.length} difference(s) between Supabase and Firestore`);
  if (problems.length) {
    console.log(JSON.stringify(problems.slice(0, 20)));
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
