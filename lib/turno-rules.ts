import type { Turno } from "@/lib/db/types";

export function puedeCancelar(turno: Turno): boolean {
  return (
    ["requested", "confirmed"].includes(turno.estado) &&
    new Date(turno.inicio) > new Date()
  );
}

export function puedeMarcarAsistencia(turno: Turno): boolean {
  return (
    ["requested", "confirmed"].includes(turno.estado) &&
    new Date(turno.inicio) <= new Date()
  );
}
