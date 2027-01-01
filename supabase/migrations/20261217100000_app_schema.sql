-- Aemmah application data in PostgreSQL (replaces Firestore). Sign-in stays with Firebase Authentication:
-- Supabase verifies the Firebase ID token (third-party auth), and every Firebase user carries the custom claim
-- role = "authenticated" (see supabase/functions/firebase-role and scripts/migration/backfill-role-claims.mjs).
--
-- Authorization mirrors firestore.rules:
--   * aemmah.uid() is the Firebase UID, taken only from a token issued for this Firebase project.
--   * Admin = a row in public.admins, or the verified admin mailbox (keep in sync with ADMIN_EMAIL in src/config.ts).
--   * Users never change their own role, approval or verification; guard triggers enforce the column rules that
--     Firestore expressed with changedKeys(), and counters are maintained by triggers only.
--   * Files live in Storage buckets (see the end of this file), never in rows.
--
-- Ids stay the Firestore document ids, so shared links (#/imam/{id}) and Firebase UIDs keep working.
-- Timestamps are timestamptz; the site shows them as before (src/lib/rows.ts converts them to ISO strings).

-- ---------------------------------------------------------------------------
-- Helper schema (not exposed through the API; used by policies)
-- ---------------------------------------------------------------------------
create schema if not exists aemmah;
revoke all on schema aemmah from public;
grant usage on schema aemmah to anon, authenticated, service_role;

create function aemmah.claims() returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb
$$;

-- Firebase UID of the caller, or null (visitor, a token without the role claim, or a token of another issuer).
create function aemmah.uid() returns text
language sql stable set search_path = '' as $$
  select case
    when c ->> 'iss' = 'https://securetoken.google.com/applied-sunspot-701dl'
     and c ->> 'aud' = 'applied-sunspot-701dl'
     and c ->> 'role' = 'authenticated'
    then nullif(c ->> 'sub', '')
  end
  from (select aemmah.claims() as c) s
$$;

-- True for requests from the website (PostgREST roles); false for the service role, migrations and triggers
-- running as the table owner, which may write any column (scheduled jobs, the Firestore import).
create function aemmah.is_client() returns boolean
language sql stable set search_path = '' as $$
  select current_user in ('anon', 'authenticated')
$$;

-- Set by the Firestore import (set local aemmah.importing = 'on'): rows arrive with their counters, recitation
-- summaries and verification flags already computed, so the triggers that maintain them stand aside.
create function aemmah.importing() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(current_setting('aemmah.importing', true), '') = 'on'
$$;

-- Column list of `p_table` present as keys of `p_doc` (inserts from JSON keep the column defaults of the others).
create function aemmah.json_columns(p_table regclass, p_doc jsonb) returns text
language sql stable set search_path = '' as $$
  select string_agg(quote_ident(a.attname), ', ' order by a.attnum)
  from pg_catalog.pg_attribute a
  where a.attrelid = p_table and a.attnum > 0 and not a.attisdropped and p_doc ? a.attname::text
$$;

-- 20-character id like Firestore's automatic ids.
create function aemmah.new_id() returns text
language sql volatile set search_path = '' as $$
  select string_agg(substr('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', (get_byte(b, i) % 62) + 1, 1), '' order by i)
  from (select decode(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'hex') as b) s,
       generate_series(0, 19) as i
$$;

-- Length check for optional text.
create function aemmah.len_ok(v text, max int) returns boolean
language sql immutable set search_path = '' as $$ select v is null or length(v) <= max $$;

-- A JSON array of at most `max` items.
create function aemmah.json_list(v jsonb, max int) returns boolean
language sql immutable set search_path = '' as $$
  select v is not null and jsonb_typeof(v) = 'array' and jsonb_array_length(v) <= max
$$;

-- ---------------------------------------------------------------------------
-- Accounts
-- ---------------------------------------------------------------------------
create table public.admins (
  uid text primary key,
  note text not null default '',
  created_at timestamptz not null default now()
);

create table public.users (
  uid text primary key,
  email text not null default '' check (length(email) <= 200),
  display_name text not null check (length(display_name) <= 120),
  -- Photo of the sign-in provider (an https URL), shown for mosque accounts.
  photo_url text check (length(photo_url) <= 2000),
  provider text not null default '' check (length(provider) <= 40),
  -- 'admin' only on accounts of an old version (ignored by the site; admins come from public.admins).
  role text not null check (role in ('imam', 'mosque', 'admin')),
  verified boolean not null default false,
  created_at timestamptz,
  privacy_accepted_at timestamptz,
  deletion_requested_at timestamptz,
  deletion_restore jsonb check (deletion_restore is null or jsonb_typeof(deletion_restore) = 'object'),
  mosque_alert_emails boolean not null default true,
  -- Fields written by older versions of the site, kept as they were.
  legacy jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create index users_created_at on public.users (created_at);
create index users_deletion_requested on public.users (deletion_requested_at) where deletion_requested_at is not null;

create function aemmah.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select aemmah.uid() is not null and (
    (aemmah.claims() ->> 'email' = 'admin@aemmah.com' and coalesce((aemmah.claims() ->> 'email_verified')::boolean, false))
    or exists (select 1 from public.admins a where a.uid = aemmah.uid())
  )
$$;

create function aemmah.my_role() returns text
language sql stable security definer set search_path = '' as $$
  select u.role from public.users u where u.uid = aemmah.uid()
$$;

create function aemmah.has_profile() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.users u where u.uid = aemmah.uid())
$$;

create function aemmah.is_verified_mosque() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.users u where u.uid = aemmah.uid() and u.role = 'mosque' and u.verified)
$$;

-- ---------------------------------------------------------------------------
-- Imams
-- ---------------------------------------------------------------------------
create table public.imams (
  id text primary key default aemmah.new_id(),
  owner_uid text not null,
  name text not null check (length(name) between 1 and 120),
  age integer not null default 0 check (age = 0 or age between 18 and 90),
  country text not null default '' check (length(country) <= 120),
  nationality text not null default '' check (length(nationality) <= 80),
  titles jsonb not null default '[]'::jsonb check (aemmah.json_list(titles, 8)),
  current_job text not null default '' check (length(current_job) <= 150),
  experiences jsonb not null default '[]'::jsonb check (aemmah.json_list(experiences, 30)),
  certificates jsonb not null default '[]'::jsonb check (aemmah.json_list(certificates, 30)),
  preferred_locations jsonb not null default '[]'::jsonb check (aemmah.json_list(preferred_locations, 30)),
  language_list jsonb not null default '[]'::jsonb check (aemmah.json_list(language_list, 20)),
  marital_status text not null default '' check (marital_status in ('', 'single', 'married', 'married_children')),
  khateeb jsonb check (khateeb is null or (
    jsonb_typeof(khateeb) = 'object'
    and khateeb - array['term', 'mode', 'regions', 'radiusKm', 'hasCar'] = '{}'::jsonb
    and coalesce(khateeb ->> 'term', 'both') in ('temporary', 'permanent', 'both')
    and coalesce(khateeb ->> 'mode', 'regions') in ('regions', 'radius')
    and length(coalesce(khateeb ->> 'regions', '')) <= 300
    and (not khateeb ? 'radiusKm' or (jsonb_typeof(khateeb -> 'radiusKm') = 'number' and (khateeb ->> 'radiusKm')::numeric between 0 and 500))
    and (not khateeb ? 'hasCar' or jsonb_typeof(khateeb -> 'hasCar') = 'boolean'))),
  lives_in_europe boolean not null default false,
  -- Public summary of the recitation sample; maintained from public.recitations by a trigger.
  recitation_meta jsonb check (recitation_meta is null or jsonb_typeof(recitation_meta) = 'object'),
  has_visa text not null default 'no' check (has_visa in ('yes', 'no')),
  visa_details text not null default '' check (length(visa_details) <= 500),
  has_certs text not null default 'no' check (has_certs in ('yes', 'no')),
  degree text not null default '' check (length(degree) <= 300),
  riwaya text not null default '' check (length(riwaya) <= 60),
  languages text not null default '' check (length(languages) <= 300),
  german_level text not null default '' check (length(german_level) <= 10),
  youtube_url text not null default '' check (length(youtube_url) <= 300),
  cv_text text not null default '' check (length(cv_text) <= 5000),
  availability_state text not null default 'available_now'
    check (availability_state in ('available_now', 'ramadan_only', 'busy_ramadan', 'paused')),
  ramadan_note text not null default '' check (length(ramadan_note) <= 300),
  available_after_date text not null default '' check (length(available_after_date) <= 100),
  -- Object in the public "photos" bucket, or null for the default avatar.
  photo_path text check (length(photo_path) <= 300),
  -- "privateDocs/{imamId}_{kind}" → public.private_docs.id (the format of the Firestore version).
  visa_file_path text check (length(visa_file_path) <= 200),
  visa_file_name text check (length(visa_file_name) <= 150),
  certs_file_path text check (length(certs_file_path) <= 200),
  certs_file_name text check (length(certs_file_name) <= 150),
  approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'rejected')),
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index imams_owner on public.imams (owner_uid);
create index imams_approved on public.imams (created_at desc) where approval_status = 'approved';

create function aemmah.is_approved_imam() returns boolean
language sql stable security definer set search_path = '' as $$
  select aemmah.my_role() = 'imam'
     and exists (select 1 from public.imams i where i.id = aemmah.uid() and i.approval_status = 'approved')
$$;

create function aemmah.owns_imam(p_imam_id text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.imams i where i.id = p_imam_id and i.owner_uid = aemmah.uid())
$$;

create function aemmah.imam_approved(p_imam_id text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.imams i where i.id = p_imam_id and i.approval_status = 'approved')
$$;

create table public.imam_contacts (
  imam_id text primary key references public.imams (id) on delete cascade,
  owner_uid text not null,
  phone text not null default '' check (length(phone) <= 40),
  whatsapp text not null default '' check (length(whatsapp) <= 40),
  email text not null default '' check (length(email) <= 200)
);
create index imam_contacts_owner on public.imam_contacts (owner_uid);

-- Visa and certificate documents: the file is in the private "private-docs" bucket.
create table public.private_docs (
  id text primary key,
  owner_uid text not null,
  imam_id text not null references public.imams (id) on delete cascade,
  kind text not null check (kind in ('visa', 'certs')),
  name text not null check (length(name) between 1 and 150),
  mime text not null check (mime in ('application/pdf', 'image/jpeg')),
  size integer not null check (size > 0 and size <= 2200000),
  storage_path text not null unique check (length(storage_path) <= 300),
  sha256 text,
  created_at timestamptz not null default now(),
  check (id = imam_id || '_' || kind)
);
create index private_docs_owner on public.private_docs (owner_uid);
create index private_docs_imam on public.private_docs (imam_id);

-- Recitation sample (MP3 in the private "recitations" bucket), readable according to the imam's choice.
create table public.recitations (
  imam_id text primary key references public.imams (id) on delete cascade,
  owner_uid text not null,
  kind text not null check (kind in ('fatiha', 'short_surah', 'passage')),
  title text not null default '' check (length(title) <= 120),
  duration_sec numeric not null check (duration_sec > 0 and duration_sec <= 61),
  visibility text not null check (visibility in ('public', 'members', 'mosques')),
  storage_path text not null unique check (length(storage_path) <= 300),
  size integer check (size > 0 and size <= 450000),
  sha256 text,
  created_at timestamptz not null default now()
);
create index recitations_owner on public.recitations (owner_uid);

-- ---------------------------------------------------------------------------
-- Mosques
-- ---------------------------------------------------------------------------
create table public.mosques (
  id text primary key default aemmah.new_id(),
  owner_uid text not null,
  mosque_name text not null check (length(mosque_name) between 1 and 150),
  legal_name text not null default '' check (length(legal_name) <= 200),
  country text not null check (length(country) between 1 and 100),
  city text not null check (length(city) between 1 and 100),
  full_address text not null default '' check (length(full_address) <= 300),
  looking_type text not null default '' check (length(looking_type) <= 150),
  riwaya_required text not null default '' check (length(riwaya_required) <= 60),
  active_state text not null default 'active' check (active_state in ('active', 'closed')),
  requirements jsonb not null default '[]'::jsonb check (aemmah.json_list(requirements, 20)),
  details text not null default '' check (length(details) <= 5000),
  salary_and_benefits text not null default '' check (length(salary_and_benefits) <= 500),
  housing_provided boolean not null default false,
  photo_path text check (length(photo_path) <= 300),
  approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'rejected')),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index mosques_owner on public.mosques (owner_uid);
create index mosques_approved on public.mosques (created_at desc) where approval_status = 'approved';
create index mosques_approved_at on public.mosques (approved_at) where approved_at is not null;

create function aemmah.owns_mosque(p_mosque_id text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.mosques m where m.id = p_mosque_id and m.owner_uid = aemmah.uid())
$$;

create table public.mosque_contacts (
  mosque_id text primary key references public.mosques (id) on delete cascade,
  owner_uid text not null,
  contact_person text not null default '' check (length(contact_person) <= 120),
  phone text not null default '' check (length(phone) <= 40),
  whatsapp text not null default '' check (length(whatsapp) <= 40),
  email text not null default '' check (length(email) <= 200)
);
create index mosque_contacts_owner on public.mosque_contacts (owner_uid);

-- ---------------------------------------------------------------------------
-- Applications, messages, reports, feedback
-- ---------------------------------------------------------------------------
-- id = "{mosqueId}_{imamUid}": one application per imam and mosque. Kept when the mosque is deleted (as before).
create table public.applications (
  id text primary key,
  mosque_id text not null,
  mosque_owner_uid text not null,
  mosque_name text not null default '' check (length(mosque_name) <= 150),
  imam_id text not null,
  imam_uid text not null,
  imam_name text not null default '' check (length(imam_name) <= 120),
  imam_country text not null default '' check (length(imam_country) <= 120),
  imam_riwaya text not null default '' check (length(imam_riwaya) <= 60),
  applied_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'interview_scheduled', 'declined')),
  note text not null default '' check (length(note) <= 2000),
  check (id = mosque_id || '_' || imam_uid)
);
create index applications_imam on public.applications (imam_uid);
create index applications_mosque_owner on public.applications (mosque_owner_uid);

-- receiver_uid / participants may be 'admin' (ADMIN_INBOX): the platform's inbox.
create table public.messages (
  id text primary key default aemmah.new_id(),
  participants text[] not null check (cardinality(participants) = 2),
  sender_uid text not null,
  sender_type text not null check (sender_type in ('imam', 'mosque', 'admin')),
  sender_name text not null default '' check (length(sender_name) <= 150),
  receiver_uid text not null,
  receiver_type text not null check (receiver_type in ('imam', 'mosque', 'admin')),
  receiver_name text not null default '' check (length(receiver_name) <= 150),
  subject text not null check (length(subject) between 1 and 200),
  content text not null check (length(content) between 1 and 5000),
  sent_at timestamptz not null default now(),
  is_read boolean not null default false,
  read_at timestamptz,
  category text not null check (category in ('interview', 'application', 'admin_alert', 'direct_inquiry')),
  related_mosque_id text,
  related_imam_id text
);
create index messages_participants on public.messages using gin (participants);
create index messages_receiver on public.messages (receiver_uid);
create index messages_sent_at on public.messages (sent_at desc);

create table public.reports (
  id text primary key default aemmah.new_id(),
  target_type text not null check (target_type in ('imam', 'mosque', 'post', 'comment')),
  target_id text not null check (length(target_id) <= 300),
  target_name text not null default '' check (length(target_name) <= 200),
  reason text not null check (length(reason) between 1 and 300),
  details text not null default '' check (length(details) <= 2000),
  reporter_uid text not null,
  reporter_role text not null default '' check (length(reporter_role) <= 20),
  reported_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'reviewed'))
);
create index reports_reported_at on public.reports (reported_at desc);

create table public.feedback (
  id text primary key default aemmah.new_id(),
  kind text not null check (kind in ('message', 'suggestion', 'problem')),
  name text not null default '' check (length(name) <= 120),
  email text not null default '' check (length(email) <= 200),
  message text not null check (length(message) between 10 and 3000),
  sender_uid text,
  created_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'handled'))
);
create index feedback_created_at on public.feedback (created_at);

-- ---------------------------------------------------------------------------
-- Testimonials
-- ---------------------------------------------------------------------------
create table public.testimonials (
  id text primary key default aemmah.new_id(),
  name text not null check (length(name) between 1 and 80),
  role text not null check (role in ('imam', 'mosque', 'visitor')),
  bio text not null default '' check (length(bio) <= 120),
  city text not null default '' check (length(city) <= 80),
  idea text not null default '' check (length(idea) <= 600),
  design text not null default '' check (length(design) <= 600),
  suggestions text not null default '' check (length(suggestions) <= 600),
  text text check (length(text) <= 800),
  created_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  pinned boolean not null default false,
  uid text,
  edited_at timestamptz
);
create index testimonials_approved on public.testimonials (created_at desc) where status = 'approved';

-- Private e-mail / phone left with an opinion: admins only.
create table public.testimonial_contacts (
  testimonial_id text primary key references public.testimonials (id) on delete cascade,
  contact text not null check (length(contact) between 1 and 120),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Community «ملتقى الأئمة»
-- ---------------------------------------------------------------------------
create table public.community_settings (
  id text primary key check (id = 'main'),
  posting_enabled boolean not null default true,
  categories jsonb check (categories is null or jsonb_typeof(categories) = 'array'),
  library_categories jsonb check (library_categories is null or jsonb_typeof(library_categories) = 'array'),
  templates jsonb check (templates is null or jsonb_typeof(templates) = 'object'),
  -- Other settings (e.g. hadithEmbedUrl), returned as they are.
  extra jsonb not null default '{}'::jsonb check (jsonb_typeof(extra) = 'object')
);

create function aemmah.is_community_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select aemmah.is_admin() or aemmah.my_role() = 'imam'
$$;

create function aemmah.can_react() returns boolean
language sql stable security definer set search_path = '' as $$
  select aemmah.is_admin() or aemmah.is_approved_imam()
$$;

create function aemmah.can_contribute() returns boolean
language sql stable security definer set search_path = '' as $$
  select aemmah.is_admin() or (
    aemmah.is_approved_imam()
    and coalesce((select s.posting_enabled from public.community_settings s where s.id = 'main'), true)
  )
$$;

create table public.posts (
  id text primary key default aemmah.new_id(),
  author_uid text not null,
  author_name text not null default '' check (length(author_name) <= 150),
  author_imam_id text not null default '' check (length(author_imam_id) <= 128),
  type text not null check (type in ('khutba', 'article', 'question', 'field', 'poll', 'event')),
  category text not null default '' check (length(category) <= 60),
  title text not null check (length(title) between 1 and 200),
  body text not null default '' check (length(body) <= 60000),
  -- media ids (public.media) and {id, name, size} of public.files.
  images jsonb not null default '[]'::jsonb check (aemmah.json_list(images, 6)),
  files jsonb not null default '[]'::jsonb check (aemmah.json_list(files, 3)),
  poll jsonb check (poll is null or (jsonb_typeof(poll) = 'object' and jsonb_typeof(poll -> 'options') = 'array'
    and jsonb_array_length(poll -> 'options') between 2 and 6)),
  poll_counts jsonb not null default '[]'::jsonb check (aemmah.json_list(poll_counts, 6)),
  status text not null default 'draft' check (status in ('draft', 'published')),
  pinned boolean not null default false,
  in_library boolean not null default false,
  library_category text not null default '' check (length(library_category) <= 60),
  like_count integer not null default 0,
  dislike_count integer not null default 0,
  comment_count integer not null default 0,
  last_comment_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
create index posts_published on public.posts (created_at desc) where status = 'published';
create index posts_author on public.posts (author_uid);

create table public.post_votes (
  post_id text not null references public.posts (id) on delete cascade,
  uid text not null,
  value smallint not null check (value in (1, -1)),
  primary key (post_id, uid)
);
create index post_votes_uid on public.post_votes (uid);

create table public.post_poll_votes (
  post_id text not null references public.posts (id) on delete cascade,
  uid text not null,
  option smallint not null check (option between 0 and 5),
  primary key (post_id, uid)
);
create index post_poll_votes_uid on public.post_poll_votes (uid);

create table public.post_comments (
  id text primary key default aemmah.new_id(),
  post_id text not null references public.posts (id) on delete cascade,
  author_uid text not null,
  author_name text not null default '' check (length(author_name) <= 150),
  author_imam_id text not null default '' check (length(author_imam_id) <= 128),
  body text not null check (length(body) between 1 and 3000),
  parent_id text not null default '' check (length(parent_id) <= 128),
  created_at timestamptz not null default now()
);
create index post_comments_post on public.post_comments (post_id, created_at);
create index post_comments_author on public.post_comments (author_uid);

-- Post images (bucket "community", images/...) and PDF attachments (files/...).
create table public.media (
  id text primary key default aemmah.new_id(),
  owner_uid text not null,
  storage_path text not null unique check (length(storage_path) <= 300),
  mime text not null default 'image/jpeg' check (mime in ('image/jpeg', 'image/png', 'image/webp')),
  size integer check (size > 0 and size <= 600000),
  sha256 text,
  created_at timestamptz not null default now()
);
create index media_owner on public.media (owner_uid);

create table public.files (
  id text primary key default aemmah.new_id(),
  owner_uid text not null,
  name text not null check (length(name) between 1 and 150),
  size integer not null check (size > 0 and size <= 2097152),
  mime text not null default 'application/pdf' check (mime = 'application/pdf'),
  storage_path text not null unique check (length(storage_path) <= 300),
  sha256 text,
  created_at timestamptz not null default now()
);
create index files_owner on public.files (owner_uid);

create table public.saved_posts (
  uid text not null,
  post_id text not null references public.posts (id) on delete cascade,
  saved_at timestamptz not null default now(),
  folder text not null default '' check (length(folder) <= 60),
  primary key (uid, post_id)
);
create index saved_posts_post on public.saved_posts (post_id);

create table public.notifications (
  id text primary key default aemmah.new_id(),
  uid text not null,
  type text not null check (type in ('comment', 'reply')),
  post_id text not null check (length(post_id) <= 128),
  post_title text not null default '' check (length(post_title) <= 200),
  from_uid text not null,
  from_name text not null default '' check (length(from_name) <= 150),
  created_at timestamptz not null default now(),
  read boolean not null default false
);
create index notifications_uid on public.notifications (uid, created_at desc);
create index notifications_unread on public.notifications (uid) where not read;

-- ---------------------------------------------------------------------------
-- Statistics, home page
-- ---------------------------------------------------------------------------
-- One row per opening of the site / per first visit of a consenting browser. Only the server time.
create table public.visits (
  id text primary key default aemmah.new_id(),
  at timestamptz not null default now()
);
create index visits_at on public.visits (at);
create table public.visitors (
  id text primary key default aemmah.new_id(),
  at timestamptz not null default now()
);
create index visitors_at on public.visitors (at);

-- "{imam|mosque}_{id}" → how often the card was opened / the recitation played.
create table public.profile_stats (
  id text primary key check (id ~ '^(imam|mosque)_[A-Za-z0-9_-]{1,80}$'),
  views integer not null default 0 check (views >= 0),
  plays integer not null default 0 check (plays >= 0)
);

create table public.announcements (
  id text primary key default aemmah.new_id(),
  chip text not null default '' check (length(chip) <= 40),
  title text not null check (length(title) between 1 and 80),
  text text not null default '' check (length(text) <= 220),
  cta text not null default '' check (length(cta) <= 30),
  target text not null check (target in ('imams', 'mosques', 'community', 'imam-register', 'mosque-add', 'contact', 'url', 'none')),
  url text not null default '' check (length(url) <= 300 and (target <> 'url' or url ~ '^https://.+')),
  image_path text check (length(image_path) <= 300),
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.site_settings (
  id text primary key check (id = 'home'),
  show_default_slides boolean not null default true
);

-- ---------------------------------------------------------------------------
-- State of the scheduled jobs (service role only: RLS on, no policies, no grants to the website)
-- ---------------------------------------------------------------------------
create table public.job_state (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table public.welcomes (
  id text primary key,
  kind text check (kind in ('imam', 'mosque')),
  owner_uid text,
  name text,
  sent_at timestamptz,
  email text check (email in ('pending', 'sent', 'none')),
  email_id text,
  emailed_at timestamptz
);
create index welcomes_pending on public.welcomes (id) where email = 'pending';
create table public.feedback_emails (
  id text primary key,
  resend_id text,
  sent_at timestamptz
);
create table public.mosque_announcements (
  id text primary key,
  mosque_name text,
  sent_at timestamptz,
  imams integer,
  email text check (email in ('pending', 'sent', 'none')),
  emailed_to jsonb not null default '[]'::jsonb,
  emailed_at timestamptz,
  data jsonb not null default '{}'::jsonb
);

-- ---------------------------------------------------------------------------
-- Guard triggers: what each kind of user may change (firestore.rules changedKeys()), server times, counters
-- ---------------------------------------------------------------------------
create function aemmah.forbid(msg text) returns void
language plpgsql set search_path = '' as $$
begin
  raise exception '%', msg using errcode = '42501';
end $$;

create function aemmah.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  if aemmah.is_client() then new.updated_at := now(); end if;
  return new;
end $$;

create function aemmah.guard_users() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not aemmah.is_client() then return new; end if;
  if tg_op = 'INSERT' then
    if new.uid is distinct from aemmah.uid() or new.role not in ('imam', 'mosque') or new.verified then
      perform aemmah.forbid('users: invalid new account');
    end if;
    if length(new.display_name) = 0 then perform aemmah.forbid('users: name required'); end if;
    new.created_at := now();
    new.privacy_accepted_at := case when new.privacy_accepted_at is not null then now() end;
    new.legacy := '{}'::jsonb;
    return new;
  end if;
  if new.uid is distinct from old.uid or new.role is distinct from old.role or new.created_at is distinct from old.created_at
     or new.legacy is distinct from old.legacy then
    perform aemmah.forbid('users: protected field');
  end if;
  if old.uid = aemmah.uid() then
    -- The owner may only drop «verified» (an admin sets it, through a mosque approval).
    if new.verified and not old.verified and not aemmah.is_admin() then perform aemmah.forbid('users: verified'); end if;
    if length(new.display_name) = 0 then perform aemmah.forbid('users: name required'); end if;
  elsif aemmah.is_admin() then
    -- Admins may only change «verified» of other accounts.
    if (to_jsonb(new) - 'verified' - 'updated_at') is distinct from (to_jsonb(old) - 'verified' - 'updated_at') then
      perform aemmah.forbid('users: admins only change verified');
    end if;
  else
    perform aemmah.forbid('users: not allowed');
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger guard before insert or update on public.users for each row execute function aemmah.guard_users();

create function aemmah.guard_imams() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not aemmah.is_client() then return new; end if;
  if tg_op = 'INSERT' then
    new.created_at := now();
    new.updated_at := now();
    new.recitation_meta := null;
    if not aemmah.is_admin() and (new.approval_status <> 'pending' or new.is_verified) then
      perform aemmah.forbid('imams: a new profile is pending');
    end if;
    return new;
  end if;
  if new.id is distinct from old.id or new.owner_uid is distinct from old.owner_uid or new.created_at is distinct from old.created_at then
    perform aemmah.forbid('imams: protected field');
  end if;
  if not aemmah.is_admin() and (new.approval_status is distinct from old.approval_status or new.is_verified is distinct from old.is_verified) then
    perform aemmah.forbid('imams: approval is set by the administration');
  end if;
  -- The recitation summary follows public.recitations (trigger below).
  new.recitation_meta := old.recitation_meta;
  new.updated_at := now();
  return new;
end $$;
create trigger guard before insert or update on public.imams for each row execute function aemmah.guard_imams();

create function aemmah.guard_owned() returns trigger
language plpgsql set search_path = '' as $$
begin
  if aemmah.is_client() and tg_op = 'UPDATE' and new.owner_uid is distinct from old.owner_uid and not aemmah.is_admin() then
    perform aemmah.forbid(tg_table_name || ': owner');
  end if;
  return new;
end $$;
create trigger guard before update on public.imam_contacts for each row execute function aemmah.guard_owned();
create trigger guard before update on public.mosque_contacts for each row execute function aemmah.guard_owned();

create function aemmah.guard_files() returns trigger
language plpgsql set search_path = '' as $$
begin
  -- A replaced document or recitation counts as new (createdAt was reset by the Firestore version too).
  if not aemmah.is_client() then return new; end if;
  if tg_op = 'UPDATE' and new.owner_uid is distinct from old.owner_uid and not aemmah.is_admin() then
    perform aemmah.forbid(tg_table_name || ': owner');
  end if;
  new.created_at := now();
  return new;
end $$;
create trigger guard before insert or update on public.private_docs for each row execute function aemmah.guard_files();
create trigger guard before insert or update on public.recitations for each row execute function aemmah.guard_files();

-- imams.recitation_meta = the public part of the recitation (kind, title, durationSec, visibility, createdAt).
create function aemmah.sync_recitation_meta() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if aemmah.importing() then return null; end if;
  if tg_op = 'DELETE' then
    update public.imams set recitation_meta = null, updated_at = case when aemmah.is_client() then now() else updated_at end
     where id = old.imam_id;
    return old;
  end if;
  update public.imams set
    recitation_meta = jsonb_build_object(
      'kind', new.kind, 'title', new.title, 'durationSec', new.duration_sec, 'visibility', new.visibility,
      'createdAt', to_char(new.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')),
    updated_at = case when aemmah.is_client() then now() else updated_at end
  where id = new.imam_id;
  return new;
end $$;
create trigger sync_meta after insert or update or delete on public.recitations
  for each row execute function aemmah.sync_recitation_meta();

create function aemmah.guard_mosques() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not aemmah.is_client() then return new; end if;
  if tg_op = 'INSERT' then
    new.created_at := now();
    new.updated_at := now();
    if aemmah.is_admin() then
      new.approved_at := case when new.approval_status = 'approved' then now() end;
    elsif new.approval_status <> 'pending' or new.approved_at is not null then
      perform aemmah.forbid('mosques: a new ad is pending');
    end if;
    return new;
  end if;
  if new.id is distinct from old.id or new.owner_uid is distinct from old.owner_uid or new.created_at is distinct from old.created_at then
    perform aemmah.forbid('mosques: protected field');
  end if;
  if aemmah.is_admin() then
    -- First approval date; the hourly job announces new mosques from it.
    if new.approval_status = 'approved' and old.approved_at is null then new.approved_at := now();
    else new.approved_at := old.approved_at; end if;
  elsif new.approval_status is distinct from old.approval_status or new.approved_at is distinct from old.approved_at then
    perform aemmah.forbid('mosques: approval is set by the administration');
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger guard before insert or update on public.mosques for each row execute function aemmah.guard_mosques();

-- A mosque account is «verified» while it has an approved mosque (the admin's approval unlocks imam contacts).
create function aemmah.sync_owner_verified() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  owner text := case when tg_op = 'DELETE' then old.owner_uid else new.owner_uid end;
begin
  if aemmah.importing() then return null; end if;
  if tg_op <> 'DELETE' and new.approval_status = 'approved' and (tg_op = 'INSERT' or old.approval_status <> 'approved') then
    -- As before: an admin approving their own ad does not verify their own account.
    if not aemmah.is_client() or owner is distinct from aemmah.uid() then
      update public.users set verified = true where uid = owner and not verified;
    end if;
  elsif (tg_op = 'DELETE' and old.approval_status = 'approved') or (tg_op = 'UPDATE' and old.approval_status = 'approved' and new.approval_status <> 'approved') then
    if not exists (select 1 from public.mosques m where m.owner_uid = owner and m.approval_status = 'approved') then
      update public.users set verified = false where uid = owner and verified;
    end if;
  end if;
  return null;
end $$;
create trigger sync_verified after insert or update of approval_status or delete on public.mosques
  for each row execute function aemmah.sync_owner_verified();

create function aemmah.guard_applications() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not aemmah.is_client() then return new; end if;
  if tg_op = 'INSERT' then new.applied_at := now(); return new; end if;
  if not aemmah.is_admin() and (to_jsonb(new) - 'status') is distinct from (to_jsonb(old) - 'status') then
    perform aemmah.forbid('applications: only the status may change');
  end if;
  return new;
end $$;
create trigger guard before insert or update on public.applications for each row execute function aemmah.guard_applications();

create function aemmah.guard_messages() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not aemmah.is_client() then return new; end if;
  if tg_op = 'INSERT' then
    new.sent_at := now();
    new.is_read := false;
    new.read_at := null;
    return new;
  end if;
  if (to_jsonb(new) - 'is_read' - 'read_at') is distinct from (to_jsonb(old) - 'is_read' - 'read_at') or not new.is_read then
    perform aemmah.forbid('messages: only the receiver marks a message as read');
  end if;
  return new;
end $$;
create trigger guard before insert or update on public.messages for each row execute function aemmah.guard_messages();

create function aemmah.guard_simple_insert() returns trigger
language plpgsql set search_path = '' as $$
begin
  -- Server time for rows the website creates (reports, feedback, testimonials, comments, media, files, saved).
  if aemmah.is_client() then
    case tg_table_name
      when 'reports' then new := jsonb_populate_record(new, jsonb_build_object('reported_at', now(), 'status', 'pending'));
      when 'feedback' then new := jsonb_populate_record(new, jsonb_build_object('created_at', now(), 'status', 'new'));
      when 'testimonials' then new := jsonb_populate_record(new, jsonb_build_object('created_at', now(), 'status', 'pending', 'pinned', false, 'edited_at', null, 'text', null));
      when 'saved_posts' then new := jsonb_populate_record(new, jsonb_build_object('saved_at', now()));
      when 'visits', 'visitors' then new := jsonb_populate_record(new, jsonb_build_object('at', now()));
      else new := jsonb_populate_record(new, jsonb_build_object('created_at', now()));
    end case;
  end if;
  return new;
end $$;
create trigger server_time before insert on public.reports for each row execute function aemmah.guard_simple_insert();
create trigger server_time before insert on public.feedback for each row execute function aemmah.guard_simple_insert();
create trigger server_time before insert on public.testimonials for each row execute function aemmah.guard_simple_insert();
create trigger server_time before insert on public.post_comments for each row execute function aemmah.guard_simple_insert();
create trigger server_time before insert on public.media for each row execute function aemmah.guard_simple_insert();
create trigger server_time before insert on public.files for each row execute function aemmah.guard_simple_insert();
create trigger server_time before insert on public.saved_posts for each row execute function aemmah.guard_simple_insert();
create trigger server_time before insert on public.visits for each row execute function aemmah.guard_simple_insert();
create trigger server_time before insert on public.visitors for each row execute function aemmah.guard_simple_insert();

create function aemmah.guard_column_updates() returns trigger
language plpgsql set search_path = '' as $$
declare
  allowed text[] := tg_argv::text[];
begin
  if aemmah.is_client() and (to_jsonb(new) - allowed) is distinct from (to_jsonb(old) - allowed) then
    perform aemmah.forbid(tg_table_name || ': field may not change');
  end if;
  return new;
end $$;
create trigger guard before update on public.reports for each row execute function aemmah.guard_column_updates('status');
create trigger guard before update on public.feedback for each row execute function aemmah.guard_column_updates('status');
create trigger guard before update on public.notifications for each row execute function aemmah.guard_column_updates('read');
create trigger guard before update on public.testimonials for each row execute function aemmah.guard_column_updates(
  'status', 'pinned', 'name', 'role', 'bio', 'city', 'idea', 'design', 'suggestions', 'text', 'edited_at');
create trigger guard before update on public.saved_posts for each row execute function aemmah.guard_column_updates('saved_at', 'folder');

create function aemmah.guard_testimonial_edit() returns trigger
language plpgsql set search_path = '' as $$
begin
  if aemmah.is_client() and (new.name, new.role, new.bio, new.city, new.idea, new.design, new.suggestions, new.text)
     is distinct from (old.name, old.role, old.bio, old.city, old.idea, old.design, old.suggestions, old.text) then
    new.edited_at := now();
  end if;
  return new;
end $$;
create trigger edited_at before update on public.testimonials for each row execute function aemmah.guard_testimonial_edit();

create function aemmah.guard_posts() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not aemmah.is_client() then return new; end if;
  if tg_op = 'INSERT' then
    -- New posts start without moderation flags or reactions, whoever writes them.
    new.pinned := false; new.in_library := false; new.library_category := '';
    new.like_count := 0; new.dislike_count := 0; new.comment_count := 0; new.last_comment_id := '';
    new.poll_counts := coalesce((select jsonb_agg(0) from jsonb_array_elements(new.poll -> 'options')), '[]'::jsonb);
    new.created_at := now(); new.updated_at := now();
    new.published_at := case when new.status = 'published' then now() end;
    return new;
  end if;
  -- Reaction and comment counters follow post_votes / post_poll_votes / post_comments (triggers below, which
  -- run as the table owner and so are not checked here).
  if (new.like_count, new.dislike_count, new.comment_count, new.last_comment_id)
     is distinct from (old.like_count, old.dislike_count, old.comment_count, old.last_comment_id) then
    perform aemmah.forbid('posts: counters');
  end if;
  if new.author_uid is distinct from old.author_uid or new.created_at is distinct from old.created_at then
    perform aemmah.forbid('posts: protected field');
  end if;
  if not aemmah.is_admin() and (new.author_imam_id, new.pinned, new.in_library, new.library_category)
     is distinct from (old.author_imam_id, old.pinned, old.in_library, old.library_category) then
    perform aemmah.forbid('posts: moderation is for admins');
  end if;
  -- Poll totals restart only when the options change (the votes go too, after the update).
  if new.poll is distinct from old.poll then
    new.poll_counts := coalesce((select jsonb_agg(0) from jsonb_array_elements(new.poll -> 'options')), '[]'::jsonb);
  elsif new.poll_counts is distinct from old.poll_counts then
    perform aemmah.forbid('posts: counters');
  end if;
  -- First publication date; a draft has none.
  if new.status = 'draft' then new.published_at := null;
  else new.published_at := coalesce(old.published_at, now()); end if;
  new.updated_at := now();
  return new;
end $$;
create trigger guard before insert or update on public.posts for each row execute function aemmah.guard_posts();

create function aemmah.reset_poll_votes() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.post_poll_votes where post_id = new.id;
  return null;
end $$;
create trigger reset_poll_votes after update of poll on public.posts
  for each row when (new.poll is distinct from old.poll) execute function aemmah.reset_poll_votes();

-- Like / dislike counters move exactly as the vote rows change (the row lock on the post serializes voters).
create function aemmah.count_votes() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  likes int := 0;
  dislikes int := 0;
begin
  if aemmah.importing() then return null; end if;
  if tg_op in ('UPDATE', 'DELETE') then
    likes := likes - (old.value = 1)::int;
    dislikes := dislikes - (old.value = -1)::int;
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    likes := likes + (new.value = 1)::int;
    dislikes := dislikes + (new.value = -1)::int;
  end if;
  update public.posts set like_count = greatest(0, like_count + likes), dislike_count = greatest(0, dislike_count + dislikes)
   where id = coalesce(new.post_id, old.post_id);
  return null;
end $$;
create trigger count_votes after insert or update or delete on public.post_votes for each row execute function aemmah.count_votes();

-- Anonymous poll totals, one per option.
create function aemmah.count_poll_votes() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if aemmah.importing() then return null; end if;
  if tg_op in ('UPDATE', 'DELETE') then
    update public.posts set poll_counts = jsonb_set(poll_counts, array[old.option::text],
      to_jsonb(greatest(0, coalesce((poll_counts ->> old.option)::int, 0) - 1)))
     where id = old.post_id and jsonb_array_length(poll_counts) > old.option;
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    update public.posts set poll_counts = jsonb_set(poll_counts, array[new.option::text],
      to_jsonb(coalesce((poll_counts ->> new.option)::int, 0) + 1))
     where id = new.post_id and jsonb_array_length(poll_counts) > new.option;
  end if;
  return null;
end $$;
create trigger count_poll_votes after insert or update or delete on public.post_poll_votes for each row execute function aemmah.count_poll_votes();

-- Comment counter, and a notification for the post author («comment») and the author of the answered comment
-- («reply»; one notification per person, as before).
create function aemmah.on_comment() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  p public.posts;
  parent_author text;
begin
  if aemmah.importing() then return null; end if;
  if tg_op = 'DELETE' then
    update public.posts set comment_count = greatest(0, comment_count - 1), last_comment_id = old.id where id = old.post_id;
    return null;
  end if;
  update public.posts set comment_count = comment_count + 1, last_comment_id = new.id where id = new.post_id returning * into p;
  if p.id is null then return null; end if;
  if new.parent_id <> '' then
    select c.author_uid into parent_author from public.post_comments c where c.id = new.parent_id and c.post_id = new.post_id;
  end if;
  if parent_author is not null and parent_author <> new.author_uid then
    insert into public.notifications (uid, type, post_id, post_title, from_uid, from_name)
    values (parent_author, 'reply', p.id, left(p.title, 200), new.author_uid, left(new.author_name, 150));
  end if;
  if p.author_uid <> new.author_uid and p.author_uid is distinct from parent_author then
    insert into public.notifications (uid, type, post_id, post_title, from_uid, from_name)
    values (p.author_uid, 'comment', p.id, left(p.title, 200), new.author_uid, left(new.author_name, 150));
  end if;
  return null;
end $$;
create trigger on_comment after insert or delete on public.post_comments for each row execute function aemmah.on_comment();

create trigger touch before update on public.announcements for each row execute function aemmah.touch_updated_at();
create function aemmah.guard_announcements() returns trigger
language plpgsql set search_path = '' as $$
begin
  if aemmah.is_client() then
    if tg_op = 'INSERT' then new.created_at := now(); else new.created_at := old.created_at; end if;
    new.updated_at := now();
  end if;
  return new;
end $$;
create trigger guard before insert or update on public.announcements for each row execute function aemmah.guard_announcements();

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['admins', 'users', 'imams', 'imam_contacts', 'private_docs', 'recitations', 'mosques',
    'mosque_contacts', 'applications', 'messages', 'reports', 'feedback', 'testimonials', 'testimonial_contacts',
    'community_settings', 'posts', 'post_votes', 'post_poll_votes', 'post_comments', 'media', 'files', 'saved_posts',
    'notifications', 'visits', 'visitors', 'profile_stats', 'announcements', 'site_settings', 'job_state', 'welcomes',
    'feedback_emails', 'mosque_announcements']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- admins: each admin sees their own row; managed in the SQL editor only.
grant select on public.admins to authenticated;
create policy own_row on public.admins for select to authenticated using (uid = (select aemmah.uid()));

-- users
grant select, insert, update, delete on public.users to authenticated;
create policy read on public.users for select to authenticated
  using (uid = (select aemmah.uid()) or (select aemmah.is_admin()));
create policy create_own on public.users for insert to authenticated
  with check (uid = (select aemmah.uid()) and role in ('imam', 'mosque') and not verified);
create policy update_own_or_admin on public.users for update to authenticated
  using (uid = (select aemmah.uid()) or (select aemmah.is_admin()))
  with check (uid = (select aemmah.uid()) or (select aemmah.is_admin()));
create policy delete_own_or_admin on public.users for delete to authenticated
  using (uid = (select aemmah.uid()) or (select aemmah.is_admin()));

-- imams: public once approved
grant select on public.imams to anon, authenticated;
grant insert, update, delete on public.imams to authenticated;
create policy read_approved on public.imams for select to anon, authenticated using (approval_status = 'approved');
create policy read_own on public.imams for select to authenticated
  using (owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()));
create policy create_own on public.imams for insert to authenticated
  with check ((select aemmah.is_admin())
    or ((select aemmah.my_role()) = 'imam' and id = (select aemmah.uid()) and owner_uid = (select aemmah.uid())
        and approval_status = 'pending' and not is_verified));
create policy update_own on public.imams for update to authenticated
  using (owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()))
  with check (owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()));
create policy delete_own on public.imams for delete to authenticated
  using (owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()));

-- imam contacts: owner, admins, verified mosques for approved imams
grant select, insert, update, delete on public.imam_contacts to authenticated;
create policy read on public.imam_contacts for select to authenticated
  using (owner_uid = (select aemmah.uid()) or (select aemmah.is_admin())
    or ((select aemmah.is_verified_mosque()) and aemmah.imam_approved(imam_id)));
create policy write_own on public.imam_contacts for insert to authenticated
  with check ((select aemmah.is_admin()) or (owner_uid = (select aemmah.uid()) and aemmah.owns_imam(imam_id)));
create policy update_own on public.imam_contacts for update to authenticated
  using ((select aemmah.is_admin()) or owner_uid = (select aemmah.uid()))
  with check ((select aemmah.is_admin()) or (owner_uid = (select aemmah.uid()) and aemmah.owns_imam(imam_id)));
create policy delete_own on public.imam_contacts for delete to authenticated
  using ((select aemmah.is_admin()) or owner_uid = (select aemmah.uid()));

-- private documents: owner and admins
grant select, insert, update, delete on public.private_docs to authenticated;
create policy read on public.private_docs for select to authenticated
  using (owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()));
create policy write_own on public.private_docs for insert to authenticated
  with check ((select aemmah.is_admin())
    or (owner_uid = (select aemmah.uid()) and (imam_id = (select aemmah.uid()) or aemmah.owns_imam(imam_id))));
create policy update_own on public.private_docs for update to authenticated
  using (owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()))
  with check ((select aemmah.is_admin())
    or (owner_uid = (select aemmah.uid()) and (imam_id = (select aemmah.uid()) or aemmah.owns_imam(imam_id))));
create policy delete_own on public.private_docs for delete to authenticated
  using (owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()));

-- recitations: by the imam's choice; owner and admins always
create function aemmah.can_hear(p_visibility text, p_owner text) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_visibility = 'public'
      or (p_visibility = 'members' and aemmah.has_profile())
      or (p_visibility = 'mosques' and aemmah.is_verified_mosque())
      or (aemmah.uid() is not null and p_owner = aemmah.uid())
      or aemmah.is_admin()
$$;
grant select on public.recitations to anon, authenticated;
grant insert, update, delete on public.recitations to authenticated;
create policy read on public.recitations for select to anon, authenticated using (aemmah.can_hear(visibility, owner_uid));
create policy write_own on public.recitations for insert to authenticated
  with check ((select aemmah.is_admin()) or (owner_uid = (select aemmah.uid()) and aemmah.owns_imam(imam_id)));
create policy update_own on public.recitations for update to authenticated
  using ((select aemmah.is_admin()) or owner_uid = (select aemmah.uid()))
  with check ((select aemmah.is_admin()) or (owner_uid = (select aemmah.uid()) and aemmah.owns_imam(imam_id)));
create policy delete_own on public.recitations for delete to authenticated
  using ((select aemmah.is_admin()) or owner_uid = (select aemmah.uid()));

-- mosques: public once approved
grant select on public.mosques to anon, authenticated;
grant insert, update, delete on public.mosques to authenticated;
create policy read_approved on public.mosques for select to anon, authenticated using (approval_status = 'approved');
create policy read_own on public.mosques for select to authenticated
  using (owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()));
create policy create_own on public.mosques for insert to authenticated
  with check ((select aemmah.is_admin())
    or ((select aemmah.my_role()) = 'mosque' and owner_uid = (select aemmah.uid()) and approval_status = 'pending'));
create policy update_own on public.mosques for update to authenticated
  using (owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()))
  with check (owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()));
create policy delete_own on public.mosques for delete to authenticated
  using (owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()));

-- mosque contacts: owner, admins, imams whose profile is approved
grant select, insert, update, delete on public.mosque_contacts to authenticated;
create policy read on public.mosque_contacts for select to authenticated
  using (owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()) or (select aemmah.is_approved_imam()));
create policy write_own on public.mosque_contacts for insert to authenticated
  with check ((select aemmah.is_admin()) or (owner_uid = (select aemmah.uid()) and aemmah.owns_mosque(mosque_id)));
create policy update_own on public.mosque_contacts for update to authenticated
  using ((select aemmah.is_admin()) or owner_uid = (select aemmah.uid()))
  with check ((select aemmah.is_admin()) or (owner_uid = (select aemmah.uid()) and aemmah.owns_mosque(mosque_id)));
create policy delete_own on public.mosque_contacts for delete to authenticated
  using ((select aemmah.is_admin()) or owner_uid = (select aemmah.uid()));

-- applications
create function aemmah.can_apply(p_mosque_id text, p_mosque_owner text) returns boolean
language sql stable security definer set search_path = '' as $$
  select aemmah.my_role() = 'imam'
     and aemmah.imam_approved(aemmah.uid())
     and exists (select 1 from public.mosques m where m.id = p_mosque_id and m.owner_uid = p_mosque_owner and m.approval_status = 'approved')
$$;
grant select, insert, update, delete on public.applications to authenticated;
create policy read on public.applications for select to authenticated
  using (imam_uid = (select aemmah.uid()) or mosque_owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()));
create policy apply on public.applications for insert to authenticated
  with check (imam_uid = (select aemmah.uid()) and imam_id = (select aemmah.uid()) and status = 'pending'
    and aemmah.can_apply(mosque_id, mosque_owner_uid));
create policy set_status on public.applications for update to authenticated
  using (mosque_owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()))
  with check (mosque_owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()));
create policy remove on public.applications for delete to authenticated
  using (imam_uid = (select aemmah.uid()) or mosque_owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()));

-- messages: the two participants; admins read all conversations (users are told so)
grant select, insert, update, delete on public.messages to authenticated;
create policy read on public.messages for select to authenticated
  using ((select aemmah.uid()) = any (participants) or (select aemmah.is_admin()));
create policy send on public.messages for insert to authenticated
  with check (sender_uid = (select aemmah.uid())
    and participants = array[(select aemmah.uid()), receiver_uid]
    and receiver_uid <> (select aemmah.uid())
    and not is_read
    and ((sender_type = 'admin' and (select aemmah.is_admin()))
      or (sender_type <> 'admin' and sender_type = (select aemmah.my_role()))));
create policy mark_read on public.messages for update to authenticated
  using (receiver_uid = (select aemmah.uid()) or (receiver_uid = 'admin' and (select aemmah.is_admin())))
  with check (receiver_uid = (select aemmah.uid()) or (receiver_uid = 'admin' and (select aemmah.is_admin())));
create policy remove on public.messages for delete to authenticated
  using ((select aemmah.uid()) = any (participants) or (receiver_uid = 'admin' and (select aemmah.is_admin())));

-- reports: written by members, read by admins
grant insert, select, update, delete on public.reports to authenticated;
create policy create_report on public.reports for insert to authenticated
  with check (reporter_uid = (select aemmah.uid()) and status = 'pending');
create policy admin_all on public.reports for all to authenticated
  using ((select aemmah.is_admin())) with check ((select aemmah.is_admin()));

-- feedback: anyone may send; admins read
grant insert on public.feedback to anon, authenticated;
grant select, update, delete on public.feedback to authenticated;
create policy send on public.feedback for insert to anon, authenticated
  with check (status = 'new' and (sender_uid is null or sender_uid = (select aemmah.uid())));
create policy admin_read on public.feedback for select to authenticated using ((select aemmah.is_admin()));
create policy admin_update on public.feedback for update to authenticated
  using ((select aemmah.is_admin())) with check ((select aemmah.is_admin()));
create policy admin_delete on public.feedback for delete to authenticated using ((select aemmah.is_admin()));

-- testimonials: anyone may send (pending); approved ones are public
grant select, insert on public.testimonials to anon, authenticated;
grant update, delete on public.testimonials to authenticated;
create policy read_approved on public.testimonials for select to anon, authenticated
  using (status = 'approved' or (select aemmah.is_admin()));
create policy send on public.testimonials for insert to anon, authenticated
  with check (status = 'pending' and not pinned and (uid is null or uid = (select aemmah.uid()))
    and (length(idea) >= 10 or length(design) >= 10 or length(suggestions) >= 10));
create policy admin_update on public.testimonials for update to authenticated
  using ((select aemmah.is_admin())) with check ((select aemmah.is_admin()));
create policy admin_delete on public.testimonials for delete to authenticated using ((select aemmah.is_admin()));

grant select, delete on public.testimonial_contacts to authenticated;
create policy admin_read on public.testimonial_contacts for select to authenticated using ((select aemmah.is_admin()));
create policy admin_delete on public.testimonial_contacts for delete to authenticated using ((select aemmah.is_admin()));

-- community settings
grant select, insert, update on public.community_settings to authenticated;
create policy members_read on public.community_settings for select to authenticated using ((select aemmah.is_community_member()));
create policy admin_insert on public.community_settings for insert to authenticated with check ((select aemmah.is_admin()));
create policy admin_update on public.community_settings for update to authenticated
  using ((select aemmah.is_admin())) with check ((select aemmah.is_admin()));

-- posts
grant select, insert, update, delete on public.posts to authenticated;
create policy read on public.posts for select to authenticated
  using ((select aemmah.is_community_member())
    and (status = 'published' or author_uid = (select aemmah.uid()) or (select aemmah.is_admin())));
create policy create_post on public.posts for insert to authenticated
  with check ((select aemmah.can_contribute()) and author_uid = (select aemmah.uid())
    and ((select aemmah.is_admin()) or author_imam_id = (select aemmah.uid())));
create policy edit on public.posts for update to authenticated
  using ((author_uid = (select aemmah.uid()) and (select aemmah.can_contribute())) or (select aemmah.is_admin()))
  with check ((author_uid = (select aemmah.uid()) and (select aemmah.can_contribute())) or (select aemmah.is_admin()));
create policy remove on public.posts for delete to authenticated
  using (author_uid = (select aemmah.uid()) or (select aemmah.is_admin()));

create function aemmah.post_published(p_post_id text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.posts p where p.id = p_post_id and p.status = 'published')
$$;
create function aemmah.poll_option_ok(p_post_id text, p_option int) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.posts p where p.id = p_post_id and p.status = 'published' and p.poll is not null
                 and p_option < jsonb_array_length(p.poll -> 'options'))
$$;

grant select, insert, update, delete on public.post_votes to authenticated;
create policy own_read on public.post_votes for select to authenticated using (uid = (select aemmah.uid()));
create policy own_vote on public.post_votes for insert to authenticated
  with check (uid = (select aemmah.uid()) and (select aemmah.can_react()) and aemmah.post_published(post_id));
create policy own_change on public.post_votes for update to authenticated
  using (uid = (select aemmah.uid()) and (select aemmah.can_react()))
  with check (uid = (select aemmah.uid()) and aemmah.post_published(post_id));
create policy own_remove on public.post_votes for delete to authenticated
  using (uid = (select aemmah.uid()) and (select aemmah.can_react()));

grant select, insert, update, delete on public.post_poll_votes to authenticated;
create policy own_read on public.post_poll_votes for select to authenticated using (uid = (select aemmah.uid()));
create policy own_vote on public.post_poll_votes for insert to authenticated
  with check (uid = (select aemmah.uid()) and (select aemmah.can_react()) and aemmah.poll_option_ok(post_id, option));
create policy own_change on public.post_poll_votes for update to authenticated
  using (uid = (select aemmah.uid()) and (select aemmah.can_react()))
  with check (uid = (select aemmah.uid()) and aemmah.poll_option_ok(post_id, option));
create policy own_remove on public.post_poll_votes for delete to authenticated
  using (uid = (select aemmah.uid()) and (select aemmah.can_react()));

grant select, insert, delete on public.post_comments to authenticated;
create policy members_read on public.post_comments for select to authenticated using ((select aemmah.is_community_member()));
create policy comment on public.post_comments for insert to authenticated
  with check ((select aemmah.can_contribute()) and author_uid = (select aemmah.uid())
    and ((select aemmah.is_admin()) or author_imam_id = (select aemmah.uid()))
    and aemmah.post_published(post_id));
create policy remove on public.post_comments for delete to authenticated
  using (author_uid = (select aemmah.uid()) or (select aemmah.is_admin()));

grant select, insert, delete on public.media, public.files to authenticated;
create policy members_read on public.media for select to authenticated using ((select aemmah.is_community_member()));
create policy upload on public.media for insert to authenticated
  with check ((select aemmah.can_contribute()) and owner_uid = (select aemmah.uid()));
create policy remove on public.media for delete to authenticated
  using (owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()));
create policy members_read on public.files for select to authenticated using ((select aemmah.is_community_member()));
create policy upload on public.files for insert to authenticated
  with check ((select aemmah.can_contribute()) and owner_uid = (select aemmah.uid()));
create policy remove on public.files for delete to authenticated
  using (owner_uid = (select aemmah.uid()) or (select aemmah.is_admin()));

grant select, insert, update, delete on public.saved_posts to authenticated;
create policy own_read on public.saved_posts for select to authenticated using (uid = (select aemmah.uid()));
create policy own_save on public.saved_posts for insert to authenticated
  with check (uid = (select aemmah.uid()) and (select aemmah.is_community_member()));
create policy own_update on public.saved_posts for update to authenticated
  using (uid = (select aemmah.uid())) with check (uid = (select aemmah.uid()) and (select aemmah.is_community_member()));
create policy own_remove on public.saved_posts for delete to authenticated using (uid = (select aemmah.uid()));

grant select, update, delete on public.notifications to authenticated;
create policy own_read on public.notifications for select to authenticated using (uid = (select aemmah.uid()));
create policy own_update on public.notifications for update to authenticated
  using (uid = (select aemmah.uid())) with check (uid = (select aemmah.uid()));
create policy own_remove on public.notifications for delete to authenticated using (uid = (select aemmah.uid()));

-- statistics
grant insert on public.visits, public.visitors to anon, authenticated;
grant select on public.visits, public.visitors to authenticated;
create policy count_visit on public.visits for insert to anon, authenticated with check (true);
create policy admin_read on public.visits for select to authenticated using ((select aemmah.is_admin()));
create policy count_visitor on public.visitors for insert to anon, authenticated with check (true);
create policy admin_read on public.visitors for select to authenticated using ((select aemmah.is_admin()));

grant select, delete on public.profile_stats to authenticated;
create policy admin_read on public.profile_stats for select to authenticated using ((select aemmah.is_admin()));
create policy admin_delete on public.profile_stats for delete to authenticated using ((select aemmah.is_admin()));

-- home page
grant select on public.announcements, public.site_settings to anon, authenticated;
grant insert, update, delete on public.announcements to authenticated;
grant insert, update on public.site_settings to authenticated;
create policy public_read on public.announcements for select to anon, authenticated using (true);
create policy admin_write on public.announcements for all to authenticated
  using ((select aemmah.is_admin())) with check ((select aemmah.is_admin()));
create policy public_read on public.site_settings for select to anon, authenticated using (true);
create policy admin_insert on public.site_settings for insert to authenticated with check ((select aemmah.is_admin()));
create policy admin_update on public.site_settings for update to authenticated
  using ((select aemmah.is_admin())) with check ((select aemmah.is_admin()));

-- ---------------------------------------------------------------------------
-- Functions called by the website (PostgREST /rpc)
-- ---------------------------------------------------------------------------
-- Saves an imam profile and its private contact in one transaction (as the Firestore batch did).
create function public.save_imam(p_id text, p_fields jsonb, p_contact jsonb, p_create boolean)
returns text
language plpgsql security invoker set search_path = '' as $$
declare
  me text := aemmah.uid();
  admin boolean := aemmah.is_admin();
  -- What a form may set; approval, owner, dates and the recitation summary are not taken from the request.
  doc jsonb := p_fields - array['id', 'owner_uid', 'approval_status', 'is_verified', 'recitation_meta', 'created_at', 'updated_at'];
  owner text;
  row_id text;
begin
  if me is null then perform aemmah.forbid('not signed in'); end if;
  if p_create then
    -- Self-registered imams: id = uid (one profile per account); an admin creates profiles with a new id.
    doc := doc || jsonb_build_object('id', case when admin then coalesce(p_id, aemmah.new_id()) else me end, 'owner_uid', me,
      'approval_status', case when admin then 'approved' else 'pending' end, 'is_verified', admin);
    execute format('insert into public.imams (%1$s) select %1$s from jsonb_populate_record(null::public.imams, $1) returning id, owner_uid',
      aemmah.json_columns('public.imams', doc)) into row_id, owner using doc;
  else
    execute format('update public.imams i set (%1$s) = (select %1$s from jsonb_populate_record(i, $1)) where i.id = $2 returning i.id, i.owner_uid',
      aemmah.json_columns('public.imams', doc || '{"updated_at": null}')) into row_id, owner using doc, p_id;
    if row_id is null then perform aemmah.forbid('imams: not found or not allowed'); end if;
  end if;
  insert into public.imam_contacts as c (imam_id, owner_uid, phone, whatsapp, email)
  values (row_id, owner, coalesce(p_contact ->> 'phone', ''), coalesce(p_contact ->> 'whatsapp', ''), coalesce(p_contact ->> 'email', ''))
  on conflict (imam_id) do update set phone = excluded.phone, whatsapp = excluded.whatsapp, email = excluded.email, owner_uid = excluded.owner_uid;
  return row_id;
end $$;

-- Saves a mosque ad and its contact in one transaction (p_id null = a new ad).
create function public.save_mosque(p_id text, p_fields jsonb, p_contact jsonb)
returns text
language plpgsql security invoker set search_path = '' as $$
declare
  me text := aemmah.uid();
  doc jsonb := p_fields - array['id', 'owner_uid', 'approval_status', 'approved_at', 'created_at', 'updated_at'];
  owner text;
  row_id text;
begin
  if me is null then perform aemmah.forbid('not signed in'); end if;
  if p_id is null then
    doc := doc || jsonb_build_object('id', aemmah.new_id(), 'owner_uid', me,
      'approval_status', case when aemmah.is_admin() then 'approved' else 'pending' end);
    execute format('insert into public.mosques (%1$s) select %1$s from jsonb_populate_record(null::public.mosques, $1) returning id, owner_uid',
      aemmah.json_columns('public.mosques', doc)) into row_id, owner using doc;
  else
    execute format('update public.mosques m set (%1$s) = (select %1$s from jsonb_populate_record(m, $1)) where m.id = $2 returning m.id, m.owner_uid',
      aemmah.json_columns('public.mosques', doc || '{"updated_at": null}')) into row_id, owner using doc, p_id;
    if row_id is null then perform aemmah.forbid('mosques: not found or not allowed'); end if;
  end if;
  insert into public.mosque_contacts (mosque_id, owner_uid, contact_person, phone, whatsapp, email)
  values (row_id, owner, coalesce(p_contact ->> 'contactPerson', ''), coalesce(p_contact ->> 'phone', ''),
          coalesce(p_contact ->> 'whatsapp', ''), coalesce(p_contact ->> 'email', ''))
  on conflict (mosque_id) do update set contact_person = excluded.contact_person, phone = excluded.phone,
    whatsapp = excluded.whatsapp, email = excluded.email, owner_uid = excluded.owner_uid;
  return row_id;
end $$;


-- «حذف حسابي», step 1: hide the imam profile and mosque ads, remember what to show again on restore.
create function public.request_account_deletion() returns void
language plpgsql security invoker set search_path = '' as $$
declare
  me text := aemmah.uid();
  previous text;
  closed jsonb;
begin
  if me is null then perform aemmah.forbid('not signed in'); end if;
  select availability_state into previous from public.imams where id = me;
  update public.imams set availability_state = 'paused' where id = me and availability_state <> 'paused';
  with c as (update public.mosques set active_state = 'closed' where owner_uid = me and active_state <> 'closed' returning id)
  select coalesce(jsonb_agg(id), '[]'::jsonb) into closed from c;
  update public.users set deletion_requested_at = now(),
    deletion_restore = jsonb_build_object('imamAvailability', case when previous is null or previous = 'paused' then null else previous end,
                                          'activeMosqueIds', closed)
  where uid = me;
end $$;

-- «استرجاع حسابي»: cancel the planned deletion and show the profile / ads again as they were.
create function public.cancel_account_deletion() returns void
language plpgsql security invoker set search_path = '' as $$
declare
  me text := aemmah.uid();
  r jsonb;
begin
  if me is null then perform aemmah.forbid('not signed in'); end if;
  select deletion_restore into r from public.users where uid = me;
  if r ->> 'imamAvailability' is not null then
    update public.imams set availability_state = r ->> 'imamAvailability' where id = me;
  end if;
  update public.mosques set active_state = 'active'
   where owner_uid = me and id in (select jsonb_array_elements_text(coalesce(r -> 'activeMosqueIds', '[]'::jsonb)));
  update public.users set deletion_requested_at = null, deletion_restore = null where uid = me;
end $$;

-- Everything of an account (as deleteMyData / the purge job removed it). Returns the Storage objects to delete
-- ([{bucket, path}]); the caller deletes them and then the Firebase account. Comments on others' posts stay.
create function aemmah.purge_user(p_uid text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  objects jsonb := '[]'::jsonb;
begin
  select objects || coalesce(jsonb_agg(jsonb_build_object('bucket', 'private-docs', 'path', storage_path)), '[]'::jsonb) into objects
    from public.private_docs where owner_uid = p_uid or imam_id = p_uid;
  select objects || coalesce(jsonb_agg(jsonb_build_object('bucket', 'recitations', 'path', storage_path)), '[]'::jsonb) into objects
    from public.recitations where imam_id = p_uid or owner_uid = p_uid;
  select objects || coalesce(jsonb_agg(jsonb_build_object('bucket', 'photos', 'path', photo_path)), '[]'::jsonb) into objects
    from public.imams where id = p_uid and photo_path is not null;
  select objects || coalesce(jsonb_agg(jsonb_build_object('bucket', 'photos', 'path', photo_path)), '[]'::jsonb) into objects
    from public.mosques where owner_uid = p_uid and photo_path is not null;
  select objects || coalesce(jsonb_agg(jsonb_build_object('bucket', 'community', 'path', m.storage_path)), '[]'::jsonb) into objects
    from public.media m where m.id in (select jsonb_array_elements_text(p.images) from public.posts p where p.author_uid = p_uid);
  select objects || coalesce(jsonb_agg(jsonb_build_object('bucket', 'community', 'path', f.storage_path)), '[]'::jsonb) into objects
    from public.files f where f.id in (select x ->> 'id' from public.posts p, jsonb_array_elements(p.files) x where p.author_uid = p_uid);

  delete from public.media m where m.id in (select jsonb_array_elements_text(p.images) from public.posts p where p.author_uid = p_uid);
  delete from public.files f where f.id in (select x ->> 'id' from public.posts p, jsonb_array_elements(p.files) x where p.author_uid = p_uid);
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
revoke all on function aemmah.purge_user(text) from public, anon, authenticated;
grant execute on function aemmah.purge_user(text) to service_role;

-- «احذف الآن»: the signed-in user removes their own data at once (the site then deletes the Firebase account).
create function public.delete_my_data() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me text := aemmah.uid();
begin
  if me is null then perform aemmah.forbid('not signed in'); end if;
  return aemmah.purge_user(me);
end $$;

-- Purge job (service role): accounts whose deletion was requested before the cutoff.
create function public.purge_user(p_uid text) returns jsonb
language sql security definer set search_path = '' as $$ select aemmah.purge_user(p_uid) $$;
-- Supabase grants EXECUTE on new functions to anon and authenticated by default: every function here is revoked
-- from them explicitly and granted only where intended.
revoke all on function public.purge_user(text) from public, anon, authenticated;
grant execute on function public.purge_user(text) to service_role;

-- Opinion with an optional private contact, in one transaction (testimonial_contacts is not writable directly).
create function public.submit_testimonial(p jsonb, p_contact text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  me text := aemmah.uid();
  new_id text;
begin
  if p ? 'uid' and p ->> 'uid' is not null and p ->> 'uid' is distinct from me then perform aemmah.forbid('testimonials: uid not allowed'); end if;
  if length(coalesce(p ->> 'idea', '')) < 10 and length(coalesce(p ->> 'design', '')) < 10 and length(coalesce(p ->> 'suggestions', '')) < 10 then
    raise exception 'testimonials: an answer of at least 10 characters is required' using errcode = '23514';
  end if;
  insert into public.testimonials (name, role, bio, idea, design, suggestions, uid, status, pinned, created_at)
  values (p ->> 'name', p ->> 'role', coalesce(p ->> 'bio', ''), coalesce(p ->> 'idea', ''), coalesce(p ->> 'design', ''),
          coalesce(p ->> 'suggestions', ''), me, 'pending', false, now())
  returning id into new_id;
  if btrim(coalesce(p_contact, '')) <> '' then
    insert into public.testimonial_contacts (testimonial_id, contact) values (new_id, left(btrim(p_contact), 120));
  end if;
  return new_id;
end $$;

-- +1 on one counter of a profile card (anyone; only admins read them).
create function public.bump_profile_stat(p_id text, p_field text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_id !~ '^(imam|mosque)_[A-Za-z0-9_-]{1,80}$' or p_field not in ('views', 'plays') then
    raise exception 'invalid counter' using errcode = '22023';
  end if;
  insert into public.profile_stats as s (id, views, plays)
  values (p_id, (p_field = 'views')::int, (p_field = 'plays')::int)
  on conflict (id) do update set views = s.views + (p_field = 'views')::int, plays = s.plays + (p_field = 'plays')::int;
end $$;

-- Visit statistics for the admin panel in one call (counts only, no rows).
create function public.visit_stats(p_today timestamptz) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  result jsonb;
begin
  if not aemmah.is_admin() then perform aemmah.forbid('admins only'); end if;
  select jsonb_build_object(
    'visits', jsonb_build_object(
      'total', (select count(*) from public.visits),
      'd7', (select count(*) from public.visits where at >= p_today - interval '6 days'),
      'd30', (select count(*) from public.visits where at >= p_today - interval '29 days'),
      'today', (select count(*) from public.visits where at >= p_today)),
    'visitors', jsonb_build_object(
      'total', (select count(*) from public.visitors),
      'd7', (select count(*) from public.visitors where at >= p_today - interval '6 days'),
      'd30', (select count(*) from public.visitors where at >= p_today - interval '29 days')),
    'daily', (select jsonb_agg((select count(*) from public.visits v where v.at >= d and v.at < d + interval '1 day') order by d)
              from generate_series(p_today - interval '13 days', p_today, interval '1 day') d))
  into result;
  return result;
end $$;

-- Public counts for the home page.
create function public.public_counts() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'approvedImams', (select count(*) from public.imams where approval_status = 'approved'),
    'imams', (select count(*) from public.imams where approval_status = 'approved' and availability_state <> 'paused'),
    'approvedMosques', (select count(*) from public.mosques where approval_status = 'approved'),
    'mosques', (select count(*) from public.mosques where approval_status = 'approved' and active_state <> 'closed'))
$$;

revoke all on function public.save_imam(text, jsonb, jsonb, boolean), public.save_mosque(text, jsonb, jsonb),
  public.request_account_deletion(), public.cancel_account_deletion(), public.delete_my_data(),
  public.submit_testimonial(jsonb, text), public.bump_profile_stat(text, text), public.visit_stats(timestamptz),
  public.public_counts() from public, anon, authenticated;
grant execute on function public.save_imam(text, jsonb, jsonb, boolean), public.save_mosque(text, jsonb, jsonb),
  public.request_account_deletion(), public.cancel_account_deletion(), public.delete_my_data(),
  public.visit_stats(timestamptz) to authenticated;
grant execute on function public.submit_testimonial(jsonb, text), public.bump_profile_stat(text, text),
  public.public_counts() to anon, authenticated;
grant execute on all functions in schema aemmah to anon, authenticated, service_role;
revoke execute on function aemmah.purge_user(text) from anon, authenticated;
