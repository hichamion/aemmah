-- Features added to the Firestore version after the first port: the log of owners' profile edits (profileEdits)
-- and the support settings (siteSettings/support).

-- ---------------------------------------------------------------------------
-- Profile edit log. The database writes it in the same transaction as the edit, so it cannot be skipped or forged.
-- ---------------------------------------------------------------------------
create table public.profile_edits (
  id text primary key default aemmah.new_id(),
  target_type text not null check (target_type in ('imam', 'mosque')),
  target_id text not null,
  target_name text not null default '' check (length(target_name) <= 150),
  owner_uid text not null,
  editor_uid text not null,
  at timestamptz not null default now(),
  -- camelCase field name → {before, after, had}; had = the field had a value before.
  changes jsonb not null default '{}'::jsonb check (jsonb_typeof(changes) = 'object'),
  photo_changed boolean not null default false,
  reviewed_at timestamptz,
  reviewed_by text,
  reverted_at timestamptz
);
create index profile_edits_at on public.profile_edits (at desc);
create index profile_edits_owner on public.profile_edits (owner_uid);

alter table public.profile_edits enable row level security;
revoke all on public.profile_edits from anon, authenticated;
grant select, delete on public.profile_edits to authenticated;
grant update (reviewed_at, reviewed_by, reverted_at) on public.profile_edits to authenticated;
grant all on public.profile_edits to service_role;
create policy admin_select on public.profile_edits for select to authenticated using ((select aemmah.is_admin()));
create policy admin_update on public.profile_edits for update to authenticated
  using ((select aemmah.is_admin())) with check ((select aemmah.is_admin()));
create policy admin_delete on public.profile_edits for delete to authenticated using ((select aemmah.is_admin()));

create function aemmah.camel(k text) returns text
language sql immutable set search_path = '' as $$
  select string_agg(case when i = 1 then part else upper(left(part, 1)) || substr(part, 2) end, '' order by i)
  from unnest(string_to_array(k, '_')) with ordinality as p(part, i)
$$;

create function aemmah.log_profile_edit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  kind text := tg_argv[0];
  before jsonb := to_jsonb(old);
  after jsonb := to_jsonb(new);
  diff jsonb;
  photo boolean;
begin
  if aemmah.uid() is distinct from old.owner_uid or aemmah.is_admin() then return null; end if;
  select coalesce(jsonb_object_agg(aemmah.camel(key),
           jsonb_build_object('before', before -> key, 'after', value, 'had', before -> key <> 'null'::jsonb)), '{}'::jsonb)
    into diff
    from jsonb_each(after)
   where key not in ('updated_at', 'created_at', 'photo_path', 'recitation_meta') and value is distinct from before -> key;
  -- A mosque's photo is not logged, as in the Firestore version.
  photo := kind = 'imam' and (after -> 'photo_path') is distinct from (before -> 'photo_path');
  if diff = '{}'::jsonb and not photo then return null; end if;
  insert into public.profile_edits (target_type, target_id, target_name, owner_uid, editor_uid, changes, photo_changed)
  values (kind, old.id, left(coalesce(before ->> 'name', before ->> 'mosque_name', ''), 150), old.owner_uid, aemmah.uid(), diff, photo);
  return null;
end $$;

-- is_client() is tested in WHEN: inside the security definer function current_user is no longer the caller's role.
create trigger log_edit after update on public.imams
  for each row when (aemmah.is_client()) execute function aemmah.log_profile_edit('imam');
create trigger log_edit after update on public.mosques
  for each row when (aemmah.is_client()) execute function aemmah.log_profile_edit('mosque');

-- Admin: puts the edited fields back and marks the edit as undone. Ownership and approval fields are never touched.
create function public.revert_profile_edit(p_id text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  edit public.profile_edits;
  tbl text;
  sets text;
  vals jsonb;
begin
  if not aemmah.is_admin() then perform aemmah.forbid('admins only'); end if;
  select * into edit from public.profile_edits where id = p_id and reverted_at is null for update;
  if not found then raise exception 'edit not found or already undone' using errcode = 'P0002'; end if;
  tbl := case edit.target_type when 'imam' then 'imams' else 'mosques' end;
  select string_agg(format('%1$I = %2$s', col, case when (c.value ->> 'had')::boolean then format('r.%I', col) else 'default' end), ', '),
         coalesce(jsonb_object_agg(col, c.value -> 'before') filter (where (c.value ->> 'had')::boolean), '{}'::jsonb)
    into sets, vals
    from jsonb_each(edit.changes) c
    join unnest(aemmah.table_columns(format('public.%I', tbl)::regclass)) col on aemmah.camel(col) = c.key
   where col not in ('id', 'owner_uid', 'approval_status', 'is_verified', 'approved_at', 'created_at', 'updated_at', 'photo_path', 'recitation_meta');
  execute format('update public.%1$I t set %2$s updated_at = now() from jsonb_populate_record(null::public.%1$I, $1) r where t.id = $2',
    tbl, coalesce(sets || ',', '')) using vals, edit.target_id;
  update public.profile_edits set reverted_at = now(), reviewed_at = now(), reviewed_by = aemmah.uid() where id = p_id;
end $$;

-- An account's deletion takes its edit log with it (the log holds the profile's data).
create function aemmah.forget_profile_edits() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not aemmah.importing() then delete from public.profile_edits where owner_uid = old.uid; end if;
  return null;
end $$;
create trigger forget_edits after delete on public.users for each row execute function aemmah.forget_profile_edits();

revoke all on function aemmah.camel(text), aemmah.log_profile_edit(), aemmah.forget_profile_edits() from public, anon, authenticated;
revoke all on function public.revert_profile_edit(text) from public, anon;
grant execute on function public.revert_profile_edit(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Support (PayPal.Me) settings: public to read, admins write (the policies of site_settings)
-- ---------------------------------------------------------------------------
alter table public.site_settings
  drop constraint site_settings_id_check,
  add column enabled boolean,
  add column handle text,
  add column people text,
  add column mosques text,
  add constraint site_settings_id_check check (id in ('home', 'support')),
  add constraint site_settings_support_check check (id <> 'support' or coalesce(
    (handle ~ '^[a-zA-Z0-9]{1,20}$' or (not enabled and handle = '')) and length(people) <= 40 and length(mosques) <= 40, false));

-- ---------------------------------------------------------------------------
-- Import and restore
-- ---------------------------------------------------------------------------
create or replace function aemmah.data_tables() returns text[]
language sql immutable set search_path = '' as $$
  select array['admins', 'users', 'imams', 'imam_contacts', 'private_docs', 'recitations', 'mosques', 'mosque_contacts',
    'applications', 'messages', 'reports', 'feedback', 'testimonials', 'testimonial_contacts', 'community_settings', 'posts',
    'post_votes', 'post_poll_votes', 'post_comments', 'media', 'files', 'saved_posts', 'notifications', 'visits', 'visitors',
    'profile_stats', 'announcements', 'site_settings', 'job_state', 'welcomes', 'feedback_emails', 'mosque_announcements',
    'profile_edits']
$$;
