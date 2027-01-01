// The browser-side helpers that turn Supabase rows and errors into what the site always used, and the clients of
// the scheduled jobs (claims merge, backup encryption): pure functions, tested without network.
import assert from 'node:assert/strict';
import test from 'node:test';
import { rolldown } from 'rolldown';
import { fileURLToPath } from 'node:url';

async function load(entry) {
  const bundle = await rolldown({
    input: fileURLToPath(new URL(entry, import.meta.url)),
    resolve: { alias: { [fileURLToPath(new URL('../src/supabase.ts', import.meta.url))]: fileURLToPath(new URL('./fixtures/supabase-stub.ts', import.meta.url)) } },
    transform: { define: { 'import.meta.env.VITE_SUPABASE_URL': '"https://example.supabase.co"', 'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': '"sb_publishable_x"' } },
  });
  const { output } = await bundle.generate({ format: 'esm' });
  await bundle.close();
  return import(`data:text/javascript;base64,${Buffer.from(output[0].code).toString('base64')}`);
}

test('rows ↔ the site\'s objects: names, dates, photos, missing values', async () => {
  // rows.ts imports the Supabase client only for photo addresses: give it a stand-in.
  const { fromRow, toRow } = await load('./fixtures/rows-entry.mjs');
  const imam = fromRow({
    id: 'a', owner_uid: 'u', created_at: '2026-12-01T10:00:00.123456+00:00', photo_path: 'u/imam-1.jpg', recitation_meta: null,
    language_list: [{ name: 'ar', level: 'native' }], visa_file_path: null,
  });
  assert.deepEqual(imam, {
    id: 'a', ownerUid: 'u', createdAt: '2026-12-01T10:00:00.123Z', photo: 'https://example.supabase.co/storage/v1/object/public/photos/u/imam-1.jpg',
    languageList: [{ name: 'ar', level: 'native' }],
  });
  assert.deepEqual(fromRow({ photo_url: 'https://lh3/x', sort_order: 2, image_path: null }), { photoURL: 'https://lh3/x', order: 2 });
  assert.deepEqual(toRow({ photoURL: 'p', order: 1, displayName: 'D', skipped: undefined, khateeb: null }), { photo_url: 'p', sort_order: 1, display_name: 'D', khateeb: null });
});

test('database errors keep the codes the site shows messages for', async () => {
  const { toDataError, must, maybe } = await load('../src/lib/errors.ts');
  const code = (e) => toDataError(e).code;
  assert.equal(code({ code: '42501', message: 'new row violates row-level security policy' }), 'permission-denied');
  assert.equal(code({ code: 'PGRST301', message: 'JWT' }), 'permission-denied');
  assert.equal(code({ code: '25006', message: 'cannot execute INSERT in a read-only transaction' }), 'maintenance');
  assert.equal(code({ status: 429, message: 'Too many' }), 'resource-exhausted');
  assert.equal(code(new TypeError('Failed to fetch')), 'unavailable');
  assert.equal(code({ code: '23514', message: 'check' }), 'invalid-argument');
  await assert.rejects(must(Promise.resolve({ data: null, error: { code: '42501', message: 'x' } })), (e) => e.code === 'permission-denied');
  assert.deepEqual(await must(Promise.resolve({ data: [1], error: null })), [1]);
  assert.equal(await maybe(Promise.resolve({ data: null, error: null })), null);
});

test('role claim: added to the account\'s own claims, never overwriting another "role"', async () => {
  const { withSupabaseRole } = await import('../scripts/lib/admin-clients.mjs');
  assert.deepEqual(withSupabaseRole(undefined), { role: 'authenticated' });
  assert.deepEqual(withSupabaseRole('{"plan":"pro"}'), { plan: 'pro', role: 'authenticated' });
  assert.equal(withSupabaseRole('{"role":"authenticated","x":1}'), null);
  assert.throws(() => withSupabaseRole('{"role":"editor"}'), /already used/);
  assert.throws(() => withSupabaseRole('not json'), /not valid JSON/);
});

test('role claim job: counts, dry run, and leaves conflicting accounts alone', async () => {
  const { ensureRoleClaims } = await import('../scripts/ensure-role-claims.mjs');
  const set = [];
  const auth = {
    listUsers: async () => [
      { localId: 'a' }, { localId: 'b', customAttributes: '{"role":"authenticated"}' }, { localId: 'c', customAttributes: '{"role":"x"}' },
      { localId: 'd', customAttributes: '{"tier":2}' },
    ],
    setClaims: async (uid, claims) => set.push([uid, claims]),
  };
  const dry = await ensureRoleClaims({ auth, dry: true, log: () => {} });
  assert.deepEqual([dry.changed, dry.already, dry.problems.length, set.length], [2, 1, 1, 0]);
  await ensureRoleClaims({ auth, log: () => {} });
  assert.deepEqual(set, [['a', { role: 'authenticated' }], ['d', { tier: 2, role: 'authenticated' }]]);
  set.length = 0;
  await ensureRoleClaims({ auth, only: new Set(['d']), log: () => {} });
  assert.deepEqual(set.map(([uid]) => uid), ['d']);
});

test('backups: encrypted, authenticated, readable only with the passphrase', async () => {
  const { pack, unpack } = await import('../scripts/backup-supabase.mjs');
  const backup = { createdAt: 'now', tables: { users: [{ uid: 'u', email: 'private@example.com' }] }, files: [] };
  const blob = pack(backup, 'a passphrase of twenty+ characters');
  assert.equal(blob.includes(Buffer.from('private@example.com')), false);
  assert.deepEqual(unpack(blob, 'a passphrase of twenty+ characters'), backup);
  assert.throws(() => unpack(blob, 'the wrong passphrase, also long'));
  const tampered = Buffer.from(blob);
  tampered[tampered.length - 1] ^= 1;
  assert.throws(() => unpack(tampered, 'a passphrase of twenty+ characters'));
  assert.throws(() => pack(backup, 'short'), /at least 20/);
});
