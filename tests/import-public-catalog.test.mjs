import assert from 'node:assert/strict';
import test from 'node:test';
import { importPublicCatalog } from '../scripts/import-public-catalog.mjs';

const now = 1_800_000_000_000;
const snapshot = {
  generatedAt: now - 1000,
  imams: [{ id: 'i1', name: 'Example', approvalStatus: 'approved' }],
  mosques: [{ id: 'm1', mosqueName: 'Example', approvalStatus: 'approved' }],
};
const config = {
  catalogUrl: 'https://cache.example/v1/catalog',
  supabaseUrl: 'https://project.supabase.co',
  secretKey: 'test-secret',
  now,
};

test('imports one validated snapshot and reports only aggregate counts', async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url: String(url), init });
    if (calls.length === 1) return Response.json(snapshot);
    return Response.json({ generatedAt: snapshot.generatedAt, imams: 1, mosques: 1 });
  };
  const result = await importPublicCatalog({ ...config, fetchImpl });
  assert.deepEqual(result, { generatedAt: snapshot.generatedAt, imams: 1, mosques: 1 });
  assert.equal(calls[0].init.redirect, 'error');
  assert.equal(calls[0].init.headers, undefined);
  assert.equal(calls[1].url, 'https://project.supabase.co/rest/v1/rpc/replace_public_catalog');
  assert.equal(calls[1].init.redirect, 'error');
  assert.equal(calls[1].init.headers.Authorization, undefined);
  assert.deepEqual(JSON.parse(calls[1].init.body).p_imams, snapshot.imams);
});

test('refuses stale, malformed, duplicate or unexpectedly empty catalogs before writing', async () => {
  for (const value of [
    { ...snapshot, generatedAt: now - 60 * 60 * 1000 },
    { ...snapshot, generatedAt: now + 60_001 },
    { ...snapshot, imams: [] },
    { ...snapshot, imams: [{ id: 'i1' }, { id: 'i1' }] },
    { ...snapshot, mosques: [{ id: '' }] },
    { ...snapshot, imams: [{ ...snapshot.imams[0], visaDetails: 'private' }] },
    { ...snapshot, imams: [{ ...snapshot.imams[0], experiences: [{ title: 'Imam', phone: 'private' }] }] },
    { ...snapshot, imams: [{ ...snapshot.imams[0], availabilityState: 'paused' }] },
  ]) {
    let calls = 0;
    await assert.rejects(importPublicCatalog({ ...config, fetchImpl: async () => { calls++; return Response.json(value); } }));
    assert.equal(calls, 1);
  }
});

test('does not send credentials to insecure or redirected endpoints and surfaces failures', async () => {
  let calls = 0;
  const fetchImpl = async () => { calls++; return Response.json(snapshot); };
  await assert.rejects(importPublicCatalog({ ...config, supabaseUrl: 'http://example.test', fetchImpl }), /HTTPS/);
  await assert.rejects(importPublicCatalog({ ...config, supabaseUrl: 'http://localhost:54321', fetchImpl }), /HTTPS/);
  await assert.rejects(importPublicCatalog({ ...config, supabaseUrl: 'https://example.test', fetchImpl }), /Supabase project URL/);
  await assert.rejects(importPublicCatalog({ ...config, catalogUrl: 'https://user:pass@example.test', fetchImpl }), /credentials/);
  assert.equal(calls, 0);
  await assert.rejects(importPublicCatalog({ ...config, fetchImpl: async () => new Response('', { status: 503 }) }), /HTTP 503/);
});
