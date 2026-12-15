import assert from 'node:assert/strict';
import test from 'node:test';
import worker, { refreshSnapshot, serve } from '../cloudflare/public-counts/worker.mjs';

const counts = { imams: 48, mosques: 2, approvedImams: 49, approvedMosques: 4 };

test('scheduled refresh stores only aggregate counts with the correct Firestore filters', async () => {
  const queries = [];
  let stored;
  const env = { PUBLIC_COUNTS: { async put(key, value) { stored = { key, value: JSON.parse(value) }; } } };
  const values = [49, 1, 4, 2];
  const fetchImpl = async (_url, request) => {
    queries.push(JSON.parse(request.body).structuredAggregationQuery.structuredQuery);
    return Response.json([{ result: { aggregateFields: { total: { integerValue: String(values[queries.length - 1]) } } } }]);
  };
  const snapshot = await refreshSnapshot(env, fetchImpl);
  assert.deepEqual(snapshot.counts, counts);
  assert.deepEqual(stored.value, snapshot);
  assert.equal(stored.key, 'public-counts-v1');
  assert.deepEqual(queries.map((q) => q.from[0].collectionId), ['imams', 'imams', 'mosques', 'mosques']);
  assert.equal(queries[0].where.fieldFilter.value.stringValue, 'approved');
  assert.equal(queries[1].where.compositeFilter.filters[1].fieldFilter.value.stringValue, 'paused');
  assert.equal(queries[3].where.compositeFilter.filters[1].fieldFilter.value.stringValue, 'closed');
});

test('a failed or inconsistent Firestore query never overwrites the last snapshot', async () => {
  for (const values of [[49, 50, 4, 2], [49, 'invalid', 4, 2]]) {
    let writes = 0;
    let calls = 0;
    const env = { PUBLIC_COUNTS: { async put() { writes++; } } };
    const fetchImpl = async () => Response.json([{ result: { aggregateFields: { total: { integerValue: String(values[calls++]) } } } }]);
    await assert.rejects(refreshSnapshot(env, fetchImpl));
    assert.equal(writes, 0);
  }
  let writes = 0;
  await assert.rejects(refreshSnapshot({ PUBLIC_COUNTS: { async put() { writes++; } } }, async () => new Response('', { status: 429 })));
  assert.equal(writes, 0);
});

test('the endpoint returns only a valid snapshot, even with a runtime context argument', async () => {
  const request = new Request('https://example.test/v1/counts');
  const snapshot = { generatedAt: Date.now(), counts: { ...counts, private: 'not public' }, private: 'not public' };
  const env = { PUBLIC_COUNTS: { async get() { return snapshot; } } };
  const response = await worker.fetch(request, env, {});
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
  assert.deepEqual(await response.json(), { generatedAt: snapshot.generatedAt, counts });
});

test('missing, future or malformed snapshots fail closed', async () => {
  const now = 2_000_000;
  for (const snapshot of [
    null,
    { generatedAt: now + 60_001, counts },
    { generatedAt: now, counts: { ...counts, imams: -1 } },
  ]) {
    const response = await serve(new Request('https://example.test/v1/counts'), { PUBLIC_COUNTS: { async get() { return snapshot; } } }, now);
    assert.equal(response.status, 503);
  }
  const old = { generatedAt: now - 60 * 60 * 1000 - 1, counts };
  assert.equal((await serve(new Request('https://example.test/v1/counts'), { PUBLIC_COUNTS: { async get() { return old; } } }, now)).status, 200);
});
