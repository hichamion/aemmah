// The read-only fallback: what the Cloudflare Worker copies and serves, and what the site accepts from it.
import assert from 'node:assert/strict';
import test from 'node:test';
import { rolldown } from 'rolldown';
import { fileURLToPath } from 'node:url';
import { KEY, LISTS, MAX_AGE_MS, refresh, serve } from '../cloudflare/public-counts/worker.mjs';

const env = () => {
  const store = new Map();
  return {
    store,
    SUPABASE_URL: 'https://example.supabase.co',
    SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_x',
    PUBLIC_COUNTS: {
      put: async (key, value, options) => void store.set(key, { value, options }),
      get: async (key) => (store.has(key) ? JSON.parse(store.get(key).value) : null),
    },
  };
};
const get = (path) => new Request(`https://worker.example${path}`);

test('the copy asks only for approved, visible records and the listed columns', async () => {
  const e = env();
  const urls = [];
  await refresh(e, async (url, init) => {
    urls.push(decodeURIComponent(url));
    assert.deepEqual(init.headers, { apikey: 'sb_publishable_x' });
    return Response.json(url.includes('/imams?') ? [{ name: 'A', current_job: 'teacher', owner_uid: 'private' }] : []);
  }, 1000);

  assert.match(urls[0], /\/imams\?select=name,.*&approval_status=eq\.approved&availability_state=neq\.paused&/);
  assert.match(urls[1], /\/mosques\?select=mosque_name,.*&approval_status=eq\.approved&active_state=neq\.closed&/);
  for (const { columns } of Object.values(LISTS)) {
    assert.deepEqual(columns.filter((c) => /uid|^id$|visa|certs|photo|file|phone|email|contact/.test(c)), []);
  }
  const { value, options } = e.store.get(KEY);
  const copy = JSON.parse(value);
  assert.equal(copy.imams[0].currentJob, 'teacher');
  assert.equal('ownerUid' in copy.imams[0], false);
  assert.equal(options.expirationTtl, 7 * 24 * 3600);
});

test('the last good copy stays when Supabase refuses', async () => {
  const e = env();
  await refresh(e, async () => Response.json([]), 1000);
  const before = e.store.get(KEY).value;
  await assert.rejects(refresh(e, async (url) => (url.includes('/mosques?') ? new Response('', { status: 402 }) : Response.json([])), 2000), /HTTP 402/);
  assert.equal(e.store.get(KEY).value, before);
});

test('a copy is served for seven days, then nothing; other addresses are gone', async () => {
  const e = env();
  assert.equal((await serve(get('/v1/fallback'), e, 0)).status, 503);
  await refresh(e, async () => Response.json([]), 1000);
  assert.equal((await serve(get('/v1/fallback'), e, 1000 + MAX_AGE_MS)).status, 200);
  assert.equal((await serve(get('/v1/fallback'), e, 1001 + MAX_AGE_MS)).status, 503);
  for (const path of ['/v1/catalog', '/v1/home', '/v1/counts']) assert.equal((await serve(get(path), e, 1000)).status, 404);
});

test('the site refuses an old, broken or missing copy', async () => {
  const bundle = await rolldown({
    input: fileURLToPath(new URL('../src/lib/fallback.ts', import.meta.url)),
    transform: { define: { 'import.meta.env.VITE_FALLBACK_URL': '""' } },
  });
  const { output } = await bundle.generate({ format: 'esm' });
  await bundle.close();
  const { loadFallback } = await import(`data:text/javascript;base64,${Buffer.from(output[0].code).toString('base64')}`);

  const now = 10 * MAX_AGE_MS;
  const answer = (body, status = 200) => async () => Response.json(body, { status });
  const good = { generatedAt: now - 1000, imams: [], mosques: [] };
  assert.deepEqual(await loadFallback(answer(good), now), good);
  await assert.rejects(loadFallback(answer({ ...good, generatedAt: now - MAX_AGE_MS - 1 }), now));
  await assert.rejects(loadFallback(answer({ generatedAt: now }), now));
  await assert.rejects(loadFallback(answer(good, 503), now));
});
