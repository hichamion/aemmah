-- Public projections only; private profiles and contacts must never be copied here.
create schema if not exists aemmah_private;
revoke all on schema aemmah_private from public, anon, authenticated;
grant usage on schema aemmah_private to service_role;

create function aemmah_private.public_object(value jsonb, allowed text[])
returns boolean
language sql immutable
set search_path = pg_catalog
as $$
  select case
    when value is null or value = 'null'::jsonb then true
    when jsonb_typeof(value) = 'object' then value - allowed = '{}'::jsonb
    else false
  end
$$;

create function aemmah_private.public_array(value jsonb, allowed text[])
returns boolean
language sql immutable
set search_path = pg_catalog
as $$
  select case
    when value is null or value = 'null'::jsonb then true
    when jsonb_typeof(value) = 'array' then not exists (
      select 1 from jsonb_array_elements(value) as item
      where jsonb_typeof(item) <> 'object' or item - allowed <> '{}'::jsonb
         or exists (select 1 from jsonb_each(item) as field where jsonb_typeof(field.value) in ('array', 'object'))
    )
    else false
  end
$$;

create function aemmah_private.public_strings(value jsonb)
returns boolean
language sql immutable
set search_path = pg_catalog
as $$
  select case
    when value is null or value = 'null'::jsonb then true
    when jsonb_typeof(value) = 'array' then not exists (
      select 1 from jsonb_array_elements(value) as item where jsonb_typeof(item) <> 'string'
    )
    else false
  end
$$;

create function aemmah_private.public_imam(value jsonb)
returns boolean
language sql immutable
set search_path = pg_catalog, aemmah_private
as $$
  select case when jsonb_typeof(value) = 'object' then
    value - array[
      'ownerUid', 'name', 'age', 'country', 'nationality', 'titles', 'currentJob', 'experiences',
      'certificates', 'preferredLocations', 'languageList', 'maritalStatus', 'khateeb', 'livesInEurope',
      'recitationMeta', 'hasVisa', 'hasCerts', 'degree', 'riwaya', 'languages', 'germanLevel', 'youtubeUrl',
      'cvText', 'availabilityState', 'ramadanNote', 'availableAfterDate', 'photo', 'approvalStatus',
      'isVerified', 'createdAt', 'updatedAt'
    ] = '{}'::jsonb
    and (value ->> 'approvalStatus' = 'approved') is true
    and coalesce(value ->> 'availabilityState', '') <> 'paused'
    and not exists (
      select 1 from jsonb_each(value) as field
      where jsonb_typeof(field.value) in ('array', 'object')
        and field.key <> all(array['titles', 'experiences', 'certificates', 'preferredLocations', 'languageList', 'khateeb', 'recitationMeta'])
    )
    and aemmah_private.public_strings(value -> 'titles')
    and aemmah_private.public_array(value -> 'experiences', array['title', 'place', 'from', 'to'])
    and aemmah_private.public_array(value -> 'certificates', array['name', 'issuer', 'year'])
    and aemmah_private.public_array(value -> 'preferredLocations', array['country', 'area'])
    and aemmah_private.public_array(value -> 'languageList', array['name', 'level'])
    and aemmah_private.public_object(value -> 'khateeb', array['term', 'mode', 'regions', 'radiusKm', 'hasCar'])
    and aemmah_private.public_object(value -> 'recitationMeta', array['kind', 'title', 'durationSec', 'visibility', 'createdAt'])
    and not exists (
      select 1 from jsonb_each(value) as field
      cross join lateral jsonb_each(
        case when field.key in ('khateeb', 'recitationMeta') and jsonb_typeof(field.value) = 'object'
          then field.value else '{}'::jsonb end
      ) as nested
      where jsonb_typeof(nested.value) in ('array', 'object')
    )
  else false end
$$;

create function aemmah_private.public_mosque(value jsonb)
returns boolean
language sql immutable
set search_path = pg_catalog, aemmah_private
as $$
  select case when jsonb_typeof(value) = 'object' then
    value - array[
      'ownerUid', 'mosqueName', 'legalName', 'country', 'city', 'fullAddress', 'lookingType',
      'riwayaRequired', 'activeState', 'requirements', 'details', 'salaryAndBenefits', 'housingProvided',
      'photo', 'approvalStatus', 'approvedAt', 'createdAt', 'updatedAt'
    ] = '{}'::jsonb
    and (value ->> 'approvalStatus' = 'approved') is true
    and coalesce(value ->> 'activeState', '') <> 'closed'
    and not exists (
      select 1 from jsonb_each(value) as field
      where jsonb_typeof(field.value) in ('array', 'object') and field.key <> 'requirements'
    )
    and aemmah_private.public_strings(value -> 'requirements')
  else false end
$$;

revoke all on all functions in schema aemmah_private from public, anon, authenticated;
grant execute on all functions in schema aemmah_private to service_role;

create table public.public_catalog_imams (
  id text primary key,
  profile jsonb not null check (aemmah_private.public_imam(profile))
);
create table public.public_catalog_mosques (
  id text primary key,
  profile jsonb not null check (aemmah_private.public_mosque(profile))
);

create index public_catalog_imams_created on public.public_catalog_imams ((profile ->> 'createdAt') desc, id);
create index public_catalog_mosques_created on public.public_catalog_mosques ((profile ->> 'createdAt') desc, id);

alter table public.public_catalog_imams enable row level security;
alter table public.public_catalog_mosques enable row level security;
revoke all on public.public_catalog_imams, public.public_catalog_mosques from public, anon, authenticated, service_role;
grant select on public.public_catalog_imams, public.public_catalog_mosques to anon, authenticated;
grant select, insert, update, delete on public.public_catalog_imams, public.public_catalog_mosques to service_role;

create policy "Public can read imams" on public.public_catalog_imams for select to anon, authenticated using (true);
create policy "Public can read mosques" on public.public_catalog_mosques for select to anon, authenticated using (true);
create policy "Service manages imams" on public.public_catalog_imams for all to service_role using (true) with check (true);
create policy "Service manages mosques" on public.public_catalog_mosques for all to service_role using (true) with check (true);

create table aemmah_private.public_catalog_import (
  singleton boolean primary key default true check (singleton),
  generated_at bigint not null
);
revoke all on aemmah_private.public_catalog_import from public, anon, authenticated, service_role;
grant select, insert, update on aemmah_private.public_catalog_import to service_role;

-- A single transaction ensures a failed import never leaves a partial public catalog.
create function public.replace_public_catalog(
  p_generated_at bigint, p_imams jsonb, p_mosques jsonb, p_allow_empty boolean default false
)
returns jsonb
language plpgsql
set search_path = pg_catalog
as $$
declare
  previous_generated_at bigint;
begin
  if p_generated_at is null or p_generated_at <= 0
    or jsonb_typeof(p_imams) is distinct from 'array'
    or jsonb_typeof(p_mosques) is distinct from 'array' then
    raise exception 'Invalid public catalog snapshot';
  end if;
  if not coalesce(p_allow_empty, false) and (jsonb_array_length(p_imams) = 0 or jsonb_array_length(p_mosques) = 0) then
    raise exception 'Empty public catalog requires explicit approval';
  end if;
  if exists (
    select 1 from (
      select value from jsonb_array_elements(p_imams)
      union all
      select value from jsonb_array_elements(p_mosques)
    ) as records
    where jsonb_typeof(value) <> 'object' or jsonb_typeof(value -> 'id') is distinct from 'string'
      or btrim(value ->> 'id') = ''
  ) then
    raise exception 'Invalid public catalog record id';
  end if;
  if (select count(*) <> count(distinct value ->> 'id') from jsonb_array_elements(p_imams))
    or (select count(*) <> count(distinct value ->> 'id') from jsonb_array_elements(p_mosques)) then
    raise exception 'Duplicate public catalog record id';
  end if;

  insert into aemmah_private.public_catalog_import (singleton, generated_at)
    values (true, 0) on conflict (singleton) do nothing;
  select generated_at into previous_generated_at
    from aemmah_private.public_catalog_import where singleton for update;
  if p_generated_at <= previous_generated_at then
    raise exception 'Public catalog snapshot is not newer than the imported snapshot';
  end if;

  insert into public.public_catalog_imams (id, profile)
    select value ->> 'id', value - 'id' from jsonb_array_elements(p_imams)
    on conflict (id) do update set profile = excluded.profile;
  insert into public.public_catalog_mosques (id, profile)
    select value ->> 'id', value - 'id' from jsonb_array_elements(p_mosques)
    on conflict (id) do update set profile = excluded.profile;
  delete from public.public_catalog_imams where id not in (select value ->> 'id' from jsonb_array_elements(p_imams));
  delete from public.public_catalog_mosques where id not in (select value ->> 'id' from jsonb_array_elements(p_mosques));
  update aemmah_private.public_catalog_import set generated_at = p_generated_at where singleton;
  return jsonb_build_object('generatedAt', p_generated_at, 'imams', jsonb_array_length(p_imams), 'mosques', jsonb_array_length(p_mosques));
end
$$;
revoke all on function public.replace_public_catalog(bigint, jsonb, jsonb, boolean) from public, anon, authenticated, service_role;
grant execute on function public.replace_public_catalog(bigint, jsonb, jsonb, boolean) to service_role;
