import { pathToFileURL } from 'node:url';
import { fields, nestedFields } from '../cloudflare/public-counts/catalog.mjs';

const MAX_SOURCE_AGE_MS = 60 * 60 * 1000;

function endpoint(value, name) {
  if (!value) throw new Error(`${name} is required`);
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new Error(`${name} must be an HTTPS URL without credentials or query parameters`);
  }
  return url;
}

function validate(snapshot, now, allowEmpty) {
  if (!snapshot || typeof snapshot !== 'object'
    || !Number.isSafeInteger(snapshot.generatedAt) || snapshot.generatedAt <= 0
    || snapshot.generatedAt > now + 60_000 || now - snapshot.generatedAt >= MAX_SOURCE_AGE_MS
    || !Array.isArray(snapshot.imams) || !Array.isArray(snapshot.mosques)) {
    throw new Error('Public catalog snapshot is invalid or too old to import');
  }
  for (const [name, records] of [['imams', snapshot.imams], ['mosques', snapshot.mosques]]) {
    if (!allowEmpty && records.length === 0) throw new Error(`Empty ${name} requires --allow-empty`);
    const ids = new Set();
    for (const record of records) {
      if (!record || typeof record !== 'object' || Array.isArray(record)
        || typeof record.id !== 'string' || !record.id.trim() || ids.has(record.id)) {
        throw new Error(`Invalid or duplicate ${name} record id`);
      }
      ids.add(record.id);
      if (record.approvalStatus !== 'approved'
        || (name === 'imams' && record.availabilityState === 'paused')
        || (name === 'mosques' && record.activeState === 'closed')) {
        throw new Error(`Unpublished ${name} record`);
      }
      for (const [key, value] of Object.entries(record)) {
        if (key !== 'id' && !fields[name].includes(key)) throw new Error(`Non-public ${name} field`);
        if (value === null || typeof value !== 'object') continue;
        if (key === 'titles' || key === 'requirements') {
          if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) throw new Error(`Invalid ${name} field: ${key}`);
          continue;
        }
        const allowed = nestedFields[key];
        const isArrayField = ['experiences', 'certificates', 'preferredLocations', 'languageList'].includes(key);
        if (!allowed || Array.isArray(value) !== isArrayField) throw new Error(`Invalid ${name} field: ${key}`);
        for (const item of isArrayField ? value : [value]) {
          if (!item || typeof item !== 'object' || Array.isArray(item)
            || Object.entries(item).some(([nestedKey, nestedValue]) =>
              !allowed.includes(nestedKey) || (nestedValue !== null && typeof nestedValue === 'object'))) {
            throw new Error(`Non-public nested ${name} field: ${key}`);
          }
        }
      }
    }
  }
}

export async function importPublicCatalog({ catalogUrl, supabaseUrl, secretKey, allowEmpty = false, fetchImpl = fetch, now = Date.now() }) {
  const source = endpoint(catalogUrl, 'PUBLIC_CATALOG_URL');
  const target = endpoint(supabaseUrl, 'SUPABASE_URL');
  if (!secretKey) throw new Error('SUPABASE_SECRET_KEY is required');
  if (!target.hostname.endsWith('.supabase.co')) {
    throw new Error('SUPABASE_URL must be a Supabase project URL');
  }

  const response = await fetchImpl(source, { redirect: 'error' });
  if (!response.ok) throw new Error(`Public catalog request failed: HTTP ${response.status}`);
  const snapshot = await response.json();
  validate(snapshot, now, allowEmpty);

  const result = await fetchImpl(new URL('/rest/v1/rpc/replace_public_catalog', target), {
    method: 'POST',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json', apikey: secretKey },
    body: JSON.stringify({
      p_generated_at: snapshot.generatedAt,
      p_imams: snapshot.imams,
      p_mosques: snapshot.mosques,
      p_allow_empty: allowEmpty,
    }),
  });
  if (!result.ok) throw new Error(`Supabase catalog import failed: HTTP ${result.status}`);
  const summary = await result.json();
  if (!summary || summary.generatedAt !== snapshot.generatedAt
    || summary.imams !== snapshot.imams.length || summary.mosques !== snapshot.mosques.length) {
    throw new Error('Supabase returned an invalid import result');
  }
  return summary;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg !== '--allow-empty')) {
    console.error('Usage: node scripts/import-public-catalog.mjs [--allow-empty]');
    process.exitCode = 1;
  } else {
    importPublicCatalog({
      catalogUrl: process.env.PUBLIC_CATALOG_URL,
      supabaseUrl: process.env.SUPABASE_URL,
      secretKey: process.env.SUPABASE_SECRET_KEY,
      allowEmpty: args.includes('--allow-empty'),
    }).then((summary) => {
      console.log(`Imported ${summary.imams} imams and ${summary.mosques} mosques from snapshot ${summary.generatedAt}.`);
    }).catch((error) => {
      console.error(`Public catalog import failed: ${error.message}`);
      process.exitCode = 1;
    });
  }
}
