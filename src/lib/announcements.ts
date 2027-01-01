import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { photoPathOf, removeObjects, uploadPhoto } from './db';
import { maybe, must } from './errors';
import { fromRows, toRow } from './rows';
import { subscribeLive } from './live';

/**
 * Announcements of the home banner, managed by admins («إعلانات الواجهة»).
 * public.announcements (public read, admin write; the picture in the "photos" bucket) and
 * public.site_settings 'home' { show_default_slides }.
 */
export type AnnouncementTarget = 'imams' | 'mosques' | 'community' | 'imam-register' | 'mosque-add' | 'contact' | 'url' | 'none';

export interface Announcement {
  id: string;
  chip: string;
  title: string;
  text: string;
  cta: string;
  target: AnnouncementTarget;
  url: string;
  /** Address of the picture (a compressed JPEG data URL while it is being edited), or '' for the patterned background. */
  image: string;
  order: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}
export type AnnouncementInput = Omit<Announcement, 'id' | 'createdAt' | 'updatedAt'>;

export const TARGETS: { value: AnnouncementTarget; label: string }[] = [
  { value: 'imams', label: 'قائمة الأئمة' },
  { value: 'mosques', label: 'إعلانات المساجد' },
  { value: 'community', label: 'ملتقى الأئمة' },
  { value: 'imam-register', label: 'التسجيل كإمام' },
  { value: 'mosque-add', label: 'نشر إعلان مسجد' },
  { value: 'contact', label: 'راسل الإدارة' },
  { value: 'url', label: 'رابط خارجي' },
  { value: 'none', label: 'بدون زر' },
];

const toAnnouncement = (row: Announcement): Announcement => ({ ...row, image: row.image ?? '' });

/** Home slides. Visitors get them once per visit (and again on return to the tab); the admin panel, live. */
export function useAnnouncements(all = false) {
  const [items, setItems] = useState<Announcement[]>([]);
  const [showDefaults, setShowDefaults] = useState(true);
  useEffect(() => {
    const a = subscribeLive(
      [{ table: 'announcements' }],
      async () => fromRows<Announcement>(await must(supabase.from('announcements').select('*'))).map(toAnnouncement).sort((x, y) => x.order - y.order),
      setItems,
      (e) => console.warn('[announcements]', e),
      all
    );
    const b = subscribeLive(
      [{ table: 'site_settings' }],
      async () => (await maybe(supabase.from('site_settings').select('show_default_slides').eq('id', 'home').maybeSingle()))?.show_default_slides !== false,
      setShowDefaults,
      () => {},
      all
    );
    return () => {
      a();
      b();
    };
  }, [all]);
  return { items, showDefaults };
}

/** The picture of an announcement: a new data URL is uploaded, an unchanged address kept, '' removes it. */
async function imagePath(image: string | undefined): Promise<string | null | undefined> {
  if (image === undefined) return undefined;
  if (image.startsWith('data:')) return uploadPhoto('', 'announcement', image);
  return photoPathOf(image);
}

function announcementRow(input: Partial<AnnouncementInput>, path: string | null | undefined) {
  const { image: _image, ...rest } = input;
  return { ...toRow(rest), ...(path !== undefined ? { image_path: path } : {}) };
}

export async function createAnnouncement(input: AnnouncementInput) {
  await must(supabase.from('announcements').insert(announcementRow(input, await imagePath(input.image))));
}
export async function updateAnnouncement(id: string, patch: Partial<AnnouncementInput>) {
  const before = patch.image !== undefined
    ? await maybe(supabase.from('announcements').select('image_path').eq('id', id).maybeSingle())
    : null;
  const path = await imagePath(patch.image);
  await must(supabase.from('announcements').update(announcementRow(patch, path)).eq('id', id));
  if (before?.image_path && path !== undefined && before.image_path !== path) await removeObjects([{ bucket: 'photos', path: before.image_path }]);
}
export async function deleteAnnouncement(id: string) {
  const row = await maybe(supabase.from('announcements').delete().eq('id', id).select('image_path').maybeSingle());
  await removeObjects([{ bucket: 'photos', path: row?.image_path }]);
}
/** Saves a new order (index = position). */
export async function reorderAnnouncements(ids: string[]) {
  await Promise.all(ids.map((id, i) => must(supabase.from('announcements').update({ sort_order: i }).eq('id', id))));
}
export async function setShowDefaultSlides(showDefaultSlides: boolean) {
  await must(supabase.from('site_settings').upsert({ id: 'home', show_default_slides: showDefaultSlides }));
}
