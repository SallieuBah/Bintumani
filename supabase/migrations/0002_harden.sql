-- Hardening from Supabase's security and performance advisors.
-- 1. Role-check helpers move to a private schema the API does not expose.
-- 2. The sign-up trigger function cannot be called through the API.
-- 3. Policies wrap auth.uid() and helpers in (select ...) so they run once per query, not per row.

create schema if not exists private;
grant usage on schema private to anon, authenticated;

alter function public.is_admin() set schema private;
alter function public.is_investor() set schema private;
alter function public.is_app_user() set schema private;
revoke all on function private.is_admin(), private.is_investor(), private.is_app_user() from public;
grant execute on function private.is_admin(), private.is_investor(), private.is_app_user() to anon, authenticated;

revoke all on function public.handle_new_user() from public, anon, authenticated;

create or replace function public.guard_startup_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if private.is_app_user() and not private.is_admin() then
    new.pipeline := old.pipeline;
    new.is_public := old.is_public;
    new.owner_id := old.owner_id;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.guard_profile_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if private.is_app_user() and not private.is_admin() then new.role := old.role; end if;
  if private.is_app_user() then new.email := old.email; end if;
  return new;
end;
$$;

create or replace function public.guard_investor_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if private.is_app_user() and not private.is_admin() then new.kyc := old.kyc; end if;
  return new;
end;
$$;
revoke all on function public.guard_startup_update(), public.guard_profile_update(), public.guard_investor_update() from public, anon, authenticated;

drop policy "profiles: read own or admin" on public.profiles;
drop policy "profiles: update own or admin" on public.profiles;
drop policy "investors: read own or admin" on public.investor_profiles;
drop policy "investors: update own or admin" on public.investor_profiles;
drop policy "startups: public, own or admin" on public.startups;
drop policy "startups: founders apply" on public.startups;
drop policy "startups: owner or admin edits" on public.startups;
drop policy "startups: admin deletes" on public.startups;
drop policy "interests: investor, startup owner or admin reads" on public.interests;
drop policy "interests: investors add on public startups" on public.interests;
drop policy "interests: investor removes own" on public.interests;

create policy "profiles: read own or admin" on public.profiles
  for select using (id = (select auth.uid()) or (select private.is_admin()));
create policy "profiles: update own or admin" on public.profiles
  for update using (id = (select auth.uid()) or (select private.is_admin()));

create policy "investors: read own or admin" on public.investor_profiles
  for select using (id = (select auth.uid()) or (select private.is_admin()));
create policy "investors: update own or admin" on public.investor_profiles
  for update using (id = (select auth.uid()) or (select private.is_admin()));

create policy "startups: public, own or admin" on public.startups
  for select using (is_public or owner_id = (select auth.uid()) or (select private.is_admin()));
create policy "startups: founders apply" on public.startups
  for insert to authenticated
  with check (owner_id = (select auth.uid()) and pipeline = 'applied' and is_public = false);
create policy "startups: owner or admin edits" on public.startups
  for update using (owner_id = (select auth.uid()) or (select private.is_admin()));
create policy "startups: admin deletes" on public.startups
  for delete using ((select private.is_admin()));

create policy "interests: investor, startup owner or admin reads" on public.interests
  for select using (
    investor_id = (select auth.uid()) or (select private.is_admin())
    or exists (select 1 from public.startups s where s.id = startup_id and s.owner_id = (select auth.uid()))
  );
create policy "interests: investors add on public startups" on public.interests
  for insert to authenticated
  with check (
    investor_id = (select auth.uid()) and (select private.is_investor())
    and exists (select 1 from public.startups s where s.id = startup_id and s.is_public)
  );
create policy "interests: investor removes own" on public.interests
  for delete using (investor_id = (select auth.uid()));
