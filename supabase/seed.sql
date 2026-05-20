-- Seed de desarrollo: datos mínimos pero realistas.
-- Idempotente vía truncate previo. Pensado para correr con `supabase db reset`.

begin;

truncate table
  turnos,
  slots,
  excepciones_disponibilidad,
  disponibilidad_recurrente,
  medicos_especialidades,
  especialidades,
  medicos,
  pacientes,
  profiles
restart identity cascade;

-- Limpieza de los usuarios de auth creados por este seed.
-- (El truncate de profiles no toca auth.users porque viven en otro schema.)
delete from auth.users
where email in (
  'laura.gomez@clinica.test',
  'martin.rossi@clinica.test',
  'sofia.fernandez@mail.test',
  'diego.perez@mail.test',
  'lucia.alvarez@mail.test',
  'carla.mendez@clinica.test',
  'agent@clinica.test'
);

-- ============================================================
-- Auth: usuarios de Supabase Auth
-- Password única para la demo: "demo1234".
-- Los UUIDs deben coincidir con los de profiles para que el
-- espejo 1:1 (auth.users.id == profiles.id) tenga sentido.
-- ============================================================

with seed_users(id, email) as (
  values
    ('a0000000-0000-0000-0000-000000000001'::uuid, 'laura.gomez@clinica.test'),
    ('a0000000-0000-0000-0000-000000000002'::uuid, 'martin.rossi@clinica.test'),
    ('b0000000-0000-0000-0000-000000000001'::uuid, 'sofia.fernandez@mail.test'),
    ('b0000000-0000-0000-0000-000000000002'::uuid, 'diego.perez@mail.test'),
    ('b0000000-0000-0000-0000-000000000003'::uuid, 'lucia.alvarez@mail.test'),
    ('c0000000-0000-0000-0000-000000000001'::uuid, 'carla.mendez@clinica.test'),
    ('c0000000-0000-0000-0000-000000000002'::uuid, 'agent@clinica.test')
),
ins_users as (
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, created_at, updated_at,
    raw_app_meta_data, raw_user_meta_data, is_sso_user,
    -- GoTrue escanea estos como string no-nullable: deben ir como ''.
    confirmation_token, recovery_token,
    email_change_token_new, email_change_token_current,
    email_change, phone_change, phone_change_token,
    reauthentication_token
  )
  select
    '00000000-0000-0000-0000-000000000000',
    id, 'authenticated', 'authenticated', email,
    crypt('demo1234', gen_salt('bf')),
    now(), now(), now(),
    jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email')),
    '{}'::jsonb,
    false,
    '', '', '', '', '', '', '', ''
  from seed_users
  returning id, email
)
insert into auth.identities (
  id, user_id, provider_id, identity_data, provider,
  last_sign_in_at, created_at, updated_at
)
select
  gen_random_uuid(), id, id::text,
  jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
  'email',
  now(), now(), now()
from ins_users;

-- ============================================================
-- Especialidades
-- ============================================================

insert into especialidades (id, nombre) values
  ('e0000000-0000-0000-0000-000000000001', 'Clínica Médica'),
  ('e0000000-0000-0000-0000-000000000002', 'Pediatría'),
  ('e0000000-0000-0000-0000-000000000003', 'Cardiología');

-- ============================================================
-- Profiles
-- Médicos, pacientes, una recepcionista y el agente conversacional.
-- ============================================================

insert into profiles (id, rol, nombre, apellido, email, telefono) values
  -- Médicos
  ('a0000000-0000-0000-0000-000000000001', 'doctor', 'Laura', 'Gómez',
   'laura.gomez@clinica.test', '+541140000001'),
  ('a0000000-0000-0000-0000-000000000002', 'doctor', 'Martín', 'Rossi',
   'martin.rossi@clinica.test', '+541140000002'),

  -- Pacientes
  ('b0000000-0000-0000-0000-000000000001', 'patient', 'Sofía', 'Fernández',
   'sofia.fernandez@mail.test', '+541155555001'),
  ('b0000000-0000-0000-0000-000000000002', 'patient', 'Diego', 'Pérez',
   'diego.perez@mail.test', '+541155555002'),
  ('b0000000-0000-0000-0000-000000000003', 'patient', 'Lucía', 'Álvarez',
   'lucia.alvarez@mail.test', '+541155555003'),

  -- Staff
  ('c0000000-0000-0000-0000-000000000001', 'receptionist', 'Carla', 'Méndez',
   'carla.mendez@clinica.test', '+541140000010'),
  ('c0000000-0000-0000-0000-000000000002', 'agent', 'Agente', 'Conversacional',
   'agent@clinica.test', null);

-- ============================================================
-- Médicos
-- ============================================================

insert into medicos (id, profile_id, matricula, activo) values
  ('d0000000-0000-0000-0000-000000000001',
   'a0000000-0000-0000-0000-000000000001', 'MN-12345', true),
  ('d0000000-0000-0000-0000-000000000002',
   'a0000000-0000-0000-0000-000000000002', 'MN-67890', true);

-- ============================================================
-- Pacientes
-- ============================================================

insert into pacientes (id, profile_id, dni, fecha_nacimiento, cobertura) values
  ('f0000000-0000-0000-0000-000000000001',
   'b0000000-0000-0000-0000-000000000001',
   '32111222', '1986-04-12', 'OSDE 210'),
  ('f0000000-0000-0000-0000-000000000002',
   'b0000000-0000-0000-0000-000000000002',
   '28999000', '1980-09-30', 'Swiss Medical'),
  ('f0000000-0000-0000-0000-000000000003',
   'b0000000-0000-0000-0000-000000000003',
   '40111333', '1995-01-22', null);

-- ============================================================
-- Médicos ↔ Especialidades
-- Dra. Gómez: clínica + cardiología. Dr. Rossi: pediatría.
-- ============================================================

insert into medicos_especialidades (medico_id, especialidad_id) values
  ('d0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001'),
  ('d0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000003'),
  ('d0000000-0000-0000-0000-000000000002', 'e0000000-0000-0000-0000-000000000002');

-- ============================================================
-- Disponibilidad recurrente
-- Gómez: lunes y miércoles 09:00–13:00.
-- Rossi:  martes y jueves   14:00–18:00.
-- ============================================================

insert into disponibilidad_recurrente
  (medico_id, dia_semana, hora_inicio, hora_fin, vigente_desde)
values
  ('d0000000-0000-0000-0000-000000000001', 1, '09:00', '13:00', current_date),
  ('d0000000-0000-0000-0000-000000000001', 3, '09:00', '13:00', current_date),
  ('d0000000-0000-0000-0000-000000000002', 2, '14:00', '18:00', current_date),
  ('d0000000-0000-0000-0000-000000000002', 4, '14:00', '18:00', current_date);

-- ============================================================
-- Excepción puntual
-- La Dra. Gómez se ausenta el próximo lunes 09:00–11:00.
-- ============================================================

insert into excepciones_disponibilidad
  (medico_id, tipo, inicio, fin, motivo, created_by)
values
  ('d0000000-0000-0000-0000-000000000001',
   'block',
   (date_trunc('week', current_date) + interval '7 days' + interval '9 hours')::timestamptz,
   (date_trunc('week', current_date) + interval '7 days' + interval '11 hours')::timestamptz,
   'Capacitación médica',
   'c0000000-0000-0000-0000-000000000001');

-- ============================================================
-- Slots materializados (próximos 14 días) para ambos médicos.
-- Respeta los días/horarios recurrentes; no aplica excepciones
-- todavía (eso lo hace el cron real en producción).
-- ============================================================

-- Dra. Gómez: lunes (dow=1) y miércoles (dow=3), 09:00–13:00.
insert into slots (medico_id, inicio, fin)
select
  'd0000000-0000-0000-0000-000000000001',
  d,
  d + interval '20 minutes'
from generate_series(
  date_trunc('day', now()) + interval '9 hours',
  date_trunc('day', now()) + interval '14 days' + interval '13 hours',
  interval '20 minutes'
) as d
where extract(dow from d) in (1, 3)
  and d::time >= time '09:00'
  and d::time <  time '13:00';

-- Dr. Rossi: martes (dow=2) y jueves (dow=4), 14:00–18:00.
insert into slots (medico_id, inicio, fin)
select
  'd0000000-0000-0000-0000-000000000002',
  d,
  d + interval '20 minutes'
from generate_series(
  date_trunc('day', now()) + interval '14 hours',
  date_trunc('day', now()) + interval '14 days' + interval '18 hours',
  interval '20 minutes'
) as d
where extract(dow from d) in (2, 4)
  and d::time >= time '14:00'
  and d::time <  time '18:00';

-- ============================================================
-- Turnos de ejemplo
-- 1) Turno confirmado (web) en el primer slot disponible de Gómez.
-- 2) Turno requested (agente conversacional) en un slot de Rossi.
-- ============================================================

-- 1) Sofía agenda con la Dra. Gómez por Clínica Médica.
with primer_slot as (
  select id, inicio, fin
  from slots
  where medico_id = 'd0000000-0000-0000-0000-000000000001'
    and estado = 'disponible'
    and inicio > now()
  order by inicio
  limit 1
), reserva_slot as (
  update slots
  set estado = 'reservado'
  where id = (select id from primer_slot)
  returning id, inicio, fin
)
insert into turnos
  (paciente_id, medico_id, especialidad_id, slot_id, inicio, fin,
   estado, origen, created_by)
select
  'f0000000-0000-0000-0000-000000000001',
  'd0000000-0000-0000-0000-000000000001',
  'e0000000-0000-0000-0000-000000000001',
  rs.id, rs.inicio, rs.fin,
  'confirmed', 'web',
  'b0000000-0000-0000-0000-000000000001'
from reserva_slot rs;

-- 2) Diego pide turno por el agente con el Dr. Rossi (Pediatría).
with primer_slot as (
  select id, inicio, fin
  from slots
  where medico_id = 'd0000000-0000-0000-0000-000000000002'
    and estado = 'disponible'
    and inicio > now()
  order by inicio
  limit 1
), reserva_slot as (
  update slots
  set estado = 'reservado'
  where id = (select id from primer_slot)
  returning id, inicio, fin
)
insert into turnos
  (paciente_id, medico_id, especialidad_id, slot_id, inicio, fin,
   estado, origen, created_by)
select
  'f0000000-0000-0000-0000-000000000002',
  'd0000000-0000-0000-0000-000000000002',
  'e0000000-0000-0000-0000-000000000002',
  rs.id, rs.inicio, rs.fin,
  'requested', 'agente',
  'c0000000-0000-0000-0000-000000000002'
from reserva_slot rs;

commit;
