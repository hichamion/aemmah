#!/usr/bin/env node
/**
 * Restores a backup made by scripts/backup-supabase.mjs: every file (checked against its SHA-256), then ALL rows,
 * replacing the current data in one transaction (public.restore_backup). Put the site in maintenance first
 * (README → «الصيانة») so nobody writes meanwhile.
 *
 *   node scripts/restore-backup.mjs FILE --check     decrypt and verify only (no change)
 *   node scripts/restore-backup.mjs FILE --restore   replace the data of SUPABASE_URL with the backup
 *
 * Environment: SUPABASE_URL, SUPABASE_SECRET_KEY, BACKUP_PASSPHRASE
 */
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { supabaseAdmin } from './lib/admin-clients.mjs';
import { TABLES, unpack } from './backup-supabase.mjs';

const [file, mode] = process.argv.slice(2);
if (!file || !['--check', '--restore'].includes(mode)) {
  console.error('Usage: node scripts/restore-backup.mjs FILE --check|--restore');
  process.exit(1);
}
const backup = unpack(await readFile(file), process.env.BACKUP_PASSPHRASE);
const bad = backup.files.filter((f) => createHash('sha256').update(Buffer.from(f.base64, 'base64')).digest('hex') !== f.sha256);
console.log(`backup of ${backup.createdAt} (commit ${backup.commit || '?'}): ${TABLES.map((t) => `${t} ${backup.tables[t]?.length ?? 0}`).join(', ')}; ${backup.files.length} files, ${bad.length} damaged`);
if (bad.length) process.exit(1);
if (mode === '--restore') {
  const db = supabaseAdmin();
  const types = { pdf: 'application/pdf', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp3: 'audio/mpeg' };
  for (const f of backup.files) await db.storage.upload(f.bucket, f.path, Buffer.from(f.base64, 'base64'), types[f.path.split('.').pop()] || 'application/octet-stream');
  const result = await db.rpc('restore_backup', { p_tables: backup.tables, p_confirm: 'replace all data' });
  console.log(`restored: ${Object.entries(result).map(([t, r]) => `${t} ${r.upserted}${r.deleted ? ` (-${r.deleted})` : ''}`).join(', ')}`);
}
