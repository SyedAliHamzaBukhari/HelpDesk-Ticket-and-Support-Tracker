-- ---------------------------------------------------------------------------
-- 001 — create a profile row for every new Supabase auth user
-- ---------------------------------------------------------------------------
-- Run this in the Supabase SQL editor *after* `prisma migrate deploy` has
-- created the public.profiles table.
--
-- Every signup gets a profiles row with the least privileged role. Promote
-- people to agent/admin with a SQL update (see 003_promote_demo_users.sql) or
-- from the admin console in a later module.
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role, created_at, updated_at)
  values (
    new.id,
    coalesce(new.email, ''),
    'customer'::public."Role",
    now(),
    now()
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Keep profiles.email in sync when a user changes their address.
-- ---------------------------------------------------------------------------

create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
     set email = coalesce(new.email, profiles.email),
         updated_at = now()
   where id = new.id;

  return new;
end;
$$;

drop trigger if exists on_auth_user_email_changed on auth.users;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();
