export type EstadoTurno =
  | "requested"
  | "confirmed"
  | "cancelled_by_patient"
  | "cancelled_by_clinic"
  | "to_reschedule"
  | "no_show"
  | "completed";

export type RolUsuario =
  | "patient"
  | "receptionist"
  | "agent"
  | "admin"
  | "doctor";

export type EstadoSlot = "disponible" | "reservado" | "bloqueado";

export type OrigenTurno = "web" | "recepcion" | "agente";

export interface Profile {
  id: string;
  rol: RolUsuario;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string | null;
  created_at: string;
  updated_at: string;
}

export interface Paciente {
  id: string;
  profile_id: string;
  dni: string;
  fecha_nacimiento: string | null;
  cobertura: string | null;
  created_at: string;
  updated_at: string;
  profile?: Profile;
}

export interface Medico {
  id: string;
  profile_id: string;
  matricula: string;
  activo: boolean;
  created_at: string;
  updated_at: string;
  profile?: Profile;
}

export interface Especialidad {
  id: string;
  nombre: string;
  created_at: string;
  updated_at: string;
}

export interface Slot {
  id: string;
  medico_id: string;
  inicio: string;
  fin: string;
  estado: EstadoSlot;
  created_at: string;
  updated_at: string;
}

export interface Turno {
  id: string;
  paciente_id: string;
  medico_id: string;
  especialidad_id: string;
  slot_id: string | null;
  inicio: string;
  fin: string;
  estado: EstadoTurno;
  origen: OrigenTurno;
  notas: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  paciente?: Paciente;
  medico?: Medico;
  especialidad?: Especialidad;
  slot?: Slot | null;
}

export const ESTADOS_TURNO: EstadoTurno[] = [
  "requested",
  "confirmed",
  "cancelled_by_patient",
  "cancelled_by_clinic",
  "to_reschedule",
  "no_show",
  "completed",
];

export const ESTADOS_ACTIVOS: EstadoTurno[] = ["requested", "confirmed"];

export function estadoTurnoLabel(estado: EstadoTurno): string {
  const labels: Record<EstadoTurno, string> = {
    requested: "Solicitado",
    confirmed: "Confirmado",
    cancelled_by_patient: "Cancelado (paciente)",
    cancelled_by_clinic: "Cancelado (clínica)",
    to_reschedule: "A reprogramar",
    no_show: "Ausente",
    completed: "Atendido",
  };
  return labels[estado];
}

export function estadoTurnoVariant(
  estado: EstadoTurno
): "default" | "secondary" | "destructive" | "outline" {
  switch (estado) {
    case "confirmed":
      return "default";
    case "requested":
      return "secondary";
    case "completed":
      return "outline";
    case "no_show":
    case "cancelled_by_patient":
    case "cancelled_by_clinic":
      return "destructive";
    default:
      return "secondary";
  }
}

export function nombreCompleto(
  profile: Pick<Profile, "nombre" | "apellido">
): string {
  return `${profile.nombre} ${profile.apellido}`;
}
