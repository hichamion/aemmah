/**
 * Errors of Supabase (PostgREST, Storage, network) under the codes the site already shows messages for
 * (describeError in lib/db): 'permission-denied', 'unavailable', 'resource-exhausted', 'not-found', 'invalid-argument',
 * and 'maintenance'.
 */
export class DataError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export function toDataError(err: unknown): DataError {
  if (err instanceof DataError) return err;
  const e = (err ?? {}) as { code?: string; status?: number; statusCode?: string | number; message?: string; name?: string };
  const message = e.message || String(err);
  const status = Number(e.status ?? e.statusCode ?? 0);
  const code = String(e.code ?? '');
  if (code === '42501' || code === 'PGRST301' || code === 'PGRST302' || status === 401 || status === 403 || /row-level security|permission denied/i.test(message)) {
    return new DataError('permission-denied', message);
  }
  // The API is in maintenance (read-only, see supabase/migrations/…_operations.sql): reading works, saving not.
  if (code === '25006') return new DataError('maintenance', message);
  if (status === 429 || code === '53300' || code === '57014') return new DataError('resource-exhausted', message);
  if (code === 'PGRST116' || status === 404) return new DataError('not-found', message);
  if (code.startsWith('22') || code.startsWith('23')) return new DataError('invalid-argument', message);
  if (e.name === 'TypeError' || e.name === 'AbortError' || /fetch|network|Failed to fetch|Load failed/i.test(message) || status >= 500) {
    return new DataError('unavailable', message);
  }
  return new DataError(code || 'unknown', message);
}

type Result = { data: unknown; error: unknown };
type DataOf<Q> = Awaited<Q> extends { data: infer D } ? D : never;

async function settle<Q extends PromiseLike<Result>>(query: Q): Promise<DataOf<Q>> {
  let result: Result;
  try {
    result = await query;
  } catch (err) {
    throw toDataError(err);
  }
  if (result.error) throw toDataError(result.error);
  return result.data as DataOf<Q>;
}

/** Resolves a Supabase query (a list, a single row, a file…), throwing its error as a DataError. */
export async function must<Q extends PromiseLike<Result>>(query: Q): Promise<NonNullable<DataOf<Q>>> {
  return (await settle(query)) as NonNullable<DataOf<Q>>;
}

/** Resolves a Supabase query for at most one row (.maybeSingle()): null if there is none. */
export const maybe = <Q extends PromiseLike<Result>>(query: Q): Promise<NonNullable<DataOf<Q>> | null> =>
  settle(query) as Promise<NonNullable<DataOf<Q>> | null>;
