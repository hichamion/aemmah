-- Fixes from the security review of the migration (each one tested in tests/supabase-app-schema.test.mjs).
--
-- 1. A vote row could be moved to another post (UPDATE of post_id), which left the counters of both posts wrong:
--    likes could be inflated or zeroed. Only the value / option of one's own vote may change now, and the
--    counters follow the old and the new post separately anyway.
-- 2. The account purge trusted ids and paths written by the user (post images, photo paths): it could delete
--    other people's files. It now removes only what the account owns, and every storage path written by the
--    website must lie in its owner's folder. The deletion date of an account is the server's time.
-- 3. Approved imams could list the contacts of every mosque, pending and rejected ones included; as before, only
--    those of approved ads.
-- 4. Realtime sends DELETE events without row security (only the primary key): for applications, votes and saved
--    posts the key itself says who applied where / voted / saved. Those tables leave the publication; the site
--    listens instead to live_signals, a per-user «something changed» row that is never deleted.
-- 5. The community bucket: images/ only takes pictures and files/ only PDFs.

-- 1 -------------------------------------------------------------------------
create trigger guard before update on public.post_votes for each row execute function aemmah.guard_column_updates('value');
create trigger guard before update on public.post_poll_votes for each row execute function aemmah.guard_column_updates('option');

create or replace function aemmah.count_votes() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if aemmah.importing() then return null; end if;
  if tg_op in ('UPDATE', 'DELETE') then
    update public.posts set like_count = greatest(0, like_count - (old.value = 1)::int),
                            dislike_count = greatest(0, dislike_count - (old.value = -1)::int)
     where id = old.post_id;
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    update public.posts set like_count = like_count + (new.value = 1)::int,
                            dislike_count = dislike_count + (new.value = -1)::int
     where id = new.post_id;
  end if;
  return null;
end $$;

-- 2 -------------------------------------------------------------------------
create or replace function aemmah.purge_user(p_uid text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  objects jsonb := '[]'::jsonb;
  mine text := p_uid || '/%';
begin
  select objects || coalesce(jsonb_agg(jsonb_build_object('bucket', 'private-docs', 'path', storage_path)), '[]'::jsonb) into objects
    from public.private_docs where owner_uid = p_uid and storage_path like mine;
  select objects || coalesce(jsonb_agg(jsonb_build_object('bucket', 'recitations', 'path', storage_path)), '[]'::jsonb) into objects
    from public.recitations where imam_id = p_uid and storage_path like mine;
  select objects || coalesce(jsonb_agg(jsonb_build_object('bucket', 'photos', 'path', photo_path)), '[]'::jsonb) into objects
    from public.imams where id = p_uid and photo_path like mine;
  select objects || coalesce(jsonb_agg(jsonb_build_object('bucket', 'photos', 'path', photo_path)), '[]'::jsonb) into objects
    from public.mosques where owner_uid = p_uid and photo_path like mine;
  select objects || coalesce(jsonb_agg(jsonb_build_object('bucket', 'community', 'path', storage_path)), '[]'::jsonb) into objects
    from public.media where owner_uid = p_uid and storage_path like 'images/' || mine;
  select objects || coalesce(jsonb_agg(jsonb_build_object('bucket', 'community', 'path', storage_path)), '[]'::jsonb) into objects
    from public.files where owner_uid = p_uid and storage_path like 'files/' || mine;

  delete from public.media where owner_uid = p_uid;
  delete from public.files where owner_uid = p_uid;
  delete from public.profile_stats where id = 'imam_' || p_uid
     or id in (select 'mosque_' || m.id from public.mosques m where m.owner_uid = p_uid);
  delete from public.imams where id = p_uid;           -- contacts, recitation and private documents cascade
  delete from public.private_docs where owner_uid = p_uid;
  delete from public.mosques where owner_uid = p_uid;  -- contacts cascade
  delete from public.applications where imam_uid = p_uid or mosque_owner_uid = p_uid;
  delete from public.messages where p_uid = any (participants);
  delete from public.posts where author_uid = p_uid;   -- comments and votes on them cascade
  delete from public.saved_posts where uid = p_uid;
  delete from public.notifications where uid = p_uid;
  delete from public.post_votes where uid = p_uid;
  delete from public.post_poll_votes where uid = p_uid;
  delete from public.users where uid = p_uid;
  return objects;
end $$;

-- Storage paths written by the website lie in the owner's folder (admins write in the owner's folder too).
create function aemmah.guard_storage_path() returns trigger
language plpgsql set search_path = '' as $$
declare
  path text;
  folder text;
begin
  if not aemmah.is_client() then return new; end if;
  case tg_table_name
    when 'imams' then path := new.photo_path; folder := new.owner_uid || '/';
    when 'mosques' then path := new.photo_path; folder := new.owner_uid || '/';
    when 'private_docs' then path := new.storage_path; folder := new.owner_uid || '/';
    when 'recitations' then path := new.storage_path; folder := new.imam_id || '/';
    when 'media' then path := new.storage_path; folder := 'images/' || new.owner_uid || '/';
    when 'files' then path := new.storage_path; folder := 'files/' || new.owner_uid || '/';
  end case;
  if path is not null and (left(path, length(folder)) <> folder or path like '%..%') then
    perform aemmah.forbid(tg_table_name || ': file outside the owner''s folder');
  end if;
  return new;
end $$;
create trigger storage_path before insert or update on public.imams for each row execute function aemmah.guard_storage_path();
create trigger storage_path before insert or update on public.mosques for each row execute function aemmah.guard_storage_path();
create trigger storage_path before insert or update on public.private_docs for each row execute function aemmah.guard_storage_path();
create trigger storage_path before insert or update on public.recitations for each row execute function aemmah.guard_storage_path();
create trigger storage_path before insert or update on public.media for each row execute function aemmah.guard_storage_path();
create trigger storage_path before insert or update on public.files for each row execute function aemmah.guard_storage_path();

create function aemmah.deletion_time() returns trigger
language plpgsql set search_path = '' as $$
begin
  if aemmah.is_client() and new.deletion_requested_at is distinct from old.deletion_requested_at and new.deletion_requested_at is not null then
    new.deletion_requested_at := now();
  end if;
  return new;
end $$;
create trigger deletion_time before update on public.users for each row execute function aemmah.deletion_time();

-- 3 -------------------------------------------------------------------------
create function aemmah.mosque_approved(p_mosque_id text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.mosques m where m.id = p_mosque_id and m.approval_status = 'approved')
$$;
revoke all on function aemmah.mosque_approved(text) from public;
grant execute on function aemmah.mosque_approved(text) to anon, authenticated, service_role;
drop policy read on public.mosque_contacts;
create policy read on public.mosque_contacts for select to authenticated
  using (owner_uid = (select aemmah.uid()) or (select aemmah.is_admin())
    or ((select aemmah.is_approved_imam()) and aemmah.mosque_approved(mosque_id)));

-- 4 -------------------------------------------------------------------------
create table public.live_signals (
  uid text not null,           -- a Firebase UID, or 'admin' for every admin
  topic text not null check (topic in ('applications', 'votes', 'saved')),
  changed_at timestamptz not null default now(),
  primary key (uid, topic)
);
alter table public.live_signals enable row level security;
revoke all on public.live_signals from public, anon, authenticated;
grant all on public.live_signals to service_role;
grant select on public.live_signals to authenticated;
create policy own_signals on public.live_signals for select to authenticated
  using (uid = (select aemmah.uid()) or (uid = 'admin' and (select aemmah.is_admin())));

create function aemmah.signal(p_uids text[], p_topic text) returns void
language sql security definer set search_path = '' as $$
  insert into public.live_signals as s (uid, topic, changed_at)
  select distinct u, p_topic, now() from unnest(p_uids) u where u is not null
  on conflict (uid, topic) do update set changed_at = excluded.changed_at
$$;
create function aemmah.signal_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if aemmah.importing() then return null; end if;
  case tg_table_name
    when 'applications' then
      perform aemmah.signal(array[old.imam_uid, old.mosque_owner_uid, new.imam_uid, new.mosque_owner_uid, 'admin'], 'applications');
    when 'saved_posts' then perform aemmah.signal(array[old.uid, new.uid], 'saved');
    else perform aemmah.signal(array[old.uid, new.uid], 'votes');
  end case;
  return null;
end $$;
create trigger signal after insert or update or delete on public.applications for each row execute function aemmah.signal_change();
create trigger signal after insert or update or delete on public.post_votes for each row execute function aemmah.signal_change();
create trigger signal after insert or update or delete on public.post_poll_votes for each row execute function aemmah.signal_change();
create trigger signal after insert or update or delete on public.saved_posts for each row execute function aemmah.signal_change();
revoke all on function aemmah.signal(text[], text), aemmah.signal_change() from public, anon, authenticated;
-- The publication and the community upload policy: 20261217140100_review_fixes_storage.sql.
