import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { importPublicCatalog } from '../scripts/import-public-catalog.mjs';

let db;
test.before(async () => {
  db = new PGlite();
  await db.exec('create role anon; create role authenticated; create role service_role;');
  const migration = await readFile(new URL('../supabase/migrations/20261215110000_public_catalog.sql', import.meta.url), 'utf8');
  await db.exec(migration);
});
test.after(async () => db.close());

const imam = { name: 'Example', approvalStatus: 'approved', availabilityState: 'available_now', createdAt: '2026-01-01', experiences: [{ title: 'Imam' }] };
const mosque = { mosqueName: 'Example', approvalStatus: 'approved', activeState: 'active', requirements: ['Arabic'] };

test('only service role can write; public and signed-in users can read', async () => {
  await db.exec('set role service_role');
  await db.query('insert into public.public_catalog_imams values ($1, $2::jsonb)', ['imam-1', JSON.stringify(imam)]);
  await db.query('insert into public.public_catalog_mosques values ($1, $2::jsonb)', ['mosque-1', JSON.stringify(mosque)]);
  for (const role of ['anon', 'authenticated']) {
    await db.exec(`set role ${role}`);
    assert.equal((await db.query('select id from public.public_catalog_imams')).rows[0].id, 'imam-1');
    assert.equal((await db.query('select id from public.public_catalog_mosques')).rows[0].id, 'mosque-1');
    await assert.rejects(db.query('delete from public.public_catalog_imams'), /permission denied/);
    await assert.rejects(db.query('select aemmah_private.public_imam($1::jsonb)', [JSON.stringify(imam)]), /permission denied/);
    await assert.rejects(db.query("select public.replace_public_catalog(1, '[]', '[]', true)"), /permission denied/);
  }
  await db.exec('reset role');
});

test('catalog replacement is atomic, rejects stale input and protects against accidental empty imports', async () => {
  await db.exec('reset role; delete from public.public_catalog_imams; delete from public.public_catalog_mosques; delete from aemmah_private.public_catalog_import; set role service_role;');
  const replace = (time, imams, mosques, allowEmpty = false) => db.query(
    'select public.replace_public_catalog($1, $2::jsonb, $3::jsonb, $4) as summary',
    [time, JSON.stringify(imams), JSON.stringify(mosques), allowEmpty]
  );
  const records = [{ id: 'one', ...imam }, { id: 'two', ...imam }];
  const mosques = [{ id: 'mosque', ...mosque }];
  const initial = await replace(1000, records, mosques);
  assert.deepEqual(initial.rows[0].summary, { generatedAt: 1000, imams: 2, mosques: 1 });
  await assert.rejects(replace(1000, [records[0]], mosques), /not newer/);
  await assert.rejects(replace(1001, [], mosques), /explicit approval/);
  await assert.rejects(replace(1001, [records[0], { ...records[1], email: 'private' }], mosques), /check constraint/);
  await assert.rejects(replace(1001, [records[0], records[0]], mosques), /Duplicate/);
  assert.equal((await db.query('select count(*)::int as count from public.public_catalog_imams')).rows[0].count, 2);
  assert.equal((await db.query('select generated_at from aemmah_private.public_catalog_import')).rows[0].generated_at, 1000);
  await replace(1001, [records[0]], mosques);
  assert.deepEqual((await db.query('select id from public.public_catalog_imams')).rows.map((r) => r.id), ['one']);
  await replace(1002, [], [], true);
  assert.equal((await db.query('select count(*)::int as count from public.public_catalog_imams')).rows[0].count, 0);
  await db.exec('reset role');
});

test('private fields, nested fields and unpublished records cannot enter public projections', async () => {
  await db.exec('set role service_role');
  const invalidImams = [
    { ...imam, visaDetails: 'private' },
    { ...imam, experiences: [{ title: 'Imam', phone: 'private' }] },
    { ...imam, recitationMeta: { title: 'Sample', extra: 'private' } },
    { ...imam, khateeb: { regions: { secret: 'private' } } },
    { ...imam, name: { secret: 'private' } },
    { ...imam, availabilityState: 'paused' },
    { ...imam, approvalStatus: 'pending' },
  ];
  for (const value of invalidImams) {
    await assert.rejects(db.query('insert into public.public_catalog_imams values ($1, $2::jsonb)', ['bad', JSON.stringify(value)]), /check constraint/);
  }
  for (const value of [
    { ...mosque, email: 'private' },
    { ...mosque, requirements: [{ phone: 'private' }] },
    { ...mosque, activeState: 'closed' },
    { ...mosque, approvalStatus: 'pending' },
  ]) {
    await assert.rejects(db.query('insert into public.public_catalog_mosques values ($1, $2::jsonb)', ['bad', JSON.stringify(value)]), /check constraint/);
  }
  await db.exec('reset role');
});

test('public catalog supports bounded ordered pages', async () => {
  await db.exec('set role service_role');
  await db.query('insert into public.public_catalog_imams values ($1, $2::jsonb)', ['imam-2', JSON.stringify({ ...imam, createdAt: '2026-02-01' })]);
  await db.exec('set role anon');
  const result = await db.query("select id from public.public_catalog_imams order by profile ->> 'createdAt' desc, id limit 1");
  assert.equal(result.rows.length, 1);
  assert.equal(result.rows[0].id, 'imam-2');
  await db.exec('reset role');
});

test('importer and PostgreSQL replacement work together using synthetic records', async () => {
  await db.exec('reset role; delete from public.public_catalog_imams; delete from public.public_catalog_mosques; delete from aemmah_private.public_catalog_import; set role service_role;');
  const generatedAt = Date.now();
  const snapshot = { generatedAt, imams: [{ id: 'public-imam', ...imam }], mosques: [{ id: 'public-mosque', ...mosque }] };
  const fetchImpl = async (_url, init) => {
    if (!init.method) return Response.json(snapshot);
    const body = JSON.parse(init.body);
    const result = await db.query('select public.replace_public_catalog($1, $2::jsonb, $3::jsonb, $4) as summary', [
      body.p_generated_at, JSON.stringify(body.p_imams), JSON.stringify(body.p_mosques), body.p_allow_empty,
    ]);
    return Response.json(result.rows[0].summary);
  };
  const result = await importPublicCatalog({
    catalogUrl: 'https://cache.example/v1/catalog',
    supabaseUrl: 'https://project.supabase.co',
    secretKey: 'synthetic-key',
    now: generatedAt,
    fetchImpl,
  });
  assert.deepEqual(result, { generatedAt, imams: 1, mosques: 1 });
  await db.exec('set role anon');
  const rows = await db.query('select id, profile from public.public_catalog_imams');
  assert.equal(rows.rows[0].id, 'public-imam');
  assert.equal(rows.rows[0].profile.name, 'Example');
  await db.exec('reset role');
});
