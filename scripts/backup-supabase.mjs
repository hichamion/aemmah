#!/usr/bin/env node
/**
 * Encrypted backup of all the site's data and files, made every night by .github/workflows/backup.yml and kept as
 * a workflow artifact (the free Supabase plan has no downloadable backups). The schema is in supabase/migrations.
 *
 *   node scripts/backup-supabase.mjs            → writes $OUT_DIR/aemmah-backup-<date>.bin
 *
 * Format: AES-256-GCM over gzip(JSON { createdAt, commit, tables: { table: rows }, files: [{ bucket, path,
 * contentType, sha256, base64 }] }), key = scrypt(BACKUP_PASSPHRASE, salt). Without the passphrase the file is
 * unreadable, so it may be stored where others can download it. Restore with scripts/restore-backup.mjs.
 *
 * Environment: SUPABASE_URL, SUPABASE_SECRET_KEY, BACKUP_PASSPHRASE (≥ 20 characters), OUT_DIR (default .)
 */
import { createCipheriv, createDecipheriv, createHash, randomBytes, scryptSync } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import { appendSummary, supabaseAdmin } from './lib/admin-clients.mjs';

export const TABLES = ['admins', 'users', 'imams', 'imam_contacts', 'private_docs', 'recitations', 'mosques', 'mosque_contacts',
  'applications', 'messages', 'reports', 'feedback', 'testimonials', 'testimonial_contacts', 'community_settings', 'posts',
  'post_votes', 'post_poll_votes', 'post_comments', 'media', 'files', 'saved_posts', 'notifications', 'visits', 'visitors',
  'profile_stats', 'announcements', 'site_settings', 'job_state', 'welcomes', 'feedback_emails', 'mosque_announcements',
  'profile_edits'];
export const BUCKETS = ['photos', 'private-docs', 'recitations', 'community'];
const MAGIC = Buffer.from('AEMMAHBK1');
const sha256 = (b) => createHash('sha256').update(b).digest('hex');

export function encrypt(plain, passphrase) {
  if (!passphrase || passphrase.length < 20) throw new Error('BACKUP_PASSPHRASE must have at least 20 characters');
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = scryptSync(passphrase, salt, 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([cipher.update(plain), cipher.final()]);
  return Buffer.concat([MAGIC, salt, iv, cipher.getAuthTag(), body]);
}

export function decrypt(blob, passphrase) {
  if (!blob.subarray(0, MAGIC.length).equals(MAGIC)) throw new Error('not an Aemmah backup');
  let o = MAGIC.length;
  const salt = blob.subarray(o, (o += 16));
  const iv = blob.subarray(o, (o += 12));
  const tag = blob.subarray(o, (o += 16));
  const key = scryptSync(passphrase, salt, 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(blob.subarray(o)), decipher.final()]);
}

export const pack = (backup, passphrase) => encrypt(gzipSync(Buffer.from(JSON.stringify(backup))), passphrase);
export const unpack = (blob, passphrase) => JSON.parse(gunzipSync(decrypt(blob, passphrase)).toString('utf8'));

export async function makeBackup(db, { commit = '' } = {}) {
  const tables = {};
  for (const t of TABLES) tables[t] = await db.select(t, 'select=*');
  const files = [];
  for (const bucket of BUCKETS) {
    for (const o of await db.storage.list(bucket)) {
      if (o.name.endsWith('.emptyFolderPlaceholder')) continue;
      const bytes = Buffer.from(await db.storage.download(bucket, o.name));
      files.push({ bucket, path: o.name, sha256: sha256(bytes), size: bytes.length, base64: bytes.toString('base64') });
    }
  }
  return { createdAt: new Date().toISOString(), commit, tables, files };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const env = process.env;
  (async () => {
    const backup = await makeBackup(supabaseAdmin(), { commit: env.GITHUB_SHA || '' });
    const blob = pack(backup, env.BACKUP_PASSPHRASE);
    // Check the file can be read back before calling it a backup.
    const check = unpack(blob, env.BACKUP_PASSPHRASE);
    if (check.files.length !== backup.files.length || TABLES.some((t) => check.tables[t].length !== backup.tables[t].length)) {
      throw new Error('the backup could not be read back');
    }
    const file = join(env.OUT_DIR || '.', `aemmah-backup-${backup.createdAt.slice(0, 19).replace(/[:T]/g, '-')}.bin`);
    await writeFile(file, blob, { mode: 0o600 });
    const rows = TABLES.reduce((n, t) => n + backup.tables[t].length, 0);
    const line = `${rows} rows in ${TABLES.length} tables, ${backup.files.length} files (${(blob.length / 1024 / 1024).toFixed(1)} MB encrypted) → ${file}`;
    console.log(line);
    await appendSummary(`### Backup\n${line}`);
  })().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
