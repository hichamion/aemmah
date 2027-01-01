import { useEffect, useState } from 'react';
import { Eye, Headphones } from 'lucide-react';
import React from 'react';
import { supabase } from '../supabase';
import { maybe, must } from './errors';
import { subscribeLive } from './live';

/**
 * Anonymous counters per profile: how often an imam / mosque card was opened and how often the recitation
 * was played. public.profile_stats "{imam|mosque}_{id}" = { views, plays }. Anyone may add exactly +1 (bump_profile_stat),
 * only admins can read. Counted once per browser session and never for the owner or an admin.
 */
export type ProfileKind = 'imam' | 'mosque';
export interface ProfileStat {
  views: number;
  plays: number;
}

const SEEN_KEY = 'aemmah-counted';

function once(key: string): boolean {
  try {
    const seen = new Set<string>(JSON.parse(sessionStorage.getItem(SEEN_KEY) || '[]'));
    if (seen.has(key)) return false;
    seen.add(key);
    sessionStorage.setItem(SEEN_KEY, JSON.stringify([...seen].slice(-300)));
  } catch {
    // storage blocked: count anyway (still at most once per mount)
  }
  return true;
}

const bump = (id: string, field: 'views' | 'plays') =>
  must(supabase.rpc('bump_profile_stat', { p_id: id, p_field: field })).catch((e) => console.warn('[profileStats]', e));

export function countProfileView(kind: ProfileKind, id: string) {
  if (typeof navigator !== 'undefined' && navigator.webdriver) return;
  if (!once(`v:${kind}:${id}`)) return;
  void bump(`${kind}_${id}`, 'views');
}

export function countRecitationPlay(imamId: string) {
  if (typeof navigator !== 'undefined' && navigator.webdriver) return;
  if (!once(`p:imam:${imamId}`)) return;
  void bump(`imam_${imamId}`, 'plays');
}

const toStat = (r: { views?: number; plays?: number } | null): ProfileStat => ({ views: Number(r?.views) || 0, plays: Number(r?.plays) || 0 });

/** Admin only: every counter, keyed "imam_<id>" / "mosque_<id>". */
export function useProfileStats(enabled: boolean): Map<string, ProfileStat> {
  const [stats, setStats] = useState<Map<string, ProfileStat>>(new Map());
  useEffect(() => {
    if (!enabled) return;
    return subscribeLive(
      [{ table: 'profile_stats' }],
      async () => new Map((await must(supabase.from('profile_stats').select('*'))).map((r) => [r.id as string, toStat(r)])),
      setStats,
      (err) => console.warn('[profileStats]', err)
    );
  }, [enabled]);
  return stats;
}

/** Counter of one profile (admin only). */
export function useProfileStat(kind: ProfileKind, id: string | undefined, enabled: boolean): ProfileStat | null {
  const [stat, setStat] = useState<ProfileStat | null>(null);
  useEffect(() => {
    if (!enabled || !id) return;
    const key = `${kind}_${id}`;
    return subscribeLive(
      [{ table: 'profile_stats', filter: `id=eq.${key}` }],
      async () => toStat(await maybe(supabase.from('profile_stats').select('views, plays').eq('id', key).maybeSingle())),
      setStat,
      () => setStat(null)
    );
  }, [kind, id, enabled]);
  return stat;
}

/** Small admin strip in the profile windows: «👁 12 زيارة · 🎧 5 استماع». */
export const AdminStatStrip: React.FC<{ kind: ProfileKind; id: string; showPlays?: boolean }> = ({ kind, id, showPlays }) => {
  const stat = useProfileStat(kind, id, true);
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600" title="للإدارة فقط: مرات فتح الملف ومرات الاستماع إلى التلاوة">
      <span className="inline-flex items-center gap-1 bg-slate-100 rounded-full px-2.5 py-1">
        <Eye className="w-3.5 h-3.5" /> <span className="tabular-nums">{stat?.views ?? 0}</span> زيارة
      </span>
      {showPlays && (
        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 rounded-full px-2.5 py-1">
          <Headphones className="w-3.5 h-3.5" /> <span className="tabular-nums">{stat?.plays ?? 0}</span> استماع
        </span>
      )}
    </span>
  );
};
