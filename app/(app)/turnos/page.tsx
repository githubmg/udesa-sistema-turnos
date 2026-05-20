import Link from "next/link";
import { Suspense } from "react";
import { CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FiltrosTurnos } from "@/components/filtros-turnos";
import { TurnosTable } from "@/components/turnos-table";
import { isReceptionist } from "@/lib/db/auth";
import { listPacientes } from "@/lib/db/pacientes";
import { listTurnos } from "@/lib/db/turnos";
import type { EstadoTurno } from "@/lib/db/types";
import { endOfDay, startOfDay } from "date-fns";

interface PageProps {
  searchParams: Promise<{
    estado?: string;
    paciente?: string;
    desde?: string;
    hasta?: string;
  }>;
}

export default async function TurnosPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const recep = await isReceptionist();

  const filters: Parameters<typeof listTurnos>[0] = {};

  if (params.estado) {
    filters.estado = params.estado as EstadoTurno;
  }
  if (recep && params.paciente) {
    filters.pacienteId = params.paciente;
  }
  if (params.desde) {
    filters.desde = startOfDay(new Date(params.desde)).toISOString();
  }
  if (params.hasta) {
    filters.hasta = endOfDay(new Date(params.hasta)).toISOString();
  }

  const [turnos, pacientes] = await Promise.all([
    listTurnos(filters),
    recep ? listPacientes() : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {recep ? "Turnos" : "Mis turnos"}
          </h1>
          <p className="text-muted-foreground">
            {recep
              ? "Listado de turnos de todos los pacientes"
              : "Historial y próximos turnos"}
          </p>
        </div>
        <Button asChild>
          <Link href="/turnos/nuevo">
            <CalendarPlus className="size-4" />
            Reservar turno
          </Link>
        </Button>
      </div>

      <Suspense fallback={null}>
        <FiltrosTurnos
          pacientes={pacientes}
          showPacienteFilter={recep}
        />
      </Suspense>

      <TurnosTable turnos={turnos} showPaciente={recep} />
    </div>
  );
}
