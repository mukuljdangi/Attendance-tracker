-- AKPsi Attendance Tracker — Supabase schema
-- Run this in the Supabase SQL editor for a new project.

create extension if not exists "pgcrypto";

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  role text not null default 'member' check (role in ('member', 'exec')),
  member_type text not null default 'active' check (member_type in ('active', 'senior', 'employed')),
  created_at timestamptz not null default now()
);

-- Auto-create a profile row whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, member_type)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    new.email,
    coalesce(new.raw_user_meta_data->>'member_type', 'active')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------- semesters ----------
create table if not exists public.semesters (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  is_current boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- events ----------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references public.semesters (id) on delete cascade,
  title text not null,
  description text,
  location text,
  event_date date not null,
  start_time time,
  end_time time,
  points int not null default 10,
  is_bonus boolean not null default false,
  checkin_code text not null unique,
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now()
);

-- ---------- attendance ----------
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  member_id uuid not null references public.profiles (id) on delete cascade,
  checked_in_at timestamptz not null default now(),
  points_awarded int not null,
  unique (event_id, member_id)
);

-- ---------- helper: is the current user an exec? ----------
create or replace function public.is_exec()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'exec'
  );
$$;

-- ---------- RLS ----------
alter table public.profiles enable row level security;
alter table public.semesters enable row level security;
alter table public.events enable row level security;
alter table public.attendance enable row level security;

-- profiles: any signed-in member can read all profiles (roster/points visibility);
-- a member can update their own name; only execs can change role/member_type of others.
create policy "profiles are readable by authenticated users"
  on public.profiles for select
  using (auth.role() = 'authenticated');

create policy "members can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "execs can update any profile"
  on public.profiles for update
  using (public.is_exec());

-- semesters: readable by all, writable by execs only
create policy "semesters readable by authenticated users"
  on public.semesters for select
  using (auth.role() = 'authenticated');

create policy "execs manage semesters"
  on public.semesters for all
  using (public.is_exec())
  with check (public.is_exec());

-- events: readable by all, writable by execs only
create policy "events readable by authenticated users"
  on public.events for select
  using (auth.role() = 'authenticated');

create policy "execs manage events"
  on public.events for all
  using (public.is_exec())
  with check (public.is_exec());

-- attendance: members can read all attendance (for leaderboards/roster views);
-- execs can insert/update/delete any row (manual check-in / overrides).
-- Members do NOT get a direct insert policy — self check-in goes through the
-- check_in() function below so the code is validated server-side.
create policy "attendance readable by authenticated users"
  on public.attendance for select
  using (auth.role() = 'authenticated');

create policy "execs manage attendance"
  on public.attendance for all
  using (public.is_exec())
  with check (public.is_exec());

-- ---------- self check-in RPC ----------
-- Members call this with the event id + the code shown/scanned at the event.
-- Runs as security definer so it can insert into attendance despite the
-- member-facing RLS policies above only allowing exec writes directly.
create or replace function public.check_in(p_event_id uuid, p_code text)
returns table (ok boolean, message text)
language plpgsql
security definer set search_path = public
as $$
declare
  v_event public.events%rowtype;
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    return query select false, 'Not signed in';
    return;
  end if;

  select * into v_event from public.events where id = p_event_id;

  if v_event.id is null then
    return query select false, 'Event not found';
    return;
  end if;

  if v_event.checkin_code <> p_code then
    return query select false, 'Incorrect code';
    return;
  end if;

  if exists (select 1 from public.attendance where event_id = p_event_id and member_id = v_uid) then
    return query select false, 'Already checked in';
    return;
  end if;

  insert into public.attendance (event_id, member_id, points_awarded)
  values (p_event_id, v_uid, v_event.points);

  return query select true, 'Checked in — +' || v_event.points || ' points';
end;
$$;

grant execute on function public.check_in(uuid, text) to authenticated;

-- ---------- points view (current semester only, per the "points reset each semester" rule) ----------
create or replace view public.member_points as
select
  p.id as member_id,
  p.full_name,
  p.member_type,
  p.role,
  s.id as semester_id,
  s.name as semester_name,
  coalesce(sum(a.points_awarded), 0) as total_points
from public.profiles p
cross join lateral (
  select id, name from public.semesters where is_current = true limit 1
) s
left join public.events e on e.semester_id = s.id
left join public.attendance a on a.event_id = e.id and a.member_id = p.id
group by p.id, p.full_name, p.member_type, p.role, s.id, s.name;

-- Seed a first semester so the app has something to attach events to.
insert into public.semesters (name, is_current)
select 'Spring Quarter', true
where not exists (select 1 from public.semesters where is_current = true);
