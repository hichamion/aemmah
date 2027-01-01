/**
 * Small clients for the scheduled jobs (no dependencies):
 *  - supabaseAdmin(): the tables (PostgREST) and the files (Storage) with the project's secret key, which bypasses
 *    row level security. SUPABASE_URL, SUPABASE_SECRET_KEY.
 *  - firebaseAuthAdmin(): Firebase Authentication accounts (Identity Toolkit REST) with an OAuth access token
 *    (the hourly workflow gets one from the FIREBASE_TOKEN secret). ACCESS_TOKEN, PROJECT_ID.
 * Keys and tokens are never printed; errors show the request path and the response status only.
 */

const env = process.env;

async function request(base, headers, method, path, { body, extraHeaders = {}, okStatuses = [] } = {}) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`${base}${path}`, {
      method,
      headers: { ...headers, ...(body !== undefined && !(body instanceof Uint8Array) ? { 'Content-Type': 'application/json' } : {}), ...extraHeaders },
      body: body === undefined ? undefined : body instanceof Uint8Array ? body : JSON.stringify(body),
    });
    if (res.ok || okStatuses.includes(res.status)) return res;
    if ((res.status === 429 || res.status >= 500) && attempt < 4) {
      await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
      continue;
    }
    const text = await res.text();
    throw new Error(`${method} ${path.split('?')[0]} → ${res.status} ${text.slice(0, 300)}`);
  }
}

const json = async (res) => {
  const text = await res.text();
  return text ? JSON.parse(text) : null;
};

/** PostgREST filter value for `in.(…)`: quoted, so ids with commas or dots stay one value. */
export const inList = (values) => `in.(${values.map((v) => `"${String(v).replace(/["\\]/g, (c) => `\\${c}`)}"`).join(',')})`;

export function supabaseAdmin({ url = env.SUPABASE_URL, key = env.SUPABASE_SECRET_KEY } = {}) {
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY are required.');
  const base = url.replace(/\/$/, '');
  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  const call = (method, path, opts) => request(base, headers, method, path, opts);
  const db = {
    /** Rows of a table; `query` is a PostgREST query string, e.g. "select=id&created_at=gte.2026-01-01". */
    async select(table, query = 'select=*') {
      const rows = [];
      for (let from = 0; ; from += 1000) {
        const page = await json(await call('GET', `/rest/v1/${table}?${query}`, { extraHeaders: { Range: `${from}-${from + 999}`, 'Range-Unit': 'items' } }));
        rows.push(...page);
        if (page.length < 1000) return rows;
      }
    },
    async one(table, query) {
      return (await json(await call('GET', `/rest/v1/${table}?${query}&limit=1`)))[0] ?? null;
    },
    async insert(table, rows) {
      return json(await call('POST', `/rest/v1/${table}`, { body: rows, extraHeaders: { Prefer: 'return=representation' } }));
    },
    async upsert(table, rows) {
      return json(await call('POST', `/rest/v1/${table}`, { body: rows, extraHeaders: { Prefer: 'resolution=merge-duplicates,return=representation' } }));
    },
    async update(table, query, patch) {
      return json(await call('PATCH', `/rest/v1/${table}?${query}`, { body: patch, extraHeaders: { Prefer: 'return=representation' } }));
    },
    async remove(table, query) {
      return json(await call('DELETE', `/rest/v1/${table}?${query}`, { extraHeaders: { Prefer: 'return=representation' } }));
    },
    async rpc(fn, args = {}) {
      return json(await call('POST', `/rest/v1/rpc/${fn}`, { body: args }));
    },
    /** Job position: job_state.data of `id` ({} when the job never ran). */
    async state(id) {
      return (await db.one('job_state', `select=data&id=eq.${encodeURIComponent(id)}`))?.data ?? null;
    },
    async saveState(id, data) {
      await db.upsert('job_state', [{ id, data, updated_at: new Date().toISOString() }]);
    },
    storage: {
      /** Every object of a bucket: [{ name, created_at, size }]. */
      async list(bucket, prefix = '') {
        const out = [];
        for (let offset = 0; ; offset += 1000) {
          const page = await json(await call('POST', `/storage/v1/object/list/${bucket}`, {
            body: { prefix, limit: 1000, offset, sortBy: { column: 'name', order: 'asc' } },
          }));
          for (const item of page) {
            const name = prefix ? `${prefix}/${item.name}` : item.name;
            if (item.id === null) out.push(...(await db.storage.list(bucket, name)));
            else out.push({ name, created_at: item.created_at, size: item.metadata?.size ?? null });
          }
          if (page.length < 1000) return out;
        }
      },
      async remove(bucket, paths) {
        for (let i = 0; i < paths.length; i += 100) {
          await call('DELETE', `/storage/v1/object/${bucket}`, { body: { prefixes: paths.slice(i, i + 100) } });
        }
      },
      async download(bucket, path) {
        const res = await call('GET', `/storage/v1/object/authenticated/${bucket}/${path.split('/').map(encodeURIComponent).join('/')}`);
        return new Uint8Array(await res.arrayBuffer());
      },
      async upload(bucket, path, bytes, contentType) {
        await call('POST', `/storage/v1/object/${bucket}/${path.split('/').map(encodeURIComponent).join('/')}`, {
          body: bytes, extraHeaders: { 'Content-Type': contentType, 'x-upsert': 'true' },
        });
      },
    },
  };
  return db;
}

export function firebaseAuthAdmin({ token = env.ACCESS_TOKEN, project = env.PROJECT_ID || 'applied-sunspot-701dl', base = env.AUTH_BASE } = {}) {
  if (!token) throw new Error('ACCESS_TOKEN is required.');
  const root = (base || 'https://identitytoolkit.googleapis.com').replace(/\/$/, '');
  const headers = { Authorization: `Bearer ${token}`, 'x-goog-user-project': project };
  const call = (method, path, body) => request(root, headers, method, `/v1/projects/${project}${path}`, { body });
  return {
    /** Every account (uid, email, customAttributes…), 500 per page. */
    async listUsers() {
      const users = [];
      let next = '';
      do {
        const page = await json(await call('GET', `/accounts:batchGet?maxResults=500${next ? `&nextPageToken=${encodeURIComponent(next)}` : ''}`));
        users.push(...(page?.users || []));
        next = page?.nextPageToken || '';
      } while (next);
      return users;
    },
    async getUser(uid) {
      return (await json(await call('POST', '/accounts:lookup', { localId: [uid] })))?.users?.[0] ?? null;
    },
    /** Replaces the custom claims of an account (pass all of them: the call does not merge). */
    async setClaims(uid, claims) {
      await call('POST', '/accounts:update', { localId: uid, customAttributes: JSON.stringify(claims) });
    },
    async deleteUser(uid) {
      try {
        await call('POST', '/accounts:delete', { localId: uid });
      } catch (err) {
        if (!/USER_NOT_FOUND/.test(String(err))) throw err;
      }
    },
  };
}

/**
 * The claims Supabase needs, added to the account's own (which are kept as they are). null = nothing to do.
 * An account whose own claims already use "role" for something else is not changed (error): Supabase reads that
 * claim as the database role, so it must be decided by a person.
 */
export function withSupabaseRole(customAttributes) {
  let claims = {};
  try {
    claims = customAttributes ? JSON.parse(customAttributes) : {};
  } catch {
    throw new Error('custom claims are not valid JSON');
  }
  if (!claims || typeof claims !== 'object' || Array.isArray(claims)) throw new Error('custom claims are not an object');
  if (claims.role === 'authenticated') return null;
  if ('role' in claims) throw new Error(`custom claim "role" is already used (${JSON.stringify(claims.role)}); not changed`);
  return { ...claims, role: 'authenticated' };
}

export async function appendSummary(text) {
  if (!env.GITHUB_STEP_SUMMARY) return;
  const { appendFileSync } = await import('node:fs');
  appendFileSync(env.GITHUB_STEP_SUMMARY, `${text}\n`);
}
