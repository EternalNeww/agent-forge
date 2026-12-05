-- Agent-Forge schema
-- Run in the Supabase SQL editor after creating the project.
-- Auth users live in auth.users. Public profiles mirror them.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  avatar_url text,
  github_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9][a-z0-9_-]{1,38}$')
);

-- ---------------------------------------------------------------------------
-- Agents
-- tools: jsonb array of { name, type: 'mcp' | 'api' | 'custom', description }
-- tags: text[]
-- A fork is a new row with parent_id set to the source agent.
-- ---------------------------------------------------------------------------

create table if not exists public.agents (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  short_description text not null,
  long_description text not null default '',
  use_case text not null default '',
  models text[] not null default '{}',
  tools jsonb not null default '[]'::jsonb,
  config_url text,
  author_id uuid not null references public.profiles (id) on delete cascade,
  tags text[] not null default '{}',
  stars integer not null default 0,
  forks integer not null default 0,
  views integer not null default 0,
  version text not null default '0.1.0',
  parent_id uuid references public.agents (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint agents_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint agents_name_len check (char_length(name) between 2 and 80),
  constraint agents_tools_array check (jsonb_typeof(tools) = 'array'),
  constraint agents_counters_non_negative check (stars >= 0 and forks >= 0 and views >= 0)
);

create index if not exists agents_author_id_idx on public.agents (author_id);
create index if not exists agents_parent_id_idx on public.agents (parent_id);
create index if not exists agents_stars_idx on public.agents (stars desc);
create index if not exists agents_updated_at_idx on public.agents (updated_at desc);
create index if not exists agents_tags_gin on public.agents using gin (tags);

-- ---------------------------------------------------------------------------
-- updated_at
-- A view increment must not bump updated_at, otherwise "récent" suit les vues.
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- View increments must not bump updated_at, otherwise "récent" suit les vues.
create or replace function public.set_agent_updated_at()
returns trigger
language plpgsql
as $$
begin
  if new.views is distinct from old.views
     and new.stars is not distinct from old.stars
     and new.forks is not distinct from old.forks
     and new.name is not distinct from old.name
     and new.slug is not distinct from old.slug
     and new.short_description is not distinct from old.short_description
     and new.long_description is not distinct from old.long_description
     and new.use_case is not distinct from old.use_case
     and new.models is not distinct from old.models
     and new.tools is not distinct from old.tools
     and new.config_url is not distinct from old.config_url
     and new.tags is not distinct from old.tags
     and new.version is not distinct from old.version
     and new.parent_id is not distinct from old.parent_id
  then
    new.updated_at = old.updated_at;
  else
    new.updated_at = now();
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists agents_set_updated_at on public.agents;
create trigger agents_set_updated_at
  before update on public.agents
  for each row execute function public.set_agent_updated_at();

-- Authenticated users cannot rewrite counters. Security-definer functions can.
create or replace function public.protect_agent_counters()
returns trigger
language plpgsql
as $$
begin
  if current_user in ('anon', 'authenticated') then
    new.stars = old.stars;
    new.forks = old.forks;
    new.views = old.views;
  end if;
  return new;
end;
$$;

drop trigger if exists agents_protect_counters on public.agents;
create trigger agents_protect_counters
  before update on public.agents
  for each row execute function public.protect_agent_counters();

-- ---------------------------------------------------------------------------
-- Forks: inserting a copy with parent_id increments the parent's fork count.
-- ---------------------------------------------------------------------------

create or replace function public.handle_agent_fork()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.parent_id is not null then
    update public.agents
    set forks = forks + 1
    where id = new.parent_id;
  end if;
  return new;
end;
$$;

drop trigger if exists agents_count_fork on public.agents;
create trigger agents_count_fork
  after insert on public.agents
  for each row execute function public.handle_agent_fork();

create or replace function public.increment_agent_views(agent_slug text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.agents
  set views = views + 1
  where slug = agent_slug;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profile row for each new auth user (GitHub or magic link).
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_username text;
  final_username text;
begin
  base_username := lower(coalesce(
    nullif(new.raw_user_meta_data->>'user_name', ''),
    nullif(new.raw_user_meta_data->>'preferred_username', ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'utilisateur'
  ));
  base_username := regexp_replace(base_username, '[^a-z0-9_-]', '-', 'g');
  base_username := regexp_replace(base_username, '-{2,}', '-', 'g');
  base_username := trim(both '-' from base_username);
  if base_username is null or char_length(base_username) < 2 then
    base_username := 'utilisateur';
  end if;
  base_username := left(base_username, 32);

  final_username := base_username;
  if exists (select 1 from public.profiles where username = final_username) then
    final_username := base_username || '-' || substr(replace(new.id::text, '-', ''), 1, 4);
  end if;

  insert into public.profiles (id, username, avatar_url, github_id)
  values (
    new.id,
    final_username,
    nullif(new.raw_user_meta_data->>'avatar_url', ''),
    nullif(new.raw_user_meta_data->>'provider_id', '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- RLS
-- Public read. Authenticated insert/update of own rows.
-- A fork is an insert of a new agent (author_id = auth.uid()) with parent_id.
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.agents enable row level security;

drop policy if exists "profiles are publicly readable" on public.profiles;
create policy "profiles are publicly readable"
  on public.profiles
  for select
  to anon, authenticated
  using (true);

drop policy if exists "users insert own profile" on public.profiles;
create policy "users insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check (id = auth.uid());

drop policy if exists "users update own profile" on public.profiles;
create policy "users update own profile"
  on public.profiles
  for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "agents are publicly readable" on public.agents;
create policy "agents are publicly readable"
  on public.agents
  for select
  to anon, authenticated
  using (true);

drop policy if exists "authenticated users insert own agents" on public.agents;
create policy "authenticated users insert own agents"
  on public.agents
  for insert
  to authenticated
  with check (
    author_id = auth.uid()
    and stars = 0
    and forks = 0
    and views = 0
  );

drop policy if exists "authors update own agents" on public.agents;
create policy "authors update own agents"
  on public.agents
  for update
  to authenticated
  using (author_id = auth.uid())
  with check (author_id = auth.uid());

grant usage on schema public to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant select on public.agents to anon, authenticated;
grant insert, update on public.agents to authenticated;
grant execute on function public.increment_agent_views(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Optional config uploads (JSON / YAML). Public read, owner-scoped writes.
-- Path: {user_id}/{filename}
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('agent-configs', 'agent-configs', true)
on conflict (id) do nothing;

drop policy if exists "public read agent configs" on storage.objects;
create policy "public read agent configs"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'agent-configs');

drop policy if exists "authenticated upload own config" on storage.objects;
create policy "authenticated upload own config"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'agent-configs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "authenticated update own config" on storage.objects;
create policy "authenticated update own config"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'agent-configs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
