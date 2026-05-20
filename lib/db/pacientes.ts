import { createClient } from "@/lib/db/server";
import type { Paciente } from "@/lib/db/types";

const PACIENTE_SELECT = `
  *,
  profile:profiles(*)
`;

export async function getPacienteByProfileId(
  profileId: string
): Promise<Paciente | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pacientes")
    .select(PACIENTE_SELECT)
    .eq("profile_id", profileId)
    .single();

  if (error) return null;
  return data as Paciente;
}

export async function getPaciente(id: string): Promise<Paciente | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pacientes")
    .select(PACIENTE_SELECT)
    .eq("id", id)
    .single();

  if (error) return null;
  return data as Paciente;
}

export async function listPacientes(): Promise<Paciente[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pacientes")
    .select(PACIENTE_SELECT)
    .order("dni");

  if (error) throw new Error(error.message);
  return (data ?? []) as Paciente[];
}
