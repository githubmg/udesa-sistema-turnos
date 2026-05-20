import { createClient } from "@/lib/db/server";
import type { Especialidad } from "@/lib/db/types";

export async function listEspecialidades(): Promise<Especialidad[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("especialidades")
    .select("*")
    .order("nombre");

  if (error) throw new Error(error.message);
  return (data ?? []) as Especialidad[];
}
