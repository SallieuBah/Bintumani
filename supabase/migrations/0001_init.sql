-- LaunchSalone: initial schema
-- Roles: founder (default), investor (self-registered, KYC verified by admin), admin.
-- Every table has row level security. Founder contact details live in profiles,
-- which only the owner and admins can read.

create type public.user_role as enum ('founder', 'investor', 'admin');
create type public.pipeline_stage as enum ('applied', 'cohort', 'demo_day', 'funded', 'rejected');
create type public.startup_stage as enum ('Idea', 'Pre-seed', 'Seed');
create type public.kyc_status as enum ('pending', 'verified', 'rejected');

-- Profiles --------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '',
  full_name text not null default '' check (char_length(full_name) <= 80),
  phone text not null default '' check (char_length(phone) <= 30),
  role public.user_role not null default 'founder',
  created_at timestamptz not null default now()
);

create table public.investor_profiles (
  id uuid primary key references public.profiles (id) on delete cascade,
  org_name text not null check (char_length(org_name) between 2 and 80),
  investor_type text not null check (char_length(investor_type) <= 40),
  ticket text not null check (char_length(ticket) <= 40),
  kyc public.kyc_status not null default 'pending',
  created_at timestamptz not null default now()
);

-- Startups --------------------------------------------------------------
create table public.startups (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 40),
  founder_name text not null check (char_length(founder_name) between 2 and 80),
  city text not null check (char_length(city) <= 40),
  sector text not null check (char_length(sector) <= 40),
  stage public.startup_stage not null default 'Idea',
  pitch text not null check (char_length(pitch) between 20 and 400),
  traction text not null default '' check (char_length(traction) <= 200),
  ask_usd integer not null check (ask_usd between 0 and 10000000),
  pipeline public.pipeline_stage not null default 'applied',
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index startups_public_idx on public.startups (is_public, pipeline);
create index startups_owner_idx on public.startups (owner_id);

-- Investor interest -----------------------------------------------------
create table public.interests (
  investor_id uuid not null references public.profiles (id) on delete cascade,
  startup_id uuid not null references public.startups (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (investor_id, startup_id)
);
create index interests_startup_idx on public.interests (startup_id);

-- Helpers ---------------------------------------------------------------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.is_investor() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('investor', 'admin'));
$$;

-- New sign-ups get a founder profile.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''), coalesce(left(new.raw_user_meta_data ->> 'full_name', 80), ''));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Becoming an investor goes through this function so nobody can make themselves admin.
create or replace function public.register_investor(p_org text, p_type text, p_ticket text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  insert into public.investor_profiles (id, org_name, investor_type, ticket)
  values (auth.uid(), p_org, p_type, p_ticket)
  on conflict (id) do update set org_name = excluded.org_name,
    investor_type = excluded.investor_type, ticket = excluded.ticket;
  update public.profiles set role = 'investor' where id = auth.uid() and role = 'founder';
end;
$$;
revoke all on function public.register_investor(text, text, text) from public, anon;
grant execute on function public.register_investor(text, text, text) to authenticated;

-- Guards run as the caller. They restrict app users (anon/authenticated) only, so the
-- SQL editor and trusted functions such as register_investor can still change these fields.
create or replace function public.is_app_user() returns boolean
language sql stable set search_path = '' as $$
  select current_user in ('anon', 'authenticated');
$$;

-- Only admins may change pipeline, visibility or owner of a startup.
create or replace function public.guard_startup_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if public.is_app_user() and not public.is_admin() then
    new.pipeline := old.pipeline;
    new.is_public := old.is_public;
    new.owner_id := old.owner_id;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger startups_guard before update on public.startups
  for each row execute function public.guard_startup_update();

-- Only admins may change a role or KYC status.
create or replace function public.guard_profile_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if public.is_app_user() and not public.is_admin() then new.role := old.role; end if;
  if public.is_app_user() then new.email := old.email; end if;
  return new;
end;
$$;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_update();

create or replace function public.guard_investor_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if public.is_app_user() and not public.is_admin() then new.kyc := old.kyc; end if;
  return new;
end;
$$;
create trigger investor_guard before update on public.investor_profiles
  for each row execute function public.guard_investor_update();

-- Row level security ------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.investor_profiles enable row level security;
alter table public.startups enable row level security;
alter table public.interests enable row level security;

create policy "profiles: read own or admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles: update own or admin" on public.profiles
  for update using (id = auth.uid() or public.is_admin());

create policy "investors: read own or admin" on public.investor_profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "investors: update own or admin" on public.investor_profiles
  for update using (id = auth.uid() or public.is_admin());

create policy "startups: public, own or admin" on public.startups
  for select using (is_public or owner_id = auth.uid() or public.is_admin());
create policy "startups: founders apply" on public.startups
  for insert to authenticated
  with check (owner_id = auth.uid() and pipeline = 'applied' and is_public = false);
create policy "startups: owner or admin edits" on public.startups
  for update using (owner_id = auth.uid() or public.is_admin());
create policy "startups: admin deletes" on public.startups
  for delete using (public.is_admin());

create policy "interests: investor, startup owner or admin reads" on public.interests
  for select using (
    investor_id = auth.uid() or public.is_admin()
    or exists (select 1 from public.startups s where s.id = startup_id and s.owner_id = auth.uid())
  );
create policy "interests: investors add on public startups" on public.interests
  for insert to authenticated
  with check (
    investor_id = auth.uid() and public.is_investor()
    and exists (select 1 from public.startups s where s.id = startup_id and s.is_public)
  );
create policy "interests: investor removes own" on public.interests
  for delete using (investor_id = auth.uid());
