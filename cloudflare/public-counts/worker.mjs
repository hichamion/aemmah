import firebaseConfig from '../../src/firebase-applet-config.json' with { type: 'json' };
import { CATALOG_KEY, HOME_KEY, MAX_CATALOG_AGE_MS, refreshCatalog } from './catalog.mjs';

const SNAPSHOT_KEY = 'public-counts-v1';
const MAX_AGE_MS = 60 * 60 * 1000;

const filter = (field, value) => ({
  fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: { stringValue: value } },
});

async function count(collection, extraFilter, fetchImpl) {
  const filters = [filter('approvalStatus', 'approved')];
  if (extraFilter) filters.push(filter(...extraFilter));
  const structuredQuery = {
    from: [{ collectionId: collection }],
    where: filters.length === 1 ? filters[0] : { compositeFilter: { op: 'AND', filters } },
  };
  const { projectId, firestoreDatabaseId, apiKey } = firebaseConfig;
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(firestoreDatabaseId)}/documents:runAggregationQuery`;
  const response = await fetchImpl(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': apiKey },
    body: JSON.stringify({ structuredAggregationQuery: { structuredQuery, aggregations: [{ alias: 'total', count: {} }] } }),
  });
  if (!response.ok) throw new Error(`Firestore ${collection} count failed: HTTP ${response.status}`);
  const result = await response.json();
  const value = result?.[0]?.result?.aggregateFields?.total?.integerValue;
  if (typeof value !== 'string' || !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) {
    throw new Error(`Firestore ${collection} returned an invalid count`);
  }
  return Number(value);
}

export async function refreshSnapshot(env, fetchImpl = fetch) {
  const [approvedImams, pausedImams, approvedMosques, closedMosques] = await Promise.all([
    count('imams', null, fetchImpl),
    count('imams', ['availabilityState', 'paused'], fetchImpl),
    count('mosques', null, fetchImpl),
    count('mosques', ['activeState', 'closed'], fetchImpl),
  ]);
  if (pausedImams > approvedImams || closedMosques > approvedMosques) {
    throw new Error('Firestore counts changed during refresh; snapshot not updated');
  }
  const snapshot = {
    generatedAt: Date.now(),
    counts: {
      imams: approvedImams - pausedImams,
      mosques: approvedMosques - closedMosques,
      approvedImams,
      approvedMosques,
    },
  };
  await env.PUBLIC_COUNTS.put(SNAPSHOT_KEY, JSON.stringify(snapshot));
  return snapshot;
}

export async function serve(request, env, now = Date.now()) {
  const headers = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
  const url = new URL(request.url);
  if (request.method !== 'GET' || !['/v1/counts', '/v1/catalog', '/v1/home'].includes(url.pathname)) {
    return new Response('Not found', { status: 404, headers });
  }
  try {
    if (url.pathname === '/v1/catalog' || url.pathname === '/v1/home') {
      const { value, metadata } = await env.PUBLIC_COUNTS.getWithMetadata(url.pathname === '/v1/catalog' ? CATALOG_KEY : HOME_KEY, 'stream');
      const age = now - metadata?.generatedAt;
      if (!value || typeof metadata?.generatedAt !== 'number' || !Number.isFinite(age) || age < -60_000 || age >= MAX_CATALOG_AGE_MS) {
        return new Response('Public catalog unavailable', { status: 503, headers });
      }
      return new Response(value, { headers: { ...headers, 'Content-Type': 'application/json' } });
    }
    const snapshot = await env.PUBLIC_COUNTS.get(SNAPSHOT_KEY, 'json');
    const age = now - snapshot?.generatedAt;
    const counts = snapshot?.counts;
    const validCount = (value) => Number.isSafeInteger(value) && value >= 0;
    if (typeof snapshot?.generatedAt !== 'number' || !Number.isFinite(age) || age < -60_000 || age > MAX_AGE_MS
      || !counts || !validCount(counts.imams) || !validCount(counts.mosques)
      || !validCount(counts.approvedImams) || !validCount(counts.approvedMosques)
      || counts.imams > counts.approvedImams || counts.mosques > counts.approvedMosques) {
      return new Response('Public counts unavailable', { status: 503, headers });
    }
    const { imams, mosques, approvedImams, approvedMosques } = counts;
    return Response.json({ generatedAt: snapshot.generatedAt, counts: { imams, mosques, approvedImams, approvedMosques } }, { headers });
  } catch (error) {
    console.error('[public-counts] KV read failed:', error);
    return new Response('Public counts unavailable', { status: 503, headers });
  }
}

export default {
  fetch(request, env) {
    return serve(request, env);
  },
  async scheduled(_controller, env) {
    const snapshot = await refreshCatalog(env);
    await env.PUBLIC_COUNTS.put(SNAPSHOT_KEY, JSON.stringify({ generatedAt: snapshot.generatedAt, counts: snapshot.counts }));
  },
};
