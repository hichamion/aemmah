// Stand-in for src/supabase.ts in tests: no client, the same photo addresses.
export function photoUrl(path: string | null | undefined): string {
  return path ? `https://example.supabase.co/storage/v1/object/public/photos/${path.split('/').map(encodeURIComponent).join('/')}` : '';
}
