-- LingoBridge MVP Database Schema & Row Level Security (Supabase Free Tier)
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase.

create extension if not exists "pgcrypto";

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null check (role in ('admin', 'teacher', 'student')),
  status text not null default 'active' check (status in ('active', 'inactive', 'pending')),
  hourly_rate numeric(10, 2),
  meet_link text,
  created_at timestamptz not null default now()
);

-- 2. Leads (captación pública de estudiantes y profesores)
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('student', 'teacher')),
  full_name text not null,
  email text not null,
  phone text,
  english_level text,
  goal_or_availability text,
  video_url text,
  desired_rate numeric(10, 2),
  status text not null default 'new' check (status in ('new', 'contacted', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- 3. Assignments (vínculo mensual estudiante <-> profesor)
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete restrict,
  teacher_id uuid not null references public.profiles (id) on delete restrict,
  package_name text not null,
  monthly_price numeric(10, 2) not null check (monthly_price >= 0),
  billing_day integer not null check (billing_day between 1 and 28),
  status text not null default 'pending_payment' check (status in ('active', 'paused', 'pending_payment')),
  created_at timestamptz not null default now()
);

-- 4. Lessons (registro de clases)
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments (id) on delete cascade,
  lesson_date timestamptz not null,
  duration_hours numeric(5, 2) not null check (duration_hours > 0),
  notes text,
  status text not null default 'completed' check (status in ('completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- 5. Payments (ingresos de estudiantes y pagos a profesores)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('student_income', 'teacher_payout')),
  user_id uuid not null references public.profiles (id) on delete restrict,
  amount numeric(10, 2) not null check (amount >= 0),
  billing_month text not null,
  status text not null default 'pending' check (status in ('paid', 'pending')),
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- Helper para verificar rol admin activo sin recursión en RLS
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and status = 'active'
  );
$$;

revoke all on function public.is_admin() from public;
revoke execute on function public.is_admin() from anon, public;
grant execute on function public.is_admin() to authenticated;

-- Habilitar Row Level Security en todas las tablas
alter table public.profiles enable row level security;
alter table public.leads enable row level security;
alter table public.assignments enable row level security;
alter table public.lessons enable row level security;
alter table public.payments enable row level security;

-- Permisos de esquema y tablas explícitos
grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete on table public.profiles to authenticated;
grant insert on table public.leads to anon, authenticated;
grant select, update, delete on table public.leads to authenticated;
grant select on table public.leads to service_role;
grant select, insert, update, delete on table public.assignments to authenticated;
grant select, insert, update, delete on table public.lessons to authenticated;
grant select, insert, update, delete on table public.payments to authenticated;

-- Políticas: profiles
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "Admins manage all profiles" on public.profiles;
create policy "Admins manage all profiles"
  on public.profiles for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Políticas: leads (solo inserción anónima/pública controlada; lectura/gestión solo admin)
drop policy if exists "Public can submit leads" on public.leads;
create policy "Public can submit leads"
  on public.leads for insert
  to anon, authenticated
  with check (status = 'new');

drop policy if exists "Admins manage leads" on public.leads;
create policy "Admins manage leads"
  on public.leads for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Políticas: assignments
drop policy if exists "Participants view own assignments" on public.assignments;
create policy "Participants view own assignments"
  on public.assignments for select
  to authenticated
  using (student_id = auth.uid() or teacher_id = auth.uid() or public.is_admin());

drop policy if exists "Admins manage assignments" on public.assignments;
create policy "Admins manage assignments"
  on public.assignments for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Políticas: lessons
drop policy if exists "Participants view lessons for their assignments" on public.lessons;
create policy "Participants view lessons for their assignments"
  on public.lessons for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.assignments a
      where a.id = lessons.assignment_id
        and (a.student_id = auth.uid() or a.teacher_id = auth.uid())
    )
  );

drop policy if exists "Teachers insert lessons for own assignments" on public.lessons;
create policy "Teachers insert lessons for own assignments"
  on public.lessons for insert
  to authenticated
  with check (
    public.is_admin()
    or exists (
      select 1 from public.assignments a
      where a.id = lessons.assignment_id and a.teacher_id = auth.uid()
    )
  );

drop policy if exists "Admins manage lessons" on public.lessons;
create policy "Admins manage lessons"
  on public.lessons for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Políticas: payments
drop policy if exists "Users view own payments" on public.payments;
create policy "Users view own payments"
  on public.payments for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Admins manage payments" on public.payments;
create policy "Admins manage payments"
  on public.payments for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
