import { format, parseISO, startOfDay, endOfDay } from "date-fns";
import { es } from "date-fns/locale";

export function formatFecha(iso: string): string {
  return format(parseISO(iso), "EEEE d 'de' MMMM yyyy", { locale: es });
}

export function formatHora(iso: string): string {
  return format(parseISO(iso), "HH:mm", { locale: es });
}

export function formatFechaHora(iso: string): string {
  return format(parseISO(iso), "d/M/yyyy HH:mm", { locale: es });
}

export function formatFechaCorta(iso: string): string {
  return format(parseISO(iso), "d/M/yyyy", { locale: es });
}

export function rangoDia(fecha: Date): { desde: string; hasta: string } {
  return {
    desde: startOfDay(fecha).toISOString(),
    hasta: endOfDay(fecha).toISOString(),
  };
}

export function fechaToInputValue(fecha: Date): string {
  return format(fecha, "yyyy-MM-dd");
}

export function inputValueToDate(value: string): Date {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}
