import { createClient } from "@/lib/db/server";
import { rangoDia } from "@/lib/utils/fechas";
import type { Turno } from "@/lib/db/types";

const TURNO_SELECT = `
  *,
  paciente:pacientes(*, profile:profiles(*)),
  medico:medicos(*, profile:profiles(*)),
  especialidad:especialidades(*)
`;

export async function getAgendaDia(
  medicoId: string,
  fecha: Date
): Promise<Turno[]> {
  const { desde, hasta } = rangoDia(fecha);
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("turnos")
    .select(TURNO_SELECT)
    .eq("medico_id", medicoId)
    .gte("inicio", desde)
    .lte("inicio", hasta)
    .order("inicio");

  if (error) throw new Error(error.message);
  return (data ?? []) as Turno[];
}
