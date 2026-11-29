-- A log of updates sent to founders (SMS sent automatically, or WhatsApp sent by the team).
-- Admins see and write every entry. A founder sees the entries for their own startups, and can
-- add only the "received" entry for their own application, which the app writes when they apply.

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups (id) on delete cascade,
  kind text not null check (kind in ('received', 'cohort', 'demo_day', 'funded', 'rejected', 'listed')),
  channel text not null check (channel in ('sms', 'whatsapp')),
  status text not null check (status in ('sent', 'failed', 'skipped', 'opened')),
  detail text not null default '' check (char_length(detail) <= 300),
  created_at timestamptz not null default now()
);
create index messages_startup_idx on public.messages (startup_id, created_at desc);

alter table public.messages enable row level security;

create policy "messages: admin or startup owner reads" on public.messages
  for select using (
    (select private.is_admin())
    or exists (select 1 from public.startups s where s.id = startup_id and s.owner_id = (select auth.uid()))
  );

create policy "messages: admin writes, owner logs own receipt" on public.messages
  for insert to authenticated
  with check (
    (select private.is_admin())
    or (
      kind = 'received'
      and exists (select 1 from public.startups s where s.id = startup_id and s.owner_id = (select auth.uid()))
    )
  );
