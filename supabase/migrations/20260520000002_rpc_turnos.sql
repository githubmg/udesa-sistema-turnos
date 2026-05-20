-- Funciones RPC para reserva y cancelación atómicas (slot + turno).

create or replace function reservar_turno(
  p_paciente_id       uuid,
  p_medico_id         uuid,
  p_especialidad_id   uuid,
  p_slot_id           uuid,
  p_origen            varchar,
  p_created_by        uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slot      slots%rowtype;
  v_turno_id  uuid;
begin
  select * into v_slot
  from slots
  where id = p_slot_id
  for update;

  if not found then
    raise exception 'Slot no encontrado';
  end if;

  if v_slot.medico_id <> p_medico_id then
    raise exception 'El slot no pertenece al médico indicado';
  end if;

  if v_slot.estado <> 'disponible' then
    raise exception 'El slot ya no está disponible';
  end if;

  if v_slot.inicio <= now() then
    raise exception 'No se puede reservar un horario pasado';
  end if;

  update slots
  set estado = 'reservado'
  where id = p_slot_id;

  insert into turnos (
    paciente_id, medico_id, especialidad_id, slot_id,
    inicio, fin, estado, origen, created_by
  ) values (
    p_paciente_id, p_medico_id, p_especialidad_id, p_slot_id,
    v_slot.inicio, v_slot.fin, 'confirmed', p_origen, p_created_by
  )
  returning id into v_turno_id;

  return v_turno_id;
end;
$$;

create or replace function cancelar_turno(
  p_turno_id    uuid,
  p_por_clinica boolean default false
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_turno turnos%rowtype;
begin
  select * into v_turno
  from turnos
  where id = p_turno_id
  for update;

  if not found then
    raise exception 'Turno no encontrado';
  end if;

  if v_turno.estado not in ('requested', 'confirmed') then
    raise exception 'El turno no puede cancelarse en su estado actual';
  end if;

  if v_turno.inicio <= now() then
    raise exception 'No se puede cancelar un turno que ya comenzó';
  end if;

  update turnos
  set estado = case
    when p_por_clinica then 'cancelled_by_clinic'::estado_turno
    else 'cancelled_by_patient'::estado_turno
  end
  where id = p_turno_id;

  if v_turno.slot_id is not null then
    update slots
    set estado = 'disponible'
    where id = v_turno.slot_id;
  end if;
end;
$$;

grant execute on function reservar_turno(uuid, uuid, uuid, uuid, varchar, uuid) to anon, authenticated;
grant execute on function cancelar_turno(uuid, boolean) to anon, authenticated;
