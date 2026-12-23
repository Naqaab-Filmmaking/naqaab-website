-- Naqaab website database. Paste into Supabase → SQL Editor → Run. Safe to run again.
-- Column names must match src/lib/{waitlist,registrations,members,profile}.ts and scripts/members.mjs.

create table if not exists waitlist (
  email       text primary key,
  name        text not null,
  phone       text,
  college     text,
  year        text,
  crafts      text[] not null default '{}',
  heard_from  text,
  consent     boolean not null default false,
  updated_at  timestamptz not null default now()
);

create table if not exists registrations (
  event       text not null,
  email       text not null,
  name        text not null,
  phone       text not null,
  college     text not null,
  year        text,
  team_name   text,
  team_size   int,
  answers     jsonb not null default '{}',
  code        text not null,
  updated_at  timestamptz not null default now(),
  primary key (event, email)
);

-- Only the website's server (secret key) may read or write. No public policies.
alter table waitlist enable row level security;
alter table registrations enable row level security;

-- ── Members ──────────────────────────────────────────────────────────────────────────────
-- Filled by `npm run members -- import <spreadsheet>`. Each fact is stored once.
-- Phone numbers, registration numbers, gender and college are left out on purpose.

create table if not exists members (
  id      text primary key check (id ~ '^NQ[0-9]{4}$'),
  name    text not null,
  email   text unique check (email = lower(email)),   -- used to sign in; null = cannot sign in
  active  boolean not null default true
);

-- What someone was in one academic year. A new year adds a row and keeps the old one.
create table if not exists member_terms (
  member_id      text not null references members (id) on delete cascade,
  academic_year  text not null check (academic_year ~ '^[0-9]{4}-[0-9]{2}$'),
  committee      text not null check (committee in ('Board', 'Mancom', 'Workcom')),
  position       text,                                -- e.g. President
  primary key (member_id, academic_year)
);

-- Departments someone heads that year. Some people head two.
create table if not exists member_departments (
  member_id      text not null,
  academic_year  text not null,
  department     text not null,
  primary key (member_id, academic_year, department),
  foreign key (member_id, academic_year) references member_terms (member_id, academic_year) on delete cascade
);

create table if not exists member_skills (
  member_id  text not null references members (id) on delete cascade,
  skill      text not null,
  primary key (member_id, skill)
);

-- Kept apart from members so reading a name never touches a password.
create table if not exists member_accounts (
  member_id        text primary key references members (id) on delete cascade,
  password_hash    text not null,
  must_change      boolean not null default true,     -- true until the temporary password is replaced
  failed_attempts  int not null default 0,
  locked_until     timestamptz
);

-- What members tell us in the first-sign-in setup (src/lib/profile.ts).
create table if not exists member_profiles (
  member_id   text primary key references members (id) on delete cascade,
  cinemas     text[] not null,                        -- ids from src/content/cinemas.ts, home first
  favourites  jsonb not null,                         -- five films, best first
  tagline     text,                                   -- one line about themselves
  correction  text,                                   -- what they say is wrong in the club's records
  updated_at  timestamptz not null default now()
);

alter table members enable row level security;
alter table member_terms enable row level security;
alter table member_departments enable row level security;
alter table member_skills enable row level security;
alter table member_accounts enable row level security;
alter table member_profiles enable row level security;

-- ── Size limits ──────────────────────────────────────────────────────────────────────────
-- The free plan holds 500 MB. Nobody can save more than 16 KB in one row, and the two public forms
-- stop at a number of rows far above what the club needs. Even full, they stay under half the space.
create or replace function cap_table() returns trigger language plpgsql set search_path = '' as $$
declare
  total bigint;
begin
  if octet_length(new::text) > 16384 then
    raise exception 'Too much text for one row in %', tg_table_name;
  end if;
  if tg_op = 'INSERT' and tg_nargs > 0 then
    execute format('select count(*) from %I.%I', tg_table_schema, tg_table_name) into total;
    if total >= tg_argv[0]::bigint then
      raise exception '% is full', tg_table_name;
    end if;
  end if;
  return new;
end $$;

create or replace trigger cap before insert or update on waitlist for each row execute function cap_table(5000);
create or replace trigger cap before insert or update on registrations for each row execute function cap_table(10000);
create or replace trigger cap before insert or update on member_profiles for each row execute function cap_table();

-- Only the website's server, using the secret key, can reach any of these tables.
revoke all on waitlist, registrations, members, member_terms, member_departments, member_skills, member_accounts, member_profiles from anon, authenticated;
grant select, insert, update, delete on waitlist, registrations, members, member_terms, member_departments, member_skills, member_accounts, member_profiles to service_role;

-- ── Studio ───────────────────────────────────────────────────────────────────────────────
-- Everything anyone does in the Studio is a row in studio_log. The site's content is the newest
-- row for each item, so nothing can be changed without a record of it.
create table if not exists studio_log (
  id      bigint primary key,                          -- 1, 2, 3 … with no gaps
  at      timestamptz not null,
  actor   text not null,                               -- member ID, or 'command line'
  action  text not null,                               -- publish, draft, remove, signed in …
  type    text,                                        -- film, event, text …
  item    text,
  data    jsonb check (octet_length(data::text) <= 32768),
  seal    text not null                                -- fingerprint of this row and the one before it
);
create index if not exists studio_log_item on studio_log (type, item, id desc);

create or replace function studio_seal(before text, r studio_log) returns text language sql stable set search_path = '' as $$
  select encode(sha256(convert_to(jsonb_build_array(before, r.id, extract(epoch from r.at), r.actor, r.action, r.type, r.item, r.data)::text, 'UTF8')), 'hex')
$$;

create or replace function studio_log_add() returns trigger language plpgsql set search_path = '' as $$
declare
  last public.studio_log;
begin
  perform pg_advisory_xact_lock(20261204);             -- one at a time, so the chain never forks
  select * into last from public.studio_log order by id desc limit 1;
  new.id := coalesce(last.id, 0) + 1;
  new.at := clock_timestamp();
  new.seal := public.studio_seal(last.seal, new);
  return new;
end $$;

create or replace function studio_log_locked() returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'The Studio log can never be changed or removed';
end $$;

create or replace trigger add_row before insert on studio_log for each row execute function studio_log_add();
create or replace trigger keep_rows before update or delete on studio_log for each row execute function studio_log_locked();
create or replace trigger keep_table before truncate on studio_log for each statement execute function studio_log_locked();

-- The first row that was tampered with, or null when the whole log is genuine.
create or replace function studio_log_broken() returns bigint language sql stable set search_path = '' as $$
  select min(id) from (
    select l.id, l.seal, row_number() over (order by l.id) as place,
      public.studio_seal(lag(l.seal) over (order by l.id), l) as expected
    from public.studio_log l
  ) c where seal <> expected or id <> place
$$;

-- What the site shows, and what editors last saved (including drafts).
create or replace view studio_live with (security_invoker = true) as
  select distinct on (type, item) * from studio_log where action in ('publish', 'remove') order by type, item, id desc;
create or replace view studio_latest with (security_invoker = true) as
  select distinct on (type, item) * from studio_log where action in ('publish', 'remove', 'draft') order by type, item, id desc;
create or replace view studio_space with (security_invoker = true) as
  select coalesce(sum((data ->> 'bytes')::bigint), 0) as bytes from studio_log where action = 'upload';

-- Who may enter the Studio. Filled only by `npm run studio -- allow NQ0001`.
create table if not exists studio_access (
  member_id        text primary key references members (id) on delete cascade,
  password_hash    text not null,
  expires_at       timestamptz,                        -- set while the password is temporary
  code_secret      text,                               -- for the authenticator app
  code_step        bigint not null default 0,          -- the last code used, so none works twice
  failed_attempts  int not null default 0,
  locked_until     timestamptz
);

alter table studio_log enable row level security;
alter table studio_access enable row level security;
revoke all on studio_log, studio_live, studio_latest, studio_space, studio_access from public, anon, authenticated, service_role;
revoke all on function studio_seal, studio_log_add, studio_log_locked, studio_log_broken from public, anon, authenticated;
grant select, insert on studio_log to service_role;     -- no update, no delete
grant select on studio_live, studio_latest, studio_space to service_role;
grant select, insert, update, delete on studio_access to service_role;
grant execute on function studio_seal, studio_log_add, studio_log_locked, studio_log_broken to service_role;

-- Photos uploaded in the Studio and members' profile photos. Anyone can view them; only the server can add them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('media', 'media', true, 614400, '{image/webp,image/jpeg,image/png}') on conflict (id) do nothing;
alter table member_profiles add column if not exists photo text;
