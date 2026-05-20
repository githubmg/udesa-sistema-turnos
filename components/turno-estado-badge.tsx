import { Badge } from "@/components/ui/badge";
import {
  estadoTurnoLabel,
  estadoTurnoVariant,
  type EstadoTurno,
} from "@/lib/db/types";

export function TurnoEstadoBadge({ estado }: { estado: EstadoTurno }) {
  return (
    <Badge variant={estadoTurnoVariant(estado)}>{estadoTurnoLabel(estado)}</Badge>
  );
}
