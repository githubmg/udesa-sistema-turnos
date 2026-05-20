import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TurnoEstadoBadge } from "@/components/turno-estado-badge";
import { nombreCompleto, type Turno } from "@/lib/db/types";
import { formatFechaCorta, formatHora } from "@/lib/utils/fechas";

interface TurnosTableProps {
  turnos: Turno[];
  showPaciente?: boolean;
}

export function TurnosTable({ turnos, showPaciente = false }: TurnosTableProps) {
  if (turnos.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        No hay turnos para mostrar.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Fecha</TableHead>
          <TableHead>Hora</TableHead>
          {showPaciente && <TableHead>Paciente</TableHead>}
          <TableHead>Médico</TableHead>
          <TableHead>Especialidad</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead className="text-right">Acciones</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {turnos.map((turno) => (
          <TableRow key={turno.id}>
            <TableCell>{formatFechaCorta(turno.inicio)}</TableCell>
            <TableCell>{formatHora(turno.inicio)}</TableCell>
            {showPaciente && (
              <TableCell>
                {turno.paciente?.profile
                  ? nombreCompleto(turno.paciente.profile)
                  : "—"}
              </TableCell>
            )}
            <TableCell>
              {turno.medico?.profile
                ? `Dr/a. ${nombreCompleto(turno.medico.profile)}`
                : "—"}
            </TableCell>
            <TableCell>{turno.especialidad?.nombre ?? "—"}</TableCell>
            <TableCell>
              <TurnoEstadoBadge estado={turno.estado} />
            </TableCell>
            <TableCell className="text-right">
              <Link
                href={`/turnos/${turno.id}`}
                className="text-sm font-medium text-primary hover:underline"
              >
                Ver detalle
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
