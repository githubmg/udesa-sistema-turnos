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
import { AgendaAcciones } from "@/components/agenda-acciones";
import { nombreCompleto, type Turno } from "@/lib/db/types";
import { formatHora } from "@/lib/utils/fechas";
import {
  puedeCancelar,
  puedeMarcarAsistencia,
} from "@/lib/turno-rules";

interface AgendaTableProps {
  turnos: Turno[];
}

export function AgendaTable({ turnos }: AgendaTableProps) {
  if (turnos.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        No hay turnos para este médico en la fecha seleccionada.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Hora</TableHead>
          <TableHead>Paciente</TableHead>
          <TableHead>Especialidad</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead className="text-right">Acciones</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {turnos.map((turno) => (
          <TableRow key={turno.id}>
            <TableCell className="font-medium">
              {formatHora(turno.inicio)}
            </TableCell>
            <TableCell>
              {turno.paciente?.profile
                ? nombreCompleto(turno.paciente.profile)
                : "—"}
            </TableCell>
            <TableCell>{turno.especialidad?.nombre ?? "—"}</TableCell>
            <TableCell>
              <TurnoEstadoBadge estado={turno.estado} />
            </TableCell>
            <TableCell className="text-right">
              <div className="flex items-center justify-end gap-2">
                <Link
                  href={`/turnos/${turno.id}`}
                  className="text-sm text-primary hover:underline"
                >
                  Detalle
                </Link>
                {(puedeCancelar(turno) || puedeMarcarAsistencia(turno)) && (
                  <AgendaAcciones turno={turno} />
                )}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
