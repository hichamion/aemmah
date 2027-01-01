-- Storage deletes an object only if the caller can also see it. After «delete my account» the owner is no longer
-- a community member nor the owner of an imam profile, so their own post files and recitation audio could not be
-- removed: owners may always see the files in their own folder.
create policy "community: owner sees own files" on storage.objects for select to authenticated
  using (bucket_id = 'community' and (storage.foldername(name))[2] = (select aemmah.uid()));
create policy "recitations: imam sees own folder" on storage.objects for select to authenticated
  using (bucket_id = 'recitations' and (storage.foldername(name))[1] = (select aemmah.uid()));
