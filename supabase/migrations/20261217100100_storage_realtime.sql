-- Storage buckets for the files that Firestore kept as base64 in documents, the Realtime publication used by the
-- site's live lists, and removal of the one-time public catalog snapshot (superseded by the real tables).
--
-- Object paths (the first folder decides who may write):
--   photos        public   {ownerUid}/{random}.jpg            imam / mosque / account photos, home announcements
--   private-docs  private  {ownerUid}/{imamId}_{kind}-{random}  visa and certificate documents (owner and admins)
--   recitations   private  {imamId}/{random}.mp3               readable as the recitation's visibility allows
--   community     private  images|files/{ownerUid}/{random}    post images and PDF attachments (community members)
-- Photos are public files with unguessable names: their address is only found in rows the reader may see.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('photos', 'photos', true, 1048576, array['image/jpeg', 'image/png', 'image/webp']),
  ('private-docs', 'private-docs', false, 3145728, array['application/pdf', 'image/jpeg']),
  ('recitations', 'recitations', false, 614400, array['audio/mpeg']),
  ('community', 'community', false, 2306867, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- photos
create policy "photos: owner or admin uploads" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and ((storage.foldername(name))[1] = (select aemmah.uid()) or (select aemmah.is_admin())));
create policy "photos: owner or admin lists" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and ((storage.foldername(name))[1] = (select aemmah.uid()) or (select aemmah.is_admin())));
create policy "photos: owner or admin deletes" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and ((storage.foldername(name))[1] = (select aemmah.uid()) or (select aemmah.is_admin())));

-- private documents
create policy "private-docs: owner or admin reads" on storage.objects for select to authenticated
  using (bucket_id = 'private-docs' and ((storage.foldername(name))[1] = (select aemmah.uid()) or (select aemmah.is_admin())));
create policy "private-docs: owner or admin uploads" on storage.objects for insert to authenticated
  with check (bucket_id = 'private-docs' and ((storage.foldername(name))[1] = (select aemmah.uid()) or (select aemmah.is_admin())));
create policy "private-docs: owner or admin deletes" on storage.objects for delete to authenticated
  using (bucket_id = 'private-docs' and ((storage.foldername(name))[1] = (select aemmah.uid()) or (select aemmah.is_admin())));

-- recitations: the audio is readable when its recitation row is (aemmah.can_hear), and by the imam / admins.
create function aemmah.can_hear_object(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.recitations r where r.storage_path = p_name and aemmah.can_hear(r.visibility, r.owner_uid))
      or aemmah.owns_imam((storage.foldername(p_name))[1])
      or aemmah.is_admin()
$$;
grant execute on function aemmah.can_hear_object(text) to anon, authenticated;
create policy "recitations: listeners allowed by the imam" on storage.objects for select to anon, authenticated
  using (bucket_id = 'recitations' and aemmah.can_hear_object(name));
create policy "recitations: imam or admin uploads" on storage.objects for insert to authenticated
  with check (bucket_id = 'recitations' and (aemmah.owns_imam((storage.foldername(name))[1]) or (select aemmah.is_admin())));
-- The folder is the imam id, which is the uid of a self-registered imam: they can still remove the audio after
-- their profile is gone (account deletion).
create policy "recitations: imam or admin deletes" on storage.objects for delete to authenticated
  using (bucket_id = 'recitations' and ((storage.foldername(name))[1] = (select aemmah.uid())
    or aemmah.owns_imam((storage.foldername(name))[1]) or (select aemmah.is_admin())));

-- community
create policy "community: members read" on storage.objects for select to authenticated
  using (bucket_id = 'community' and (select aemmah.is_community_member()));
create policy "community: contributors upload to their folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'community' and (select aemmah.can_contribute())
    and (storage.foldername(name))[1] in ('images', 'files') and (storage.foldername(name))[2] = (select aemmah.uid()));
create policy "community: owner or admin deletes" on storage.objects for delete to authenticated
  using (bucket_id = 'community' and ((storage.foldername(name))[2] = (select aemmah.uid()) or (select aemmah.is_admin())));

-- Live lists (postgres_changes; Realtime checks each row against the same select policies).
alter publication supabase_realtime add table
  public.users, public.imams, public.mosques, public.applications, public.messages, public.reports, public.feedback,
  public.testimonials, public.posts, public.post_comments, public.post_votes, public.post_poll_votes,
  public.notifications, public.saved_posts, public.community_settings, public.announcements, public.site_settings,
  public.profile_stats;

-- The public catalog snapshot of 2026-12-15 is replaced by public.imams / public.mosques.
drop function if exists public.replace_public_catalog(bigint, jsonb, jsonb, boolean);
drop table if exists public.public_catalog_imams, public.public_catalog_mosques;
drop table if exists aemmah_private.public_catalog_import;
drop function if exists aemmah_private.public_imam(jsonb), aemmah_private.public_mosque(jsonb),
  aemmah_private.public_object(jsonb, text[]), aemmah_private.public_array(jsonb, text[]), aemmah_private.public_strings(jsonb);
