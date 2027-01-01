-- Live updates of the profile edit log for the admin panel (row level security applies).
do $$
begin
  if exists (select 1 from pg_catalog.pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.profile_edits;
  end if;
end $$;
