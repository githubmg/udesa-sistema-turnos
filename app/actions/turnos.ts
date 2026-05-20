"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  cancelarTurno,
  crearTurno,
  marcarAtendido,
  marcarAusente,
} from "@/lib/db/turnos";
import type { OrigenTurno } from "@/lib/db/types";
import { isReceptionist } from "@/lib/db/auth";

export async function reservarTurnoAction(params: {
  pacienteId: string;
  medicoId: string;
  especialidadId: string;
  slotId: string;
}) {
  try {
    const recep = await isReceptionist();
    const origen: OrigenTurno = recep ? "recepcion" : "web";
    const turnoId = await crearTurno({ ...params, origen });
    revalidatePath("/turnos");
    redirect(`/turnos/${turnoId}`);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Error al reservar" };
  }
}

export async function cancelarTurnoAction(turnoId: string) {
  try {
    await cancelarTurno(turnoId);
    revalidatePath("/turnos");
    revalidatePath(`/turnos/${turnoId}`);
    revalidatePath("/agenda");
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Error al cancelar" };
  }
}

export async function marcarAtendidoAction(turnoId: string) {
  try {
    await marcarAtendido(turnoId);
    revalidatePath("/turnos");
    revalidatePath(`/turnos/${turnoId}`);
    revalidatePath("/agenda");
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Error al marcar atendido" };
  }
}

export async function marcarAusenteAction(turnoId: string) {
  try {
    await marcarAusente(turnoId);
    revalidatePath("/turnos");
    revalidatePath(`/turnos/${turnoId}`);
    revalidatePath("/agenda");
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Error al marcar ausente" };
  }
}
