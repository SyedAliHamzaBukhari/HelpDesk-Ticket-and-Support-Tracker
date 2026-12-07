-- ---------------------------------------------------------------------------
-- 002 — Row Level Security (defence in depth)
-- ---------------------------------------------------------------------------
-- The app talks to Postgres through Prisma, which connects as the table owner
-- and therefore bypasses RLS. Role checks live in `src/proxy.ts` and in the
-- server-side guards (`requireUser` / `requireStaff`).
--
-- These policies matter for anything that reaches Postgres through the Supabase
-- client with the anon key — a future mobile client, the dashboard SQL editor,
-- or a leaked key. They keep the blast radius small.
-- ---------------------------------------------------------------------------

-- Reads profiles without triggering RLS recursion.
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
      from public.profiles p
     where p.id = auth.uid()
       and p.role in ('agent'::public."Role", 'admin'::public."Role")
  );
$$;

alter table public.profiles enable row level security;
alter table public.tickets enable row level security;
alter table public.comments enable row level security;
alter table public.status_history enable row level security;

-- profiles ------------------------------------------------------------------
drop policy if exists "profiles: read own or staff" on public.profiles;
create policy "profiles: read own or staff"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_staff());

drop policy if exists "profiles: staff manage" on public.profiles;
create policy "profiles: staff manage"
  on public.profiles for update
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- tickets -------------------------------------------------------------------
drop policy if exists "tickets: read own or staff" on public.tickets;
create policy "tickets: read own or staff"
  on public.tickets for select
  to authenticated
  using (created_by_id = auth.uid() or public.is_staff());

drop policy if exists "tickets: customer creates own" on public.tickets;
create policy "tickets: customer creates own"
  on public.tickets for insert
  to authenticated
  with check (created_by_id = auth.uid());

drop policy if exists "tickets: staff update" on public.tickets;
create policy "tickets: staff update"
  on public.tickets for update
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- comments ------------------------------------------------------------------
drop policy if exists "comments: read on visible ticket" on public.comments;
create policy "comments: read on visible ticket"
  on public.comments for select
  to authenticated
  using (
    public.is_staff()
    or exists (
      select 1 from public.tickets t
       where t.id = comments.ticket_id
         and t.created_by_id = auth.uid()
    )
  );

drop policy if exists "comments: author writes" on public.comments;
create policy "comments: author writes"
  on public.comments for insert
  to authenticated
  with check (author_id = auth.uid());

-- status_history ------------------------------------------------------------
drop policy if exists "status_history: read on visible ticket" on public.status_history;
create policy "status_history: read on visible ticket"
  on public.status_history for select
  to authenticated
  using (
    public.is_staff()
    or exists (
      select 1 from public.tickets t
       where t.id = status_history.ticket_id
         and t.created_by_id = auth.uid()
    )
  );

drop policy if exists "status_history: staff writes" on public.status_history;
create policy "status_history: staff writes"
  on public.status_history for insert
  to authenticated
  with check (changed_by_id = auth.uid() and public.is_staff());
