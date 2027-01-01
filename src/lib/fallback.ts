import type { ImamProfile, MosqueJob } from '../types';

/** The daily copy of the public lists kept by the Cloudflare Worker (cloudflare/public-counts). */
const FALLBACK_URL: string = import.meta.env.VITE_FALLBACK_URL || 'https://aemmah-public-counts.aemmah-platform.workers.dev/v1/fallback';
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export type FallbackImam = Pick<ImamProfile,
  'name' | 'titles' | 'currentJob' | 'country' | 'nationality' | 'riwaya' | 'languageList' | 'languages' | 'germanLevel' | 'availabilityState'>;
export type FallbackMosque = Pick<MosqueJob,
  'mosqueName' | 'lookingType' | 'city' | 'country' | 'riwayaRequired' | 'housingProvided' | 'salaryAndBenefits' | 'details'>;
export interface Fallback {
  generatedAt: number;
  imams: FallbackImam[];
  mosques: FallbackMosque[];
}

export async function loadFallback(fetchImpl: typeof fetch = fetch, now = Date.now()): Promise<Fallback> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetchImpl(FALLBACK_URL, { cache: 'no-store', signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const copy = (await response.json()) as Fallback;
    if (!(now - copy.generatedAt <= MAX_AGE_MS) || !Array.isArray(copy.imams) || !Array.isArray(copy.mosques)) {
      throw new Error('no recent copy');
    }
    return copy;
  } finally {
    clearTimeout(timeout);
  }
}
