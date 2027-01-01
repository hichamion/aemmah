import { photoUrl } from '../supabase';

/**
 * Rows of the Supabase tables (snake_case columns, timestamptz) ↔ the objects the site has always used
 * (camelCase fields, ISO date strings, a photo address). Missing values (null) are left out, as fields were
 * missing from older Firestore documents.
 */
const TIMESTAMPS = new Set([
  'created_at', 'updated_at', 'privacy_accepted_at', 'deletion_requested_at', 'approved_at', 'applied_at', 'sent_at', 'read_at',
  'reported_at', 'edited_at', 'reviewed_at', 'reverted_at', 'published_at', 'saved_at', 'at',
]);
const RENAME: Record<string, string> = { photo_url: 'photoURL', sort_order: 'order' };
const RENAME_BACK: Record<string, string> = Object.fromEntries(Object.entries(RENAME).map(([k, v]) => [v, k]));

const camel = (k: string) => RENAME[k] ?? k.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());
const snake = (k: string) => RENAME_BACK[k] ?? k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

export type Row = Record<string, unknown>;

export function fromRow<T>(row: Row): T {
  const out: Row = {};
  for (const [k, v] of Object.entries(row)) {
    if (v === null || v === undefined) continue;
    if (k === 'photo_path') out.photo = photoUrl(v as string);
    else if (k === 'image_path') out.image = photoUrl(v as string);
    else out[camel(k)] = TIMESTAMPS.has(k) ? new Date(v as string).toISOString() : v;
  }
  return out as T;
}

export const fromRows = <T,>(rows: Row[] | null | undefined): T[] => (rows ?? []).map((r) => fromRow<T>(r));

/** Fields of the site → columns. `undefined` values are left out (not sent). */
export function toRow(obj: object): Row {
  const out: Row = {};
  for (const [k, v] of Object.entries(obj)) if (v !== undefined) out[snake(k)] = v;
  return out;
}
