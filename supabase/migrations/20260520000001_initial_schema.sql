-- Schema inicial: sistema de reserva de turnos médicos.
-- Sede única, slots de 20 minutos, ventana móvil de materialización ~90 días.
-- Las RLS policies se agregan en una migración posterior.

create extension if not exists "pgcrypto";

-- ============================================================
-- Enums
-- ============================================================

create type estado_turno as enum (
  'requested',
  'confirmed',
  'cancelled_by_patient',
  'cancelled_by_clinic',
  'to_reschedule',
  'no_show',
  'completed'
);

-- ============================================================
-- Helper: trigger genérico para mantener updated_at
-- ============================================================

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ============================================================
-- profiles
-- Espejo 1:1 con auth.users (FK física se agrega junto con RLS).
-- Incluye rol 'doctor' para médicos que figuran como entidad
-- aunque hoy no inicien sesión.
-- ============================================================

create table profiles (
  id            uuid         primary key default gen_random_uuid(),
  rol           varchar      not null
                check (rol in ('patient', 'receptionist', 'agent', 'admin', 'doctor')),
  nombre        varchar      not null,
  apellido      varchar      not null,
  email         varchar      not null unique,
  telefono      varchar,
  created_at    timestamptz  not null default now(),
  updated_at    timestamptz  not null default now()
);

create index idx_profiles_rol on profiles (rol);

create trigger trg_profiles_updated_at
  before update on profiles
  for each row execute function set_updated_at();

-- ============================================================
-- pacientes
-- DNI es la clave natural; profile_id es 1:1 con profiles.
-- ============================================================

create table pacientes (
  id                 uuid         primary key default gen_random_uuid(),
  profile_id         uuid         not null unique
                     references profiles(id) on delete cascade,
  dni                varchar      not null unique,
  fecha_nacimiento   date,
  cobertura          varchar,
  created_at         timestamptz  not null default now(),
  updated_at         timestamptz  not null default now()
);

create trigger trg_pacientes_updated_at
  before update on pacientes
  for each row execute function set_updated_at();

-- ============================================================
-- medicos
-- Si se da de baja (activo=false) el cron no genera más slots.
-- ============================================================

create table medicos (
  id           uuid         primary key default gen_random_uuid(),
  profile_id   uuid         not null unique
               references profiles(id) on delete cascade,
  matricula    varchar      not null unique,
  activo       boolean      not null default true,
  created_at   timestamptz  not null default now(),
  updated_at   timestamptz  not null default now()
);

create index idx_medicos_activo on medicos (activo);

create trigger trg_medicos_updated_at
  before update on medicos
  for each row execute function set_updated_at();

-- ============================================================
-- especialidades
-- ============================================================

create table especialidades (
  id           uuid         primary key default gen_random_uuid(),
  nombre       varchar      not null unique,
  created_at   timestamptz  not null default now(),
  updated_at   timestamptz  not null default now()
);

create trigger trg_especialidades_updated_at
  before update on especialidades
  for each row execute function set_updated_at();

-- ============================================================
-- medicos_especialidades (junction N:N)
-- ============================================================

create table medicos_especialidades (
  medico_id         uuid         not null
                    references medicos(id) on delete cascade,
  especialidad_id   uuid         not null
                    references especialidades(id) on delete cascade,
  created_at        timestamptz  not null default now(),
  primary key (medico_id, especialidad_id)
);

create index idx_medicos_especialidades_especialidad
  on medicos_especialidades (especialidad_id);

-- ============================================================
-- disponibilidad_recurrente
-- Regla semanal del médico: día_semana 0=domingo ... 6=sábado.
-- ============================================================

create table disponibilidad_recurrente (
  id               uuid         primary key default gen_random_uuid(),
  medico_id        uuid         not null
                   references medicos(id) on delete cascade,
  dia_semana       smallint     not null check (dia_semana between 0 and 6),
  hora_inicio      time         not null,
  hora_fin         time         not null,
  vigente_desde    date         not null,
  vigente_hasta    date,
  created_at       timestamptz  not null default now(),
  updated_at       timestamptz  not null default now(),
  check (hora_fin > hora_inicio),
  check (vigente_hasta is null or vigente_hasta >= vigente_desde)
);

create index idx_disp_recurrente_medico_dia
  on disponibilidad_recurrente (medico_id, dia_semana);

create index idx_disp_recurrente_vigencia
  on disponibilidad_recurrente (medico_id, vigente_desde, vigente_hasta);

create trigger trg_disp_recurrente_updated_at
  before update on disponibilidad_recurrente
  for each row execute function set_updated_at();

-- ============================================================
-- excepciones_disponibilidad
-- Bloquean ('block') o agregan ('add') disponibilidad puntual.
-- ============================================================

create table excepciones_disponibilidad (
  id           uuid         primary key default gen_random_uuid(),
  medico_id    uuid         not null
               references medicos(id) on delete cascade,
  tipo         varchar      not null check (tipo in ('block', 'add')),
  inicio       timestamptz  not null,
  fin          timestamptz  not null,
  motivo       varchar,
  created_by   uuid         references profiles(id) on delete set null,
  created_at   timestamptz  not null default now(),
  updated_at   timestamptz  not null default now(),
  check (fin > inicio)
);

create index idx_excepciones_medico_inicio
  on excepciones_disponibilidad (medico_id, inicio);

create index idx_excepciones_medico_tipo_inicio
  on excepciones_disponibilidad (medico_id, tipo, inicio);

create trigger trg_excepciones_updated_at
  before update on excepciones_disponibilidad
  for each row execute function set_updated_at();

-- ============================================================
-- slots
-- Calendario materializado. Un slot por médico y por horario.
-- ============================================================

create table slots (
  id           uuid         primary key default gen_random_uuid(),
  medico_id    uuid         not null
               references medicos(id) on delete cascade,
  inicio       timestamptz  not null,
  fin          timestamptz  not null,
  estado       varchar      not null default 'disponible'
               check (estado in ('disponible', 'reservado', 'bloqueado')),
  created_at   timestamptz  not null default now(),
  updated_at   timestamptz  not null default now(),
  check (fin > inicio)
);

create unique index uq_slots_medico_inicio on slots (medico_id, inicio);
create index idx_slots_busqueda on slots (medico_id, estado, inicio);
create index idx_slots_estado on slots (estado);

create trigger trg_slots_updated_at
  before update on slots
  for each row execute function set_updated_at();

-- ============================================================
-- turnos
-- Sobreviven al slot: si la excepción libera el slot, el turno
-- pasa a 'to_reschedule' y slot_id queda en NULL.
-- ============================================================

create table turnos (
  id                uuid          primary key default gen_random_uuid(),
  paciente_id       uuid          not null
                    references pacientes(id) on delete restrict,
  medico_id         uuid          not null
                    references medicos(id) on delete restrict,
  especialidad_id   uuid          not null
                    references especialidades(id) on delete restrict,
  slot_id           uuid          unique
                    references slots(id) on delete set null,
  inicio            timestamptz   not null,
  fin               timestamptz   not null,
  estado            estado_turno  not null default 'requested',
  origen            varchar       not null
                    check (origen in ('web', 'recepcion', 'agente')),
  notas             text,
  created_by        uuid          references profiles(id) on delete set null,
  created_at        timestamptz   not null default now(),
  updated_at        timestamptz   not null default now(),
  check (fin > inicio)
);

create index idx_turnos_medico_inicio on turnos (medico_id, inicio);
create index idx_turnos_paciente_inicio on turnos (paciente_id, inicio);
create index idx_turnos_estado_inicio on turnos (estado, inicio);

create trigger trg_turnos_updated_at
  before update on turnos
  for each row execute function set_updated_at();
