import assert from 'node:assert/strict';
import test from 'node:test';
import worker, { serve } from '../cloudflare/public-counts/worker.mjs';
import { refreshCatalog } from '../cloudflare/public-counts/catalog.mjs';

const value = (v) => {
  if (typeof v === 'string') return { stringValue: v };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return { integerValue: String(v) };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(value) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, value(x)])) } };
};
const document = (id, fields) => ({ name: `projects/test/databases/test/documents/items/${id}`, fields: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, value(v)])) });

function fixture() {
  const data = {
    imams: [
      document('visible', { name: 'Visible', approvalStatus: 'approved', availabilityState: 'available_now', visaDetails: 'private', visaFilePath: 'private', recitationMeta: { title: 'Sample', visibility: 'members', private: 'private' } }),
      document('paused', { name: 'Paused', approvalStatus: 'approved', availabilityState: 'paused' }),
    ],
    mosques: [document('closed', { mosqueName: 'Closed', approvalStatus: 'approved', activeState: 'closed' })],
    testimonials: [document('opinion', { status: 'approved', name: 'Name', contact: 'private', uid: 'private' })],
    announcements: [document('active', { active: true, title: 'News', extra: 'private' }), document('inactive', { active: false, title: 'Hidden' })],
  };
  const calls = [];
  const fetchImpl = async (url, init) => {
    if (url.endsWith('/siteSettings/home')) return Response.json(document('home', { showDefaultSlides: false, other: 'private' }));
    const query = JSON.parse(init.body).structuredQuery;
    calls.push(query);
    return Response.json(data[query.from[0].collectionId].map((item) => ({ document: item })));
  };
  return { data, calls, fetchImpl };
}

test('refresh filters publication state, excludes private fields and derives counts', async () => {
  const f = fixture();
  const written = new Map();
  const snapshot = await refreshCatalog({ PUBLIC_COUNTS: { async put(key, text, options) { written.set(key, { value: JSON.parse(text), options }); } } }, f.fetchImpl, 1234);
  assert.equal(written.get('public-catalog-v2').options.expiration, undefined);
  assert.equal(written.get('public-catalog-v2').options.metadata.generatedAt, 1234);
  assert.deepEqual(written.get('public-catalog-v2').value.imams, snapshot.imams);
  assert.deepEqual(written.get('public-home-v1').value.announcements, snapshot.announcements);
  assert.deepEqual(snapshot.imams.map((i) => i.id), ['visible']);
  assert.deepEqual(snapshot.mosques, []);
  assert.deepEqual(snapshot.counts, { imams: 1, mosques: 0, approvedImams: 2, approvedMosques: 1 });
  assert.deepEqual(snapshot.imams[0].recitationMeta, { title: 'Sample', visibility: 'members' });
  assert.equal(JSON.stringify(snapshot).includes('private'), false);
  assert.equal(snapshot.announcements.length, 1);
  assert.equal(snapshot.showDefaults, false);
  assert.equal(f.calls[0].where.fieldFilter.value.stringValue, 'approved');
  assert.equal(f.calls[2].where.fieldFilter.field.fieldPath, 'status');
});

test('failed or unapproved refresh does not overwrite existing data', async () => {
  let writes = 0;
  const env = { PUBLIC_COUNTS: { async put() { writes++; } } };
  await assert.rejects(refreshCatalog(env, async () => new Response('', { status: 429 })));
  const f = fixture();
  f.data.imams[0] = document('bad', { approvalStatus: 'pending' });
  await assert.rejects(refreshCatalog(env, f.fetchImpl));
  assert.equal(writes, 0);
});

test('catalog and homepage endpoints serve old snapshots without caching responses', async () => {
  const f = fixture();
  const now = 4_000_000;
  const stored = new Map();
  const snapshot = await refreshCatalog({ PUBLIC_COUNTS: { async put(key, text, options) { stored.set(key, { value: text, metadata: options.metadata }); } } }, f.fetchImpl, now);
  const env = { PUBLIC_COUNTS: { async getWithMetadata(key) { return stored.get(key); } } };
  const catalog = await serve(new Request('https://example.test/v1/catalog'), env, now + 100);
  assert.equal(catalog.status, 200);
  assert.equal(catalog.headers.get('cache-control'), 'no-store');
  const body = await catalog.json();
  assert.deepEqual(body.imams, snapshot.imams);
  assert.equal('testimonials' in body, false);
  const home = await serve(new Request('https://example.test/v1/home'), env, now + 100);
  assert.equal('imams' in await home.json(), false);
  assert.equal((await serve(new Request('https://example.test/v1/catalog'), env, now + 24 * 60 * 60 * 1000)).status, 200);
});

test('scheduled refresh writes catalog before compatibility counts', async () => {
  const f = fixture();
  const originalFetch = globalThis.fetch;
  const keys = [];
  globalThis.fetch = f.fetchImpl;
  try {
    await worker.scheduled({}, { PUBLIC_COUNTS: { async put(key) { keys.push(key); } } });
  } finally {
    globalThis.fetch = originalFetch;
  }
  assert.deepEqual(keys, ['public-catalog-v2', 'public-home-v1', 'public-counts-v1']);
});
