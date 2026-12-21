-- Seed seguro para asignar rol de administrador en LingoBridge
-- Pasos:
-- 1. Crea el usuario en Supabase Dashboard -> Authentication -> Users -> Add user
--    (con el correo y contraseña segura que elijas, marcando "Auto Confirm User").
-- 2. Reemplaza 'admin@tudominio.com' y 'Admin LingoBridge' abajo y ejecuta este script en SQL Editor.

insert into public.profiles (id, full_name, email, role, status)
select
  u.id,
  'Admin LingoBridge',
  u.email,
  'admin',
  'active'
from auth.users u
where lower(u.email) = lower('admin@tudominio.com')
on conflict (id) do update
set
  role = 'admin',
  status = 'active',
  full_name = excluded.full_name;
