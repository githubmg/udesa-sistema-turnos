import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReservaWizard } from "@/components/reserva-wizard";
import {
  getPacienteForCurrentUser,
  isReceptionist,
} from "@/lib/db/auth";
import { listEspecialidades } from "@/lib/db/especialidades";
import { listMedicosPorEspecialidad } from "@/lib/db/medicos";
import { listPacientes } from "@/lib/db/pacientes";
import { listSlotsDisponibles } from "@/lib/db/slots";

interface PageProps {
  searchParams: Promise<{
    paciente?: string;
    especialidad?: string;
    medico?: string;
    slot?: string;
  }>;
}

export default async function NuevoTurnoPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const recep = await isReceptionist();
  const pacienteActual = recep ? null : await getPacienteForCurrentUser();

  const especialidades = await listEspecialidades();
  const medicos = params.especialidad
    ? await listMedicosPorEspecialidad(params.especialidad)
    : [];
  const slots = params.medico
    ? await listSlotsDisponibles(params.medico)
    : [];
  const pacientes = recep ? await listPacientes() : [];

  const pacienteId =
    params.paciente ?? pacienteActual?.id ?? "";

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link href="/turnos">
          <ArrowLeft className="size-4" />
          Volver a turnos
        </Link>
      </Button>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reservar turno</h1>
        <p className="text-muted-foreground">
          {recep
            ? "Reservá un turno para cualquier paciente"
            : "Elegí especialidad, médico y horario disponible"}
        </p>
      </div>

      <ReservaWizard
        isReceptionist={recep}
        pacienteActual={pacienteActual}
        pacientes={pacientes}
        especialidades={especialidades}
        medicos={medicos}
        slots={slots}
        pacienteId={pacienteId}
        especialidadId={params.especialidad ?? ""}
        medicoId={params.medico ?? ""}
        slotId={params.slot ?? ""}
      />
    </div>
  );
}
