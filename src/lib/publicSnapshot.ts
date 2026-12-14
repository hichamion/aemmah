import { useEffect, useState } from 'react';
import type { ImamProfile, MosqueJob } from '../types';
import type { Announcement } from './announcements';
import type { Testimonial } from './testimonials';

type Catalog = { generatedAt: number; imams: ImamProfile[]; mosques: MosqueJob[] };
type Home = { generatedAt: number; testimonials: Testimonial[]; announcements: Announcement[]; showDefaults: boolean };
type Kind = 'catalog' | 'home';
type Snapshots = { catalog: Catalog; home: Home };
type State<K extends Kind> = { snapshot: Snapshots[K] | null; error: string | null };
type Store<K extends Kind> = {
  state: State<K>;
  listeners: Set<(state: State<K>) => void>;
  pending: boolean;
  timer: ReturnType<typeof setTimeout> | null;
};

const stores: { [K in Kind]: Store<K> } = {
  catalog: { state: { snapshot: null, error: null }, listeners: new Set(), pending: false, timer: null },
  home: { state: { snapshot: null, error: null }, listeners: new Set(), pending: false, timer: null },
};
const MAX_AGE = 59 * 60 * 1000;
const REFRESH_AGE = 30 * 60 * 1000;
const RETRY_DELAY = 60 * 1000;
const url = import.meta.env.VITE_PUBLIC_COUNTS_URL;
export const publicSnapshotEnabled = !!url && url !== 'off';

function valid<K extends Kind>(kind: K, value: unknown): value is Snapshots[K] {
  if (!value || typeof value !== 'object' || !('generatedAt' in value) || typeof value.generatedAt !== 'number') return false;
  const age = Date.now() - value.generatedAt;
  if (!Number.isFinite(age) || age < -60_000 || age >= MAX_AGE) return false;
  return kind === 'catalog'
    ? 'imams' in value && Array.isArray(value.imams) && 'mosques' in value && Array.isArray(value.mosques)
    : 'testimonials' in value && Array.isArray(value.testimonials) && 'announcements' in value
      && Array.isArray(value.announcements) && 'showDefaults' in value && typeof value.showDefaults === 'boolean';
}

function emit<K extends Kind>(store: Store<K>, state: State<K>) {
  store.state = state;
  store.listeners.forEach((listener) => listener(state));
}

function schedule<K extends Kind>(kind: K, delay: number) {
  const store = stores[kind];
  if (store.timer) clearTimeout(store.timer);
  if (store.listeners.size) store.timer = setTimeout(() => refresh(kind), delay);
}

function refresh<K extends Kind>(kind: K) {
  const store = stores[kind];
  const current = store.state.snapshot;
  if (current && !valid(kind, current)) emit(store, { snapshot: null, error: 'Public cache expired' });
  if (store.pending) return;
  if (store.state.snapshot && Date.now() - store.state.snapshot.generatedAt < REFRESH_AGE) {
    schedule(kind, Math.max(1000, REFRESH_AGE - (Date.now() - store.state.snapshot.generatedAt)));
    return;
  }
  store.pending = true;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  void fetch(new URL(`./${kind}`, url).toString(), { cache: 'no-store', signal: controller.signal })
    .then(async (response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const snapshot: unknown = await response.json();
      if (!valid(kind, snapshot)) throw new Error('Invalid or expired snapshot');
      if (!store.state.snapshot || snapshot.generatedAt >= store.state.snapshot.generatedAt) {
        emit(store, { snapshot, error: null });
      }
    })
    .catch((error: unknown) => {
      console.warn(`[public-${kind}] Cache unavailable:`, error);
      if (!store.state.snapshot) emit(store, { snapshot: null, error: 'Public cache unavailable' });
    })
    .finally(() => {
      clearTimeout(timeout);
      store.pending = false;
      const snapshot = store.state.snapshot;
      if (snapshot && !valid(kind, snapshot)) emit(store, { snapshot: null, error: 'Public cache expired' });
      const remaining = store.state.snapshot ? MAX_AGE - (Date.now() - store.state.snapshot.generatedAt) : RETRY_DELAY;
      schedule(kind, Math.max(1000, Math.min(RETRY_DELAY, remaining)));
    });
}

export function usePublicSnapshot<K extends Kind>(kind: K, enabled: boolean): State<K> {
  const store = stores[kind];
  const [state, setState] = useState<State<K>>(store.state);
  useEffect(() => {
    if (!enabled || !publicSnapshotEnabled) return;
    store.listeners.add(setState);
    setState(store.state);
    refresh(kind);
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh(kind);
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      store.listeners.delete(setState);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
      if (!store.listeners.size && store.timer) clearTimeout(store.timer);
    };
  }, [enabled, kind, store]);
  if (!enabled || !publicSnapshotEnabled) return { snapshot: null, error: null };
  return state.snapshot && !valid(kind, state.snapshot) ? { snapshot: null, error: 'Public cache expired' } : state;
}
