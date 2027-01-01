#!/usr/bin/env node
/**
 * Read-only, lossless export of the whole Firestore database (raw REST documents, typed values kept) to a
 * local directory, one NDJSON file per collection path kind (e.g. "users", "users/saved", "posts/comments").
 * Used by scripts/migration/sync-to-supabase.mjs. Subcollections are discovered with listCollectionIds, so
 * nothing written by an older version of the site is missed.
 *
 * The output contains private data (contacts, messages, documents): write it only to a private directory
 * (it is created with mode 700) outside the repository, and delete it when the migration is finished.
 *
 * Cost: one read per document, plus one per document whose subcollections are listed (not visits/visitors).
 *
 * Environment:
 *   ACCESS_TOKEN   OAuth token with the cloud-platform (or datastore) scope
 *   PROJECT_ID     default applied-sunspot-701dl
 *   DATABASE_ID    default the site's named database
 *   OUT_DIR        required, e.g. ~/aemmah-migration-work/export-2026-12-17T10-00
 *   FIRESTORE_BASE default https://firestore.googleapis.com
 */
import { mkdir, writeFile, chmod } from 'node:fs/promises';
import { join } from 'node:path';

const env = process.env;
const TOKEN = env.ACCESS_TOKEN;
const PROJECT = env.PROJECT_ID || 'applied-sunspot-701dl';
const DATABASE = env.DATABASE_ID || 'ai-studio-mihrab-c46bc70f-faae-41ff-93c4-7abfe9c33fc3';
const FS = (env.FIRESTORE_BASE || 'https://firestore.googleapis.com').replace(/\/$/, '');
const OUT = env.OUT_DIR;
if (!TOKEN || !OUT) {
  console.error('ACCESS_TOKEN and OUT_DIR are required.');
  process.exit(1);
}

const ROOT = `projects/${PROJECT}/databases/${DATABASE}/documents`;
const headers = { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json', 'x-goog-user-project': PROJECT };
// Collections whose documents never have subcollections (create-only counters): don't pay a read to ask.
const LEAF = new Set(['visits', 'visitors', 'profileStats']);

let reads = 0;
async function api(method, url, body) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
    const text = await res.text();
    if (res.ok) return text ? JSON.parse(text) : null;
    if ((res.status === 429 || res.status >= 500) && attempt < 5) {
      await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
      continue;
    }
    throw new Error(`${method} ${url.slice(FS.length)} → ${res.status} ${text.slice(0, 200)}`);
  }
}

async function collectionIds(parent) {
  const ids = [];
  let pageToken = '';
  do {
    const out = await api('POST', `${FS}/v1/${parent}:listCollectionIds`, { pageSize: 300, ...(pageToken ? { pageToken } : {}) });
    reads++;
    ids.push(...(out?.collectionIds || []));
    pageToken = out?.nextPageToken || '';
  } while (pageToken);
  return ids;
}

async function listDocs(parent, collectionId) {
  const docs = [];
  let pageToken = '';
  do {
    const q = new URLSearchParams({ pageSize: '300', showMissing: 'false' });
    if (pageToken) q.set('pageToken', pageToken);
    const out = await api('GET', `${FS}/v1/${parent}/${collectionId}?${q}`);
    docs.push(...(out?.documents || []));
    reads += Math.max(1, out?.documents?.length || 0);
    pageToken = out?.nextPageToken || '';
  } while (pageToken);
  return docs;
}

const files = new Map(); // kind → lines
const counts = {};
async function walk(parent, kindPrefix) {
  for (const cid of await collectionIds(parent)) {
    const kind = kindPrefix ? `${kindPrefix}/${cid}` : cid;
    const docs = await listDocs(parent, cid);
    counts[kind] = (counts[kind] || 0) + docs.length;
    if (!files.has(kind)) files.set(kind, []);
    for (const d of docs) {
      files.get(kind).push(JSON.stringify({ name: d.name.slice(ROOT.length + 1), createTime: d.createTime, updateTime: d.updateTime, fields: d.fields || {} }));
      if (!LEAF.has(cid)) await walk(d.name, kind);
    }
  }
}

// Documents can also exist only as parents of subcollections ("missing" documents); listDocs with
// showMissing=false skips them, so ask for them explicitly for the collections that have subcollections.
async function missingParents(collectionId) {
  const out = [];
  let pageToken = '';
  do {
    const q = new URLSearchParams({ pageSize: '300', showMissing: 'true', 'mask.fieldPaths': '__name__' });
    if (pageToken) q.set('pageToken', pageToken);
    const res = await api('GET', `${FS}/v1/${ROOT}/${collectionId}?${q}`);
    reads += Math.max(1, res?.documents?.length || 0);
    for (const d of res?.documents || []) if (!d.createTime) out.push(d.name);
    pageToken = res?.nextPageToken || '';
  } while (pageToken);
  return out;
}

const startedAt = new Date().toISOString();
await mkdir(OUT, { recursive: true, mode: 0o700 });
await chmod(OUT, 0o700);
await walk(ROOT, '');
const orphans = {};
for (const cid of ['users', 'posts', 'files', 'privateDocs']) {
  const names = await missingParents(cid);
  if (!names.length) continue;
  orphans[cid] = names.length;
  for (const name of names) await walk(name, cid);
}
for (const [kind, lines] of files) {
  await writeFile(join(OUT, `${kind.replace(/\//g, '__')}.ndjson`), lines.join('\n') + (lines.length ? '\n' : ''), { mode: 0o600 });
}
const manifest = { startedAt, finishedAt: new Date().toISOString(), project: PROJECT, database: DATABASE, counts, orphanParents: orphans, approxReads: reads };
await writeFile(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2), { mode: 0o600 });
console.log(JSON.stringify({ counts, orphanParents: orphans, approxReads: reads }));
