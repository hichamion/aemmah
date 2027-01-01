import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from '../supabase';
import { toDataError } from './errors';

/**
 * A live list: loads the data, then loads it again whenever a watched table changes (Supabase Realtime
 * postgres_changes, which only delivers the rows this user may read), when the tab becomes visible again, and
 * every few minutes in case a change was missed. Reloads are grouped, so a burst of changes costs one query.
 * Plays the part of Firestore's onSnapshot for the site.
 */
export interface Watch {
  table: string;
  /** Realtime filter, e.g. "owner_uid=eq.abc" (eq / neq / lt / gt / in only). */
  filter?: string;
}

const RELOAD_DELAY_MS = 250;
const POLL_MS = 5 * 60 * 1000;
const MIN_RELOAD_MS = 30 * 1000;
let channelSeq = 0;

export function subscribeLive<T>(
  watch: Watch[],
  load: () => Promise<T>,
  onData: (data: T) => void,
  onError: (err: Error) => void,
  /** false: no Realtime, only the reloads on return to the tab (public lists for visitors). */
  realtime = true
): () => void {
  let closed = false;
  let loadedAt = 0;
  let running = false;
  let again = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const run = async () => {
    if (closed) return;
    if (running) {
      again = true;
      return;
    }
    running = true;
    loadedAt = Date.now();
    try {
      const data = await load();
      if (!closed) onData(data);
    } catch (err) {
      if (!closed) onError(toDataError(err));
    } finally {
      running = false;
      if (again && !closed) {
        again = false;
        void run();
      }
    }
  };
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(run, RELOAD_DELAY_MS);
  };

  void run();

  let channel: RealtimeChannel | null = null;
  if (realtime && watch.length) {
    void (async () => {
      // Join with the signed-in user's token: a channel joined before Realtime has it would listen as a visitor
      // and receive nothing of the user's own rows.
      await supabase.realtime.setAuth().catch(() => {});
      if (closed) return;
      channel = supabase.channel(`live-${++channelSeq}`);
      for (const w of watch) {
        channel.on('postgres_changes', { event: '*', schema: 'public', table: w.table, ...(w.filter ? { filter: w.filter } : {}) }, schedule);
      }
      // Once (re)subscribed, load again: a change made before the subscription was ready is not missed.
      channel.subscribe((status) => {
        if (status === 'SUBSCRIBED') schedule();
      });
    })();
  }
  const onVisible = () => {
    if (document.visibilityState === 'visible' && Date.now() - loadedAt > MIN_RELOAD_MS) schedule();
  };
  document.addEventListener('visibilitychange', onVisible);
  const poll = setInterval(() => document.visibilityState === 'visible' && schedule(), POLL_MS);

  return () => {
    closed = true;
    clearTimeout(timer);
    clearInterval(poll);
    document.removeEventListener('visibilitychange', onVisible);
    if (channel) void supabase.removeChannel(channel);
  };
}
