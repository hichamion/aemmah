-- Storage and Realtime parts of 20261217140000_review_fixes.sql (points 4 and 5).
alter publication supabase_realtime drop table public.applications, public.post_votes, public.post_poll_votes, public.saved_posts;
alter publication supabase_realtime add table public.live_signals;

drop policy "community: contributors upload to their folder" on storage.objects;
create policy "community: contributors upload to their folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'community' and (select aemmah.can_contribute())
    and (storage.foldername(name))[2] = (select aemmah.uid())
    and (((storage.foldername(name))[1] = 'images' and lower(name) ~ '\.(jpg|jpeg|png|webp)$')
      or ((storage.foldername(name))[1] = 'files' and lower(name) ~ '\.pdf$')));
