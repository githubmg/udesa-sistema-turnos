import { createClient } from "@/lib/db/server";
import type { Slot } from "@/lib/db/types";

export async function listSlotsDisponibles(
  medicoId: string,
  desde?: string,
  hasta?: string
): Promise<Slot[]> {
  const supabase = await createClient();
  let query = supabase
    .from("slots")
    .select("*")
    .eq("medico_id", medicoId)
    .eq("estado", "disponible")
    .gt("inicio", new Date().toISOString())
    .order("inicio");

  if (desde) query = query.gte("inicio", desde);
  if (hasta) query = query.lte("inicio", hasta);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Slot[];
}
