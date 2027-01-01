#!/usr/bin/env node
/**
 * Removes files that no row uses any more: an upload whose form was not saved, a picture replaced while the old
 * one could not be deleted, the audio of a profile deleted by an admin… The site deletes files as it goes; this
 * daily job catches what it could not. Only objects older than MIN_AGE_HOURS (default 24) are touched, so an
 * upload in progress is never removed.
 *
 * Environment: SUPABASE_URL, SUPABASE_SECRET_KEY; MIN_AGE_HOURS; DRY_RUN=1 only lists.
 */
import { pathToFileURL } from 'node:url';
import { appendSummary, supabaseAdmin } from './lib/admin-clients.mjs';

const PUBLIC_PHOTOS = '/storage/v1/object/public/photos/';

/** Every object path a row refers to, by bucket. */
export async function referencedObjects(db) {
  const col = async (table, column, filter = '') =>
    (await db.select(table, `select=${column}${filter}`)).map((r) => r[column]).filter(Boolean);
  const accountPhotos = (await col('users', 'photo_url', `&photo_url=like.*${encodeURIComponent(PUBLIC_PHOTOS)}*`))
    .map((u) => decodeURIComponent(u.slice(u.indexOf(PUBLIC_PHOTOS) + PUBLIC_PHOTOS.length)));
  return {
    photos: new Set([...(await col('imams', 'photo_path')), ...(await col('mosques', 'photo_path')), ...(await col('announcements', 'image_path')), ...accountPhotos]),
    'private-docs': new Set(await col('private_docs', 'storage_path')),
    recitations: new Set(await col('recitations', 'storage_path')),
    community: new Set([...(await col('media', 'storage_path')), ...(await col('files', 'storage_path'))]),
  };
}

export async function cleanStorage({ db, minAgeHours = 24, dry = false, now = Date.now(), log = console.log }) {
  const used = await referencedObjects(db);
  const result = {};
  for (const [bucket, keep] of Object.entries(used)) {
    const objects = await db.storage.list(bucket);
    const old = (o) => !o.created_at || now - Date.parse(o.created_at) > minAgeHours * 3600 * 1000;
    const unused = objects.filter((o) => !keep.has(o.name) && !o.name.endsWith('.emptyFolderPlaceholder') && old(o)).map((o) => o.name);
    const missing = [...keep].filter((p) => !objects.some((o) => o.name === p));
    if (unused.length && !dry) await db.storage.remove(bucket, unused);
    result[bucket] = { objects: objects.length, referenced: keep.size, removed: unused.length, missing: missing.length };
    log(`${bucket}: ${objects.length} file(s), ${unused.length} unused ${dry ? 'would be ' : ''}removed${missing.length ? `, ${missing.length} referenced but MISSING` : ''}`);
    for (const p of missing) log(`  missing: ${bucket}/${p}`);
  }
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  cleanStorage({ db: supabaseAdmin(), minAgeHours: Number(process.env.MIN_AGE_HOURS || 24), dry: process.env.DRY_RUN === '1' })
    .then(async (r) => {
      await appendSummary(`### Storage clean-up\n${Object.entries(r).map(([b, x]) => `${b}: ${x.objects} files, ${x.removed} removed, ${x.missing} missing`).join('; ')}`);
      // A file a row needs but which is gone is a real problem: make the run fail so it is noticed.
      if (Object.values(r).some((x) => x.missing)) process.exitCode = 1;
    })
    .catch((e) => {
      console.error(e.message);
      process.exit(1);
    });
}
