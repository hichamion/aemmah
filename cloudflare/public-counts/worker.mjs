// Read-only fallback of the public lists: copied from Supabase once a day, shown by the site only when Supabase
// fails. It reads as a visitor (publishable key), so row level security decides what is public.

export const KEY = 'public-fallback-v1';
export const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/** Only what the text lists show: no contacts, photos, documents or account ids. */
export const LISTS = {
  imams: {
    filter: 'approval_status=eq.approved&availability_state=neq.paused',
    columns: ['name', 'titles', 'current_job', 'country', 'nationality', 'riwaya', 'language_list', 'languages',
      'german_level', 'availability_state'],
  },
  mosques: {
    filter: 'approval_status=eq.approved&active_state=neq.closed',
    columns: ['mosque_name', 'looking_type', 'city', 'country', 'riwaya_required', 'housing_provided',
      'salary_and_benefits', 'details'],
  },
};

const camel = (name) => name.replace(/_(\w)/g, (_, c) => c.toUpperCase());

async function list(table, env, fetchImpl) {
  const { columns, filter } = LISTS[table];
  const url = `${env.SUPABASE_URL}/rest/v1/${table}?select=${columns.join(',')}&${filter}&order=created_at.desc`;
  const response = await fetchImpl(url, { headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY } });
  if (!response.ok) throw new Error(`Supabase ${table}: HTTP ${response.status}`);
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error(`Supabase ${table}: not a list`);
  return rows.map((row) => Object.fromEntries(columns.map((column) => [camel(column), row[column]])));
}

/** Replaces the copy. Any failure throws before the write, so the last good copy stays. */
export async function refresh(env, fetchImpl = fetch, now = Date.now()) {
  const [imams, mosques] = await Promise.all([list('imams', env, fetchImpl), list('mosques', env, fetchImpl)]);
  const copy = { generatedAt: now, imams, mosques };
  await env.PUBLIC_COUNTS.put(KEY, JSON.stringify(copy), { expirationTtl: MAX_AGE_MS / 1000 });
  return copy;
}

export async function serve(request, env, now = Date.now()) {
  const headers = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
  if (request.method !== 'GET' || new URL(request.url).pathname !== '/v1/fallback') {
    return new Response('Not found', { status: 404, headers });
  }
  try {
    const copy = await env.PUBLIC_COUNTS.get(KEY, 'json');
    if (copy && now - copy.generatedAt <= MAX_AGE_MS) return Response.json(copy, { headers });
  } catch (error) {
    console.error('[fallback] KV read failed:', error);
  }
  return new Response('No recent copy', { status: 503, headers });
}

export default {
  fetch(request, env) {
    return serve(request, env);
  },
  async scheduled(_controller, env) {
    await refresh(env);
  },
};
