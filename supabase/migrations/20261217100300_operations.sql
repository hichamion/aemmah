-- Operations: a maintenance switch for the API and a health / usage report for the monitoring job.

-- ---------------------------------------------------------------------------
-- Maintenance switch: while job_state 'maintenance:read-only' has {"on": true}, every API request runs in a
-- read-only transaction (the site keeps showing everything; saving fails with a «maintenance» message).
-- Used while data is copied back to Firestore (rollback) or restored from a backup.
-- ---------------------------------------------------------------------------
create function aemmah.read_only_mode() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.job_state where id = 'maintenance:read-only' and coalesce((data ->> 'on')::boolean, false))
$$;
-- Runs at the start of every API request, as the request's role (the service role is never limited).
create function aemmah.pre_request() returns void
language plpgsql set search_path = '' as $$
begin
  if current_user in ('anon', 'authenticated') and aemmah.read_only_mode() then
    set transaction read only;
  end if;
end $$;
revoke all on function aemmah.read_only_mode(), aemmah.pre_request() from public;
grant execute on function aemmah.read_only_mode() to anon, authenticated;
grant execute on function aemmah.pre_request() to anon, authenticated, service_role, authenticator;
alter role authenticator set pgrst.db_pre_request = 'aemmah.pre_request';
notify pgrst, 'reload config';

-- ---------------------------------------------------------------------------
-- Health and usage, for scripts/health-check.mjs (service role).
-- ---------------------------------------------------------------------------
create function public.usage_report() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'databaseBytes', pg_database_size(current_database()),
    'storage', coalesce((select jsonb_object_agg(bucket_id, jsonb_build_object('objects', n, 'bytes', bytes))
      from (select bucket_id, count(*) n, coalesce(sum((metadata ->> 'size')::bigint), 0) bytes from storage.objects group by bucket_id) s), '{}'::jsonb),
    'rows', jsonb_build_object(
      'users', (select count(*) from public.users), 'imams', (select count(*) from public.imams),
      'mosques', (select count(*) from public.mosques), 'messages', (select count(*) from public.messages),
      'posts', (select count(*) from public.posts), 'visits', (select count(*) from public.visits)),
    'overdueDeletions', (select count(*) from public.users where deletion_requested_at < now() - interval '8 days'),
    'pendingWelcomeEmails', (select count(*) from public.welcomes where email = 'pending' and sent_at < now() - interval '1 day'),
    'readOnly', exists (select 1 from public.job_state where id = 'maintenance:read-only' and coalesce((data ->> 'on')::boolean, false)),
    'now', now())
$$;

revoke all on function public.usage_report() from public, anon, authenticated;
grant execute on function public.usage_report() to service_role;
