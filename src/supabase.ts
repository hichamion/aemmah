import { createClient } from '@supabase/supabase-js';
import { auth } from './firebase';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from './config';

/**
 * The site's database and files. Every request carries the Firebase ID token of the signed-in user (refreshed by
 * Firebase before it expires); signed out, requests are made as a visitor. Row level security decides the rest.
 */
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  accessToken: async () => (auth.currentUser ? auth.currentUser.getIdToken() : null),
});

/** Public address of an object in the public "photos" bucket. */
export function photoUrl(path: string | null | undefined): string {
  if (!path) return '';
  return `${SUPABASE_URL}/storage/v1/object/public/photos/${path.split('/').map(encodeURIComponent).join('/')}`;
}

/** Address prefix of the public photos, for the avatar checks in utils/helpers. */
export const PHOTO_URL_PREFIX = `${SUPABASE_URL}/storage/v1/object/public/photos/`;
