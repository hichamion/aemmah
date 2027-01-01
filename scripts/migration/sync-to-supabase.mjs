#!/usr/bin/env node
/**
 * Copies the Firestore export into Supabase and checks the result. Repeatable until the cutover: every run makes
 * the tables and the buckets exactly equal to the export (new, changed and deleted records and files).
 *
 *   node scripts/migration/sync-to-supabase.mjs --export DIR [--local] [--dry-run]
 *
 *   --local     import into an in-memory PostgreSQL (PGlite) with the schema of supabase/migrations instead of
 *               the project: validates every row against the constraints, without any network access.
 *   --dry-run   transform and report only.
 *   --verify-only  compare the project with the export (rows and files), change nothing.
 *
 * Steps (remote):
 *   1. transform the export (scripts/migration/transform.mjs); stop if a file is damaged unless --allow-file-problems
 *   2. upload the files that are not in Storage yet (object names contain their SHA-256, so unchanged files are skipped)
 *   3. import all rows in one transaction (public.import_firestore_snapshot), deleting what Firestore no longer has
 *   4. verify: every row read back equals the export; every file downloaded back has the right SHA-256 and size
 *   5. delete objects in the buckets that no row references any more (only before the cutover)
 *
 * Environment (remote): SUPABASE_URL, SUPABASE_SECRET_KEY (secret API key; never logged). The report written to
 * REPORT_FILE (default: <export>/sync-report.json) contains ids and paths but no personal data.
 */
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadExport, pkOf, TABLE_ORDER, transform } from './transform.mjs';

const BUCKETS = ['photos', 'private-docs', 'recitations', 'community'];
const TIMESTAMP_COLUMNS = new Set(['created_at', 'updated_at', 'privacy_accepted_at', 'deletion_requested_at', 'approved_at', 'applied_at',
  'sent_at', 'read_at', 'reported_at', 'edited_at', 'published_at', 'saved_at', 'at', 'emailed_at', 'reviewed_at', 'reverted_at']);

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const keyOf = (table, row) => pkOf(table).map((c) => row[c]).join('\u0000');

/** Deep equality for values read back from PostgreSQL (timestamps compared as instants, JSON ignoring key order). */
export function sameValue(column, a, b) {
  if (a === null || a === undefined || b === null || b === undefined) return (a ?? null) === (b ?? null);
  if (TIMESTAMP_COLUMNS.has(column)) return Date.parse(a) === Date.parse(b);
  if (typeof a === 'number' || typeof b === 'number') return Number(a) === Number(b);
  return canonical(a) === canonical(b);
}
function canonical(v) {
  if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}`;
  return JSON.stringify(v);
}

/** Compares the rows read back with the expected ones. Returns a list of differences (ids and column names only). */
export function compareTables(expected, actual) {
  const problems = [];
  for (const table of TABLE_ORDER) {
    const want = new Map((expected[table] || []).map((r) => [keyOf(table, r), r]));
    // Bookkeeping rows of the migration, the cutover and maintenance are not Firestore data.
    const got = new Map((actual[table] || []).filter((r) => !(table === 'job_state' && /^(migration|maintenance):/.test(String(r.id)))).map((r) => [keyOf(table, r), r]));
    for (const [k, r] of want) {
      const g = got.get(k);
      if (!g) {
        problems.push({ table, key: k, problem: 'missing' });
        continue;
      }
      for (const col of Object.keys(r)) if (!sameValue(col, r[col], g[col])) problems.push({ table, key: k, column: col, problem: 'differs' });
    }
    for (const k of got.keys()) if (!want.has(k)) problems.push({ table, key: k, problem: 'unexpected' });
  }
  return problems;
}

// ---------------------------------------------------------------------------
// Local (PGlite) target
// ---------------------------------------------------------------------------

export async function importLocal(tables, source, db) {
  const { PGlite } = await import('@electric-sql/pglite');
  if (!db) {
    db = new PGlite();
    await db.exec('create role anon; create role authenticated; create role service_role bypassrls;');
    // Stand-ins for what Supabase provides: the API's login role and the storage table.
    await db.exec('create role authenticator; create schema storage; create table storage.objects (bucket_id text, metadata jsonb);');
    const dir = new URL('../../supabase/migrations/', import.meta.url);
    for (const f of (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort()) {
      const sql = await readFile(new URL(f, dir), 'utf8');
      if (/on storage\.objects|supabase_realtime|storage\.buckets/.test(sql)) continue; // Supabase's storage and Realtime
      await db.exec(sql);
    }
  }
  await db.exec('set role service_role');
  const result = (await db.query('select public.import_firestore_snapshot($1::jsonb, $2::jsonb) r', [JSON.stringify(tables), JSON.stringify(source)])).rows[0].r;
  const actual = {};
  for (const t of TABLE_ORDER) actual[t] = (await db.query(`select to_jsonb(x) j from public.${t} x`)).rows.map((r) => r.j);
  await db.exec('reset role');
  return { db, result, actual };
}

// ---------------------------------------------------------------------------
// Remote target (PostgREST + Storage API with the secret key)
// ---------------------------------------------------------------------------

function remote(url, key) {
  const base = url.replace(/\/$/, '');
  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  const call = async (method, path, { body, json = true, extra = {}, ok = [] } = {}) => {
    for (let attempt = 0; ; attempt++) {
      const res = await fetch(`${base}${path}`, { method, headers: { ...headers, ...extra }, body });
      if (res.ok || ok.includes(res.status)) return res;
      if ((res.status === 429 || res.status >= 500) && attempt < 4) {
        await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
        continue;
      }
      const text = await res.text();
      throw new Error(`${method} ${path} → ${res.status} ${text.slice(0, 300)}`);
    }
  };
  return {
    async rpc(name, args) {
      const res = await call('POST', `/rest/v1/rpc/${name}`, { body: JSON.stringify(args), extra: { 'Content-Type': 'application/json' } });
      return res.json();
    },
    async selectAll(table) {
      const rows = [];
      for (let from = 0; ; from += 1000) {
        const res = await call('GET', `/rest/v1/${table}?select=*&order=${pkOf(table).join(',')}`, { extra: { Range: `${from}-${from + 999}`, 'Range-Unit': 'items' } });
        const page = await res.json();
        rows.push(...page);
        if (page.length < 1000) return rows;
      }
    },
    async exists(bucket, path) {
      const res = await call('HEAD', `/storage/v1/object/authenticated/${bucket}/${encodePath(path)}`, { ok: [400, 404] });
      return res.ok;
    },
    async upload(bucket, path, bytes, mime) {
      await call('POST', `/storage/v1/object/${bucket}/${encodePath(path)}`, {
        body: bytes, extra: { 'Content-Type': mime, 'x-upsert': 'true', 'Cache-Control': 'max-age=31536000' },
      });
    },
    async download(bucket, path) {
      const res = await call('GET', `/storage/v1/object/authenticated/${bucket}/${encodePath(path)}`);
      return Buffer.from(await res.arrayBuffer());
    },
    async list(bucket, prefix = '') {
      const out = [];
      for (let offset = 0; ; offset += 1000) {
        const res = await call('POST', `/storage/v1/object/list/${bucket}`, {
          body: JSON.stringify({ prefix, limit: 1000, offset, sortBy: { column: 'name', order: 'asc' } }), extra: { 'Content-Type': 'application/json' },
        });
        const page = await res.json();
        for (const item of page) {
          const full = prefix ? `${prefix}/${item.name}` : item.name;
          if (item.id === null) out.push(...(await this.list(bucket, full))); // a folder
          else out.push(full);
        }
        if (page.length < 1000) return out;
      }
    },
    async remove(bucket, paths) {
      for (let i = 0; i < paths.length; i += 100) {
        await call('DELETE', `/storage/v1/object/${bucket}`, { body: JSON.stringify({ prefixes: paths.slice(i, i + 100) }), extra: { 'Content-Type': 'application/json' } });
      }
    },
  };
}
const encodePath = (p) => p.split('/').map(encodeURIComponent).join('/');

export async function syncRemote({ tables, files, source, url, key, log = console.log, removeOrphans = true, verifyOnly = false }) {
  const api = remote(url, key);
  let uploaded = 0;
  let result = null;
  if (!verifyOnly) {
    // 2. files
    for (const f of files) {
      if (await api.exists(f.bucket, f.path)) continue;
      await api.upload(f.bucket, f.path, Buffer.from(f.base64, 'base64'), f.mime);
      uploaded++;
    }
    log(`files: ${files.length} expected, ${uploaded} uploaded`);
    // 3. rows
    result = await api.rpc('import_firestore_snapshot', { p_tables: tables, p_source: source });
    log(`rows imported: ${Object.entries(result).map(([t, r]) => `${t} ${r.upserted}${r.deleted ? ` (-${r.deleted})` : ''}`).join(', ')}`);
  }
  // 4. verification
  const actual = {};
  for (const t of TABLE_ORDER) actual[t] = await api.selectAll(t);
  const rowProblems = compareTables(tables, actual);
  const fileProblems = [];
  for (const f of files) {
    let bytes;
    try {
      bytes = await api.download(f.bucket, f.path);
    } catch (err) {
      fileProblems.push({ bucket: f.bucket, path: f.path, problem: /404|not_found/.test(err.message) ? 'missing' : err.message.slice(0, 100) });
      continue;
    }
    if (bytes.length !== f.size || sha256(bytes) !== f.sha256) fileProblems.push({ bucket: f.bucket, path: f.path, problem: 'content differs' });
  }
  log(`verified: ${TABLE_ORDER.reduce((n, t) => n + (tables[t]?.length || 0), 0)} rows, ${files.length} files; ${rowProblems.length} row and ${fileProblems.length} file problems`);
  // 5. orphans
  const orphans = [];
  if (removeOrphans && !verifyOnly && !rowProblems.length && !fileProblems.length) {
    const wanted = new Set(files.map((f) => `${f.bucket}/${f.path}`));
    for (const bucket of BUCKETS) {
      const extra = (await api.list(bucket)).filter((p) => !wanted.has(`${bucket}/${p}`) && !p.endsWith('.emptyFolderPlaceholder'));
      if (extra.length) await api.remove(bucket, extra);
      orphans.push(...extra.map((p) => `${bucket}/${p}`));
    }
    log(`orphaned objects removed: ${orphans.length}`);
  }
  return { result, rowProblems, fileProblems, orphans, uploaded };
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

async function main() {
  const args = process.argv.slice(2);
  const opt = (name) => args.includes(name);
  const value = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  const dir = value('--export');
  if (!dir) throw new Error('--export DIR is required');
  const url = process.env.SUPABASE_URL || 'https://pzpluhzagtfzjeuxmcgl.supabase.co';
  const exp = loadExport(dir);
  const { tables, files, report } = transform(exp, { supabaseUrl: url });
  const source = { exportStartedAt: exp.manifest.startedAt, exportFinishedAt: exp.manifest.finishedAt, counts: exp.manifest.counts };
  const summary = {
    export: { startedAt: exp.manifest.startedAt, counts: exp.manifest.counts },
    rows: Object.fromEntries(TABLE_ORDER.map((t) => [t, tables[t].length])),
    files: Object.fromEntries(['photos', 'private-docs', 'recitations', 'community'].map((b) => [b, {
      count: files.filter((f) => f.bucket === b).length, bytes: files.filter((f) => f.bucket === b).reduce((n, f) => n + f.size, 0),
    }])),
    report: {
      unmappedFields: Object.fromEntries(Object.entries(report.unmappedFields).map(([k, ids]) => [k, ids.length])),
      skipped: report.skipped, fileProblems: report.fileProblems, notes: report.notes,
    },
  };
  console.log(JSON.stringify({ rows: summary.rows, files: summary.files, unmappedFields: summary.report.unmappedFields,
    skipped: report.skipped.length, fileProblems: report.fileProblems.length, notes: report.notes.length }));
  if (report.fileProblems.length && !opt('--allow-file-problems')) throw new Error('Damaged files in the export (see the report); fix or pass --allow-file-problems');

  if (opt('--dry-run')) {
    summary.mode = 'dry-run';
  } else if (opt('--local')) {
    const { result, actual } = await importLocal(tables, source);
    const problems = compareTables(tables, actual);
    summary.mode = 'local';
    summary.import = result;
    summary.rowProblems = problems;
    console.log(`local import: ${problems.length} row problems`);
    if (problems.length) process.exitCode = 1;
  } else {
    const key = process.env.SUPABASE_SECRET_KEY;
    if (!key) throw new Error('SUPABASE_SECRET_KEY is required');
    const out = await syncRemote({ tables, files, source, url, key, removeOrphans: !opt('--keep-orphans'), verifyOnly: opt('--verify-only') });
    Object.assign(summary, { mode: opt('--verify-only') ? 'verify' : 'remote', import: out.result, rowProblems: out.rowProblems, fileProblems: out.fileProblems, orphansRemoved: out.orphans, uploaded: out.uploaded });
    if (out.rowProblems.length || out.fileProblems.length) process.exitCode = 1;
  }
  const reportFile = process.env.REPORT_FILE || join(dir, 'sync-report.json');
  await writeFile(reportFile, JSON.stringify(summary, null, 2), { mode: 0o600 });
  console.log(`report: ${reportFile}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
