import { createClient } from "@/lib/db/server";
import type { Medico } from "@/lib/db/types";

const MEDICO_SELECT = `
  *,
  profile:profiles(*)
`;

export async function listMedicosActivos(): Promise<Medico[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("medicos")
    .select(MEDICO_SELECT)
    .eq("activo", true)
    .order("created_at");

  if (error) throw new Error(error.message);
  return (data ?? []) as Medico[];
}

export async function listMedicosPorEspecialidad(
  especialidadId: string
): Promise<Medico[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("medicos_especialidades")
    .select(`medico:medicos(${MEDICO_SELECT})`)
    .eq("especialidad_id", especialidadId);

  if (error) throw new Error(error.message);

  const medicos = (data ?? [])
    .map((row) => row.medico as Medico | Medico[] | null)
    .flatMap((m) => (Array.isArray(m) ? m : m ? [m] : []))
    .filter((m) => m.activo);

  return medicos;
}

export async function getMedico(id: string): Promise<Medico | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("medicos")
    .select(MEDICO_SELECT)
    .eq("id", id)
    .single();

  if (error) return null;
  return data as Medico;
}
