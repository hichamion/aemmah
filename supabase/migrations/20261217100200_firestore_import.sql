-- Import of the Firestore data (scripts/migration/sync-to-supabase.mjs) and restore of a backup
-- (scripts/restore-backup.mjs). Both make every table exactly equal to a snapshot — upserts, and deletes what the
-- snapshot does not have — in one transaction, so a failed run changes nothing.
-- The triggers that maintain counters, recitation summaries and «verified» stand aside (aemmah.importing): the
-- snapshot already carries those values.
-- The Firestore import is refused once job_state 'migration:cutover' is done, so a stray run can never overwrite
-- what users wrote on the new site; a restore must be confirmed explicitly.

create function aemmah.table_columns(p_table regclass) returns text[]
language sql stable set search_path = '' as $$
  select array_agg(a.attname::text order by a.attnum)
  from pg_catalog.pg_attribute a
  where a.attrelid = p_table and a.attnum > 0 and not a.attisdropped
$$;

create function aemmah.primary_key(p_table regclass) returns text[]
language sql stable set search_path = '' as $$
  select array_agg(a.attname::text order by k.ord)
  from pg_catalog.pg_index i
  cross join lateral unnest(i.indkey) with ordinality as k(attnum, ord)
  join pg_catalog.pg_attribute a on a.attrelid = i.indrelid and a.attnum = k.attnum
  where i.indrelid = p_table and i.indisprimary
$$;

-- Parents before children.
create function aemmah.data_tables() returns text[]
language sql immutable set search_path = '' as $$
  select array['admins', 'users', 'imams', 'imam_contacts', 'private_docs', 'recitations', 'mosques', 'mosque_contacts',
    'applications', 'messages', 'reports', 'feedback', 'testimonials', 'testimonial_contacts', 'community_settings', 'posts',
    'post_votes', 'post_poll_votes', 'post_comments', 'media', 'files', 'saved_posts', 'notifications', 'visits', 'visitors',
    'profile_stats', 'announcements', 'site_settings', 'job_state', 'welcomes', 'feedback_emails', 'mosque_announcements']
$$;

create function aemmah.replace_tables(p_tables jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  tables text[] := aemmah.data_tables();
  t text;
  i int;
  cols text[];
  pk text[];
  rows jsonb;
  keep text;
  deleted int;
  upserted int;
  result jsonb := '{}'::jsonb;
begin
  if jsonb_typeof(p_tables) <> 'object' or exists (select 1 from jsonb_object_keys(p_tables) k where k <> all (tables)) then
    raise exception 'Unknown table in the snapshot';
  end if;
  perform set_config('aemmah.importing', 'on', true);

  -- Deletions, children first.
  for i in reverse array_length(tables, 1) .. 1 loop
    t := tables[i];
    rows := coalesce(p_tables -> t, '[]'::jsonb);
    pk := aemmah.primary_key(format('public.%I', t)::regclass);
    -- Bookkeeping of the migration, the cutover and maintenance is not part of any snapshot.
    keep := case when t = 'job_state' then ' and x.id not like ''migration:%'' and x.id not like ''maintenance:%''' else '' end;
    execute format('delete from public.%1$I x where (%2$s) not in (select %3$s from jsonb_populate_recordset(null::public.%1$I, $1))%4$s',
      t, (select string_agg('x.' || quote_ident(c), ', ') from unnest(pk) c), (select string_agg(quote_ident(c), ', ') from unnest(pk) c), keep)
      using rows;
    get diagnostics deleted = row_count;
    result := result || jsonb_build_object(t, jsonb_build_object('deleted', deleted));
  end loop;

  -- Upserts, parents first.
  foreach t in array tables loop
    rows := coalesce(p_tables -> t, '[]'::jsonb);
    cols := aemmah.table_columns(format('public.%I', t)::regclass);
    pk := aemmah.primary_key(format('public.%I', t)::regclass);
    execute format('insert into public.%1$I (%2$s) select %2$s from jsonb_populate_recordset(null::public.%1$I, $1) on conflict (%3$s) do update set (%2$s) = row(%4$s)',
      t, (select string_agg(quote_ident(c), ', ') from unnest(cols) c), (select string_agg(quote_ident(c), ', ') from unnest(pk) c),
      (select string_agg('excluded.' || quote_ident(c), ', ') from unnest(cols) c))
      using rows;
    get diagnostics upserted = row_count;
    result := jsonb_set(result, array[t, 'upserted'], to_jsonb(upserted));
  end loop;
  return result;
end $$;
revoke all on function aemmah.replace_tables(jsonb) from public, anon, authenticated;

create function public.import_firestore_snapshot(p_tables jsonb, p_source jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  result jsonb;
begin
  if exists (select 1 from public.job_state where id = 'migration:cutover' and coalesce((data ->> 'done')::boolean, false)) then
    raise exception 'The site already writes to Supabase: the Firestore import is closed';
  end if;
  result := aemmah.replace_tables(p_tables);
  insert into public.job_state (id, data, updated_at) values ('migration:firestore-import', p_source || jsonb_build_object('result', result), now())
  on conflict (id) do update set data = excluded.data, updated_at = excluded.updated_at;
  return result;
end $$;

-- Replaces ALL data with a backup (scripts/restore-backup.mjs). p_confirm must be 'replace all data'.
create function public.restore_backup(p_tables jsonb, p_confirm text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  result jsonb;
begin
  if p_confirm is distinct from 'replace all data' then
    raise exception 'Restoring replaces all data: confirm with ''replace all data''';
  end if;
  result := aemmah.replace_tables(p_tables);
  insert into public.job_state (id, data, updated_at) values ('maintenance:last-restore', jsonb_build_object('result', result), now())
  on conflict (id) do update set data = excluded.data, updated_at = excluded.updated_at;
  return result;
end $$;

revoke all on function public.import_firestore_snapshot(jsonb, jsonb), public.restore_backup(jsonb, text)
  from public, anon, authenticated;
grant execute on function public.import_firestore_snapshot(jsonb, jsonb), public.restore_backup(jsonb, text) to service_role;
revoke all on function aemmah.table_columns(regclass), aemmah.primary_key(regclass), aemmah.data_tables()
  from public, anon, authenticated;
