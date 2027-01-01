import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { must } from './errors';
import { fromRows } from './rows';
import { subscribeLive } from './live';

/*
 * «What they said about Aemmah»: opinions sent by imams, mosques and visitors. Every opinion is saved as
 * «pending» and is shown on the site only after an admin approves it (also enforced by the database policies).
 */

export type TestimonialRole = 'imam' | 'mosque' | 'visitor';
export type TestimonialStatus = 'pending' | 'approved' | 'rejected';

export interface Testimonial {
  id: string;
  name: string;
  role: TestimonialRole;
  /** Job title or a short introduction, shown under the name. */
  bio?: string;
  /** City of opinions sent before the private contact field replaced it. */
  city?: string;
  /** Answers to the three questions (QUESTIONS). */
  idea?: string;
  design?: string;
  suggestions?: string;
  /** Free text of opinions sent before the questions existed. */
  text?: string;
  createdAt: string;
  status: TestimonialStatus;
  /** Chosen by the admin: shown first. */
  pinned?: boolean;
  uid?: string;
}

/** The three questions every opinion answers (at least one of them). */
export const QUESTIONS: { key: 'idea' | 'design' | 'suggestions'; label: string; placeholder: string }[] = [
  { key: 'idea', label: 'ما رأيك في فكرة المنصة؟', placeholder: 'هل تراها نافعة للأئمة والمساجد؟ ولماذا؟' },
  { key: 'design', label: 'ما رأيك في تصميمها ومحتواها؟', placeholder: 'الشكل، سهولة الاستعمال، المعلومات المعروضة…' },
  { key: 'suggestions', label: 'ما اقتراحاتك لتطويرها؟', placeholder: 'ما الذي تتمنى أن نضيفه أو نحسّنه؟' },
];

export const TESTIMONIAL_ROLES: { value: TestimonialRole; label: string }[] = [
  { value: 'imam', label: 'إمام / قارئ' },
  { value: 'mosque', label: 'مسجد / جمعية' },
  { value: 'visitor', label: 'زائر' },
];

export const TESTIMONIAL_MIN = 10; // per answered question
export const TESTIMONIAL_MAX = 600; // per question

export async function submitTestimonial(input: {
  name: string;
  role: TestimonialRole;
  bio: string;
  /** E-mail or phone, optional: stored apart (testimonial_contacts), seen only by the admin. */
  contact: string;
  idea: string;
  design: string;
  suggestions: string;
  uid?: string | null;
}) {
  const cut = (v: string, n: number) => v.trim().slice(0, n);
  // One transaction; the contact is never in the public row (approved opinions are readable by everyone).
  await must(supabase.rpc('submit_testimonial', {
    p: {
      name: cut(input.name, 80),
      role: input.role,
      bio: cut(input.bio, 120),
      idea: cut(input.idea, TESTIMONIAL_MAX),
      design: cut(input.design, TESTIMONIAL_MAX),
      suggestions: cut(input.suggestions, TESTIMONIAL_MAX),
      ...(input.uid ? { uid: input.uid } : {}),
    },
    p_contact: cut(input.contact, 120),
  }));
}

/** Admin: private contacts of the opinions, by opinion id. */
export async function loadTestimonialContacts(): Promise<Record<string, string>> {
  const rows = await must(supabase.from('testimonial_contacts').select('testimonial_id, contact'));
  return Object.fromEntries(rows.map((r) => [r.testimonial_id as string, String(r.contact || '')]));
}

/** Pinned first, then newest first. */
const sortNewest = (a: Testimonial, b: Testimonial) =>
  Number(!!b.pinned) - Number(!!a.pinned) || (b.createdAt || '').localeCompare(a.createdAt || '');

/** Approved opinions (public). `all` = every opinion, for the admin panel (live). */
export function useTestimonials(all = false): { items: Testimonial[]; loaded: boolean } {
  const [state, setState] = useState<{ items: Testimonial[]; loaded: boolean }>({ items: [], loaded: false });
  useEffect(() => {
    return subscribeLive(
      [{ table: 'testimonials' }],
      async () => {
        const q = supabase.from('testimonials').select('*');
        return fromRows<Testimonial>(await must(all ? q : q.eq('status', 'approved'))).sort(sortNewest);
      },
      (items) => setState({ items, loaded: true }),
      () => setState({ items: [], loaded: true }),
      all
    );
  }, [all]);
  return state;
}

export async function setTestimonialStatus(id: string, status: TestimonialStatus) {
  await must(supabase.from('testimonials').update({ status }).eq('id', id));
}
/** Admin: corrects an opinion (name, role, introduction, answers). The database records when. */
export async function updateTestimonial(id: string, f: Pick<Testimonial, 'name' | 'role' | 'bio' | 'idea' | 'design' | 'suggestions' | 'text'>) {
  const cut = (v: string | undefined, n: number) => (v || '').trim().slice(0, n);
  const data: Record<string, string> = {
    name: cut(f.name, 80),
    role: f.role,
    bio: cut(f.bio, 120),
    idea: cut(f.idea, TESTIMONIAL_MAX),
    design: cut(f.design, TESTIMONIAL_MAX),
    suggestions: cut(f.suggestions, TESTIMONIAL_MAX),
  };
  if (f.text !== undefined) data.text = cut(f.text, 800);
  await must(supabase.from('testimonials').update(data).eq('id', id));
}

export async function setTestimonialPinned(id: string, pinned: boolean) {
  await must(supabase.from('testimonials').update({ pinned }).eq('id', id));
}
/** Admin: deletes an opinion (its private contact goes with it). */
export const deleteTestimonial = async (id: string) => {
  await must(supabase.from('testimonials').delete().eq('id', id));
};
