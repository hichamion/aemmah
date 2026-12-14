const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

let code;
test.before(async () => {
  const { rolldown } = await import('rolldown');
  const bundle = await rolldown({
    input: path.join(__dirname, '../src/lib/publicSnapshot.ts'),
    external: ['react'],
    transform: { define: { 'import.meta.env.VITE_PUBLIC_COUNTS_URL': JSON.stringify('https://cache.example/v1/counts') } },
  });
  code = (await bundle.generate({ format: 'cjs' })).output[0].code;
  await bundle.close();
});

function harness(responses) {
  let now = 1_000_000;
  let nextTimer = 0;
  const timers = new Map();
  const listeners = {};
  const states = [];
  const effects = [];
  const requests = [];
  class Clock extends Date { static now() { return now; } }
  const react = {
    useState(initial) { const i = states.length; states.push(initial); return [initial, (value) => { states[i] = value; }]; },
    useEffect(effect) { effects.push(effect); },
  };
  const exports = {};
  vm.runInNewContext(code, {
    exports, URL, AbortController, Date: Clock,
    require(name) { if (name === 'react') return react; throw new Error(name); },
    document: { visibilityState: 'visible', addEventListener(name, fn) { listeners[name] = fn; }, removeEventListener() {} },
    window: { addEventListener(name, fn) { listeners[name] = fn; }, removeEventListener() {} },
    setTimeout(fn, delay) { const id = ++nextTimer; timers.set(id, { fn, at: now + delay }); return id; },
    clearTimeout(id) { timers.delete(id); },
    fetch: async (url) => { requests.push(url); return responses.shift()(); },
    console: { warn() {} },
  });
  return {
    api: exports, states, requests, listeners,
    runEffects() { return effects.map((effect) => effect()); },
    advance(ms) { now += ms; },
  };
}
const settle = () => new Promise(setImmediate);
const response = (generatedAt, imams = []) => () => ({
  ok: true, json: async () => ({ generatedAt, imams, mosques: [] }),
});

test('focus rechecks and removes an expired snapshot even if refresh fails', async () => {
  const h = harness([response(1_000_000, [{ id: 'public' }]), () => ({ ok: false, status: 503 })]);
  h.api.usePublicSnapshot('catalog', true);
  const cleanup = h.runEffects();
  await settle();
  assert.equal(h.requests[0], 'https://cache.example/v1/catalog');
  assert.equal(h.states[0].snapshot.imams[0].id, 'public');
  h.advance(59 * 60 * 1000);
  h.listeners.focus();
  await settle();
  assert.equal(h.states[0].snapshot, null);
  assert.equal(h.states[0].error, 'Public cache unavailable');
  cleanup.forEach((fn) => fn?.());
});

test('new snapshots replace removed records when a tab becomes visible', async () => {
  const h = harness([response(1_000_000, [{ id: 'public' }]), response(1_000_000 + 31 * 60 * 1000)]);
  h.api.usePublicSnapshot('catalog', true);
  const cleanup = h.runEffects();
  await settle();
  h.advance(31 * 60 * 1000);
  h.listeners.visibilitychange();
  await settle();
  assert.equal(h.states[0].snapshot.imams.length, 0);
  assert.equal(h.states[0].error, null);
  cleanup.forEach((fn) => fn?.());
});
