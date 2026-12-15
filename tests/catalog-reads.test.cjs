const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

let compiled;
let compiledWithCache;
let compiledWithCacheDisabled;
test.before(async () => {
  const { rolldown } = await import('rolldown');
  async function compile(url) {
    const bundle = await rolldown({
      input: path.join(__dirname, '../src/lib/db.ts'),
      external: ['react', 'firebase/firestore', '../firebase', './image', '../config', '../types', '../i18n'],
      transform: { define: { 'import.meta.env.VITE_PUBLIC_COUNTS_URL': url ? JSON.stringify(url) : 'undefined' } },
    });
    const { output } = await bundle.generate({ format: 'cjs' });
    await bundle.close();
    return output[0].code;
  }
  compiled = await compile();
  compiledWithCache = await compile('https://counts.example/v1/counts');
  compiledWithCacheDisabled = await compile('off');
});

function harness(countValues = [49, 1, 4, 2], cacheResponse, code) {
  const effects = [];
  const states = [];
  const subscriptions = [];
  const callbacks = [];
  const counts = [];
  let stateIndex = 0;
  const react = {
    useState(initial) {
      const index = stateIndex++;
      if (index >= states.length) states.push(initial);
      return [states[index], (value) => { states[index] = value; }];
    },
    useEffect(effect) { effects.push(effect); },
    useMemo(factory) { return factory(); },
  };
  const firestore = {
    collection: (_db, name) => ({ type: 'query', name, filters: [] }),
    doc: (_db, name, id) => ({ type: 'document', name, id }),
    where: (field, op, value) => ({ field, op, value }),
    query: (source, ...filters) => ({ ...source, filters: [...source.filters, ...filters] }),
    onSnapshot(source, options, onData) {
      subscriptions.push(source);
      callbacks.push(onData);
      return () => {};
    },
    getCountFromServer(source) {
      const value = countValues[counts.length];
      counts.push(source);
      return value instanceof Error
        ? Promise.reject(value)
        : Promise.resolve({ data: () => ({ count: value }) });
    },
  };
  const exports = {};
  const modules = {
    react,
    'firebase/firestore': firestore,
    '../firebase': { db: {}, auth: { currentUser: null } },
    './image': {},
    '../config': {},
    '../types': { ADMIN_INBOX: 'admin' },
    '../i18n': {},
  };
  const context = {
    exports,
    AbortController,
    setTimeout,
    clearTimeout,
    fetch: async () => cacheResponse,
    URL,
    document: { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} },
    window: { addEventListener() {}, removeEventListener() {} },
    require(name) {
      if (!(name in modules)) throw new Error(`Unexpected dependency: ${name}`);
      return modules[name];
    },
    console: { error() {}, warn() {} },
  };
  vm.runInNewContext(code || (cacheResponse ? compiledWithCache : compiled), context);
  return {
    api: exports,
    states,
    counts,
    subscriptions,
    callbacks,
    render(fn) { stateIndex = 0; return fn(); },
    runEffects() { return effects.splice(0).map((effect) => effect()); },
  };
}

test('anonymous home subscribes to neither catalog', () => {
  const h = harness();
  h.api.usePlatformData(null, 'visitor', false, false);
  h.runEffects();
  assert.equal(h.subscriptions.length, 0);
});

test('opening one catalog subscribes only to that catalog', () => {
  for (const [imams, mosques, expected] of [[true, false, 'imams'], [false, true, 'mosques']]) {
    const h = harness();
    h.api.usePlatformData(null, 'visitor', imams, mosques);
    h.runEffects();
    assert.deepEqual(h.subscriptions.map((source) => source.name), [expected]);
    assert.equal(h.subscriptions[0].filters[0].field, 'approvalStatus');
    assert.equal(h.subscriptions[0].filters[0].value, 'approved');
  }
});

test('signed-in imams still subscribe to their profile and both catalogs', () => {
  const h = harness();
  h.api.usePlatformData('user-id', 'imam', true, true);
  h.runEffects();
  assert.equal(h.subscriptions.filter((source) => source.name === 'imams').length, 2);
  assert.equal(h.subscriptions.filter((source) => source.name === 'mosques').length, 1);
  assert.equal(h.subscriptions.some((source) => source.name === 'messages'), true);
});

test('home counts exclude paused and closed records without loading catalogs', async () => {
  const h = harness();
  h.api.usePublicCatalogCounts(true);
  h.runEffects();
  await new Promise(setImmediate);
  assert.equal(h.counts.length, 4);
  assert.deepEqual(h.counts.map((source) => source.name), ['imams', 'imams', 'mosques', 'mosques']);
  assert.equal(h.counts[1].filters[1].value, 'paused');
  assert.equal(h.counts[3].filters[1].value, 'closed');
  assert.equal(h.states[0].imams, 48);
  assert.equal(h.states[0].mosques, 2);
  assert.equal(h.states[0].approvedImams, 49);
  assert.equal(h.states[0].approvedMosques, 4);
});

test('count failures are surfaced instead of returning zero counts', async () => {
  const failure = Object.assign(new Error('quota exceeded'), { code: 'resource-exhausted' });
  const h = harness([failure, 0, 0, 0]);
  h.api.usePublicCatalogCounts(true);
  h.runEffects();
  await new Promise(setImmediate);
  assert.equal(h.states[0], null);
  assert.equal(h.states[1], 'resource-exhausted');
});

test('configured public counts avoid all homepage Firestore count queries', async () => {
  const expected = { imams: 48, mosques: 2, approvedImams: 49, approvedMosques: 4 };
  const h = harness(undefined, { ok: true, json: async () => ({ counts: expected }) });
  h.api.usePublicCatalogCounts(true);
  h.runEffects();
  await new Promise(setImmediate);
  assert.equal(h.counts.length, 0);
  assert.deepEqual({ ...h.states[0] }, expected);
});

test('unavailable or malformed cached counts report errors without querying Firestore', async () => {
  for (const response of [
    { ok: false, status: 503 },
    { ok: true, json: async () => ({ counts: { imams: -1, mosques: 2, approvedImams: 49, approvedMosques: 4 } }) },
  ]) {
    const h = harness(undefined, response);
    h.api.usePublicCatalogCounts(true);
    h.runEffects();
    await new Promise(setImmediate);
    assert.equal(h.counts.length, 0);
    assert.equal(h.states[0], null);
    assert.ok(h.states[1]);
  }
});

test('setting the cache URL to off restores direct Firestore counts', async () => {
  const h = harness(undefined, undefined, compiledWithCacheDisabled);
  h.api.usePublicCatalogCounts(true);
  h.runEffects();
  await new Promise(setImmediate);
  assert.equal(h.counts.length, 4);
  assert.equal(h.states[0].imams, 48);
});

test('cached catalogs avoid public listeners and merge the live unpublished owner profile', async () => {
  const snapshot = { generatedAt: Date.now(), imams: [{ id: 'public', name: 'Public' }, { id: 'user-id', name: 'Old' }], mosques: [] };
  const h = harness(undefined, { ok: true, json: async () => snapshot });
  const render = () => h.render(() => h.api.usePlatformData('user-id', 'imam', true, true));
  render();
  const cleanups = h.runEffects();
  const source = h.subscriptions.findIndex((s) => s.name === 'imams');
  assert.equal(h.subscriptions.filter((s) => s.name === 'imams').length, 1);
  assert.equal(h.subscriptions[source].type, 'document');
  assert.equal(h.subscriptions.filter((s) => s.name === 'mosques').length, 0);
  h.callbacks[source]({ metadata: { fromCache: false }, exists: () => true, id: 'user-id', data: () => ({ name: 'Owner', approvalStatus: 'pending' }) });
  await new Promise(setImmediate);
  assert.deepEqual(Array.from(render().imams, (i) => i.name).sort(), ['Owner', 'Public']);
  cleanups.forEach((cleanup) => cleanup?.());
});

test('admins retain live full catalog listeners when the public cache is enabled', () => {
  const h = harness(undefined, { ok: true, json: async () => ({}) });
  h.api.usePlatformData('admin-id', 'admin', true, true);
  h.runEffects();
  assert.equal(h.subscriptions.find((s) => s.name === 'imams').filters.length, 0);
  assert.equal(h.subscriptions.find((s) => s.name === 'mosques').filters.length, 0);
});

test('a failed public cache reports an error without querying Firestore', async () => {
  const h = harness(undefined, { ok: false, status: 503 });
  const render = () => h.render(() => h.api.usePlatformData(null, 'visitor', true, true));
  render();
  const cleanup = h.runEffects();
  assert.equal(h.subscriptions.length, 0);
  await new Promise(setImmediate);
  render();
  assert.equal(h.subscriptions.length, 0);
  assert.equal(render().error.code, 'Public cache unavailable');
  cleanup.forEach((fn) => fn?.());
});

test('signed-in home loads only the owner profile and existing messages query', () => {
  const h = harness(undefined, { ok: true, json: async () => ({}) });
  h.api.usePlatformData('user-id', 'imam', false, false, false, false);
  h.runEffects();
  assert.deepEqual(h.subscriptions.map((s) => s.name), ['imams', 'messages']);
  assert.equal(h.subscriptions[0].type, 'document');
  assert.equal(h.subscriptions[1].filters.length, 1);
  assert.equal(h.subscriptions[1].filters[0].field, 'participants');
});

test('opening a private page loads applications', () => {
  const h = harness(undefined, { ok: true, json: async () => ({}) });
  h.api.usePlatformData('user-id', 'imam', false, false, true, false);
  h.runEffects();
  assert.equal(h.subscriptions.some((s) => s.name === 'applications'), true);
  const messages = h.subscriptions.find((s) => s.name === 'messages');
  assert.equal(messages.filters.some((f) => f.field === 'isRead'), false);
});
