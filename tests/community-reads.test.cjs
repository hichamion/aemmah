const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

let code;
test.before(async () => {
  const { rolldown } = await import('rolldown');
  const bundle = await rolldown({
    input: path.join(__dirname, '../src/lib/community.ts'),
    external: ['react', 'firebase/firestore', '../firebase', './image', '../types/community', '../i18n'],
  });
  code = (await bundle.generate({ format: 'cjs' })).output[0].code;
  await bundle.close();
});

function harness() {
  const effects = [];
  const subscriptions = [];
  const modules = {
    react: {
      useState: (value) => [value, () => {}],
      useEffect: (effect) => effects.push(effect),
      useMemo: (fn) => fn(),
    },
    'firebase/firestore': {
      collection: (_db, ...parts) => ({ path: parts.join('/'), constraints: [] }),
      query: (source, ...constraints) => ({ ...source, constraints }),
      where: (field, op, value) => ({ field, op, value }),
      orderBy: (field, direction) => ({ field, direction }),
      limit: (value) => ({ limit: value }),
      onSnapshot: (source) => { subscriptions.push(source); return () => {}; },
    },
    '../firebase': { db: {} },
    './image': {},
    '../types/community': {},
    '../i18n': {},
  };
  const exports = {};
  vm.runInNewContext(code, { exports, require: (name) => {
    if (!(name in modules)) throw new Error(`Unexpected dependency: ${name}`);
    return modules[name];
  }, console });
  return { api: exports, subscriptions, runEffects: () => effects.forEach((effect) => effect()) };
}

test('notification history is loaded only when opened and unread notifications stay separate', () => {
  const h = harness();
  h.api.useNotifications('user', true, 'unread');
  h.api.useNotifications('user', false, 'history');
  h.runEffects();
  assert.equal(h.subscriptions.length, 1);
  assert.deepEqual({ ...h.subscriptions[0].constraints[0] }, { field: 'read', op: '==', value: false });

  const opened = harness();
  opened.api.useNotifications('user', true, 'history', 30);
  opened.runEffects();
  assert.equal(opened.subscriptions[0].constraints[0].field, 'createdAt');
  assert.equal(opened.subscriptions[0].constraints[1].limit, 30);
});

test('own published posts are not fetched again with drafts', () => {
  const h = harness();
  h.api.useCommunityPosts('user', true);
  h.runEffects();
  assert.equal(h.subscriptions.length, 2);
  assert.equal(h.subscriptions[1].constraints.some((c) => c.field === 'status' && c.value === 'draft'), true);
});
