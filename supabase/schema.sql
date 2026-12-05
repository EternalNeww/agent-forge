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

-- ---------------------------------------------------------------------------
-- Fichier AGENT.md, copies, likes, signalements
-- ---------------------------------------------------------------------------

alter table public.agents add column if not exists content text not null default '';
alter table public.agents add column if not exists content_hash text;
alter table public.agents add column if not exists copies_count integer not null default 0;
alter table public.agents add column if not exists likes_count integer not null default 0;
alter table public.agents add column if not exists license text;
alter table public.agents add column if not exists verified boolean not null default false;
alter table public.agents add column if not exists suspicious boolean not null default false;

create table if not exists public.likes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  agent_id uuid not null references public.agents (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, agent_id)
);

create table if not exists public.copy_events (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents (id) on delete cascade,
  reporter_id uuid references public.profiles (id) on delete set null,
  reason text not null,
  created_at timestamptz not null default now()
);

create index if not exists copy_events_agent_created_idx on public.copy_events (agent_id, created_at desc);
create index if not exists likes_agent_created_idx on public.likes (agent_id, created_at desc);

alter table public.likes enable row level security;
alter table public.copy_events enable row level security;
alter table public.reports enable row level security;

drop policy if exists "likes are public" on public.likes;
create policy "likes are public" on public.likes for select to anon, authenticated using (true);
drop policy if exists "users like as themselves" on public.likes;
create policy "users like as themselves" on public.likes for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "users remove own likes" on public.likes;
create policy "users remove own likes" on public.likes for delete to authenticated using (user_id = auth.uid());

drop policy if exists "copy events are public" on public.copy_events;
create policy "copy events are public" on public.copy_events for select to anon, authenticated using (true);

drop policy if exists "reports insert" on public.reports;
create policy "reports insert" on public.reports for insert to anon, authenticated with check (char_length(reason) between 4 and 500);

drop policy if exists "authors delete own agents" on public.agents;
create policy "authors delete own agents" on public.agents for delete to authenticated using (author_id = auth.uid());

create or replace function public.increment_agent_copies(agent_slug text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  agent uuid;
  total integer;
begin
  select id into agent from public.agents where slug = agent_slug;
  if agent is null then
    return 0;
  end if;
  update public.agents
  set copies_count = copies_count + 1
  where id = agent
  returning copies_count into total;
  insert into public.copy_events (agent_id) values (agent);
  return total;
end;
$$;

create or replace function public.toggle_agent_like(agent_slug text)
returns table (liked boolean, likes integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  agent uuid;
  existing uuid;
  total integer;
begin
  if auth.uid() is null then
    raise exception 'auth required';
  end if;
  select id into agent from public.agents where slug = agent_slug;
  if agent is null then
    raise exception 'missing agent';
  end if;
  select user_id into existing from public.likes where user_id = auth.uid() and agent_id = agent;
  if existing is null then
    insert into public.likes (user_id, agent_id) values (auth.uid(), agent);
    update public.agents set likes_count = likes_count + 1 where id = agent returning likes_count into total;
    return query select true, total;
  else
    delete from public.likes where user_id = auth.uid() and agent_id = agent;
    update public.agents set likes_count = greatest(likes_count - 1, 0) where id = agent returning likes_count into total;
    return query select false, total;
  end if;
end;
$$;

create or replace function public.has_agent_like(agent_slug text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.likes
    join public.agents on agents.id = likes.agent_id
    where agents.slug = agent_slug
      and likes.user_id = auth.uid()
  );
$$;

create or replace function public.agent_leaderboard(metric text, since_days integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  start_at timestamptz;
begin
  start_at := case when since_days is null then null else now() - make_interval(days => since_days) end;
  if metric = 'profiles' then
    return (
      select coalesce(jsonb_agg(row_to_json(ranked)), '[]'::jsonb)
      from (
        select
          profiles.username,
          count(agents.id)::int as agents,
          coalesce(sum(agents.forks), 0)::int as forks,
          coalesce(sum(agents.likes_count), 0)::int as likes,
          coalesce(sum(agents.copies_count), 0)::int as copies,
          (coalesce(sum(agents.forks), 0) + coalesce(sum(agents.likes_count), 0))::int as score
        from public.profiles
        join public.agents on agents.author_id = profiles.id
        where start_at is null or agents.created_at >= start_at
        group by profiles.username
        order by score desc, profiles.username
        limit 20
      ) ranked
    );
  end if;

  return (
    select coalesce(jsonb_agg(row_to_json(ranked)), '[]'::jsonb)
    from (
      select agents.slug, agents.name, profiles.username as author,
        case metric
          when 'copies' then agents.copies_count
          when 'forks' then agents.forks
          else agents.likes_count
        end as value
      from public.agents
      join public.profiles on profiles.id = agents.author_id
      where start_at is null or agents.updated_at >= start_at
      order by value desc
      limit 20
    ) ranked
  );
end;
$$;

grant select on public.likes to anon, authenticated;
grant insert, delete on public.likes to authenticated;
grant select on public.copy_events to anon, authenticated;
grant insert on public.reports to anon, authenticated;
grant execute on function public.increment_agent_copies(text) to anon, authenticated;
grant execute on function public.toggle_agent_like(text) to authenticated;
grant execute on function public.has_agent_like(text) to anon, authenticated;
grant execute on function public.agent_leaderboard(text, integer) to anon, authenticated;
