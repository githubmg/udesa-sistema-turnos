import { createClient } from "@/lib/db/server";
import {
  getCurrentProfile,
  getPacienteForCurrentUser,
  isReceptionist,
} from "@/lib/db/auth";
import type { EstadoTurno, OrigenTurno, Turno } from "@/lib/db/types";

const TURNO_SELECT = `
  *,
  paciente:pacientes(*, profile:profiles(*)),
  medico:medicos(*, profile:profiles(*)),
  especialidad:especialidades(*),
  slot:slots(*)
`;

export interface ListTurnosFilters {
  pacienteId?: string;
  estado?: EstadoTurno | EstadoTurno[];
  desde?: string;
  hasta?: string;
}

export async function listTurnos(
  filters: ListTurnosFilters = {}
): Promise<Turno[]> {
  const supabase = await createClient();
  const recep = await isReceptionist();

  let query = supabase.from("turnos").select(TURNO_SELECT).order("inicio", {
    ascending: false,
  });

  if (!recep) {
    const paciente = await getPacienteForCurrentUser();
    if (!paciente) return [];
    query = query.eq("paciente_id", paciente.id);
  } else if (filters.pacienteId) {
    query = query.eq("paciente_id", filters.pacienteId);
  }

  if (filters.estado) {
    const estados = Array.isArray(filters.estado)
      ? filters.estado
      : [filters.estado];
    query = query.in("estado", estados);
  }

  if (filters.desde) query = query.gte("inicio", filters.desde);
  if (filters.hasta) query = query.lte("inicio", filters.hasta);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Turno[];
}

export async function getTurno(id: string): Promise<Turno | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("turnos")
    .select(TURNO_SELECT)
    .eq("id", id)
    .single();

  if (error) return null;
  const turno = data as Turno;

  const recep = await isReceptionist();
  if (!recep) {
    const paciente = await getPacienteForCurrentUser();
    if (!paciente || turno.paciente_id !== paciente.id) return null;
  }

  return turno;
}

export async function crearTurno(params: {
  pacienteId: string;
  medicoId: string;
  especialidadId: string;
  slotId: string;
  origen: OrigenTurno;
}): Promise<string> {
  const supabase = await createClient();
  const profile = await getCurrentProfile();
  if (!profile) throw new Error("No autenticado");

  const recep = profile.rol === "receptionist";
  if (!recep) {
    const paciente = await getPacienteForCurrentUser();
    if (!paciente || paciente.id !== params.pacienteId) {
      throw new Error("No autorizado para reservar en nombre de otro paciente");
    }
  }

  const { data, error } = await supabase.rpc("reservar_turno", {
    p_paciente_id: params.pacienteId,
    p_medico_id: params.medicoId,
    p_especialidad_id: params.especialidadId,
    p_slot_id: params.slotId,
    p_origen: params.origen,
    p_created_by: profile.id,
  });

  if (error) throw new Error(error.message);
  return data as string;
}

export async function cancelarTurno(turnoId: string): Promise<void> {
  const turno = await getTurno(turnoId);
  if (!turno) throw new Error("Turno no encontrado");

  const recep = await isReceptionist();
  const supabase = await createClient();

  const { error } = await supabase.rpc("cancelar_turno", {
    p_turno_id: turnoId,
    p_por_clinica: recep,
  });

  if (error) throw new Error(error.message);
}

export async function marcarAtendido(turnoId: string): Promise<void> {
  await requireReceptionistForTurno(turnoId);
  const supabase = await createClient();
  const { error } = await supabase
    .from("turnos")
    .update({ estado: "completed" })
    .eq("id", turnoId);

  if (error) throw new Error(error.message);
}

export async function marcarAusente(turnoId: string): Promise<void> {
  await requireReceptionistForTurno(turnoId);
  const supabase = await createClient();
  const { error } = await supabase
    .from("turnos")
    .update({ estado: "no_show" })
    .eq("id", turnoId);

  if (error) throw new Error(error.message);
}

async function requireReceptionistForTurno(turnoId: string): Promise<Turno> {
  const recep = await isReceptionist();
  if (!recep) throw new Error("Solo recepción puede realizar esta acción");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("turnos")
    .select("*")
    .eq("id", turnoId)
    .single();

  if (error || !data) throw new Error("Turno no encontrado");

  const turno = data as Turno;
  if (!["requested", "confirmed"].includes(turno.estado)) {
    throw new Error("El turno no admite cambio de asistencia en este estado");
  }
  if (new Date(turno.inicio) > new Date()) {
    throw new Error("Solo se puede marcar asistencia después del horario del turno");
  }

  return turno;
}

export { puedeCancelar, puedeMarcarAsistencia } from "@/lib/turno-rules";
