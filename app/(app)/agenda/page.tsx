import { Suspense } from "react";
import { requireRole } from "@/lib/db/auth";
import { getAgendaDia } from "@/lib/db/agenda";
import { listMedicosActivos } from "@/lib/db/medicos";
import { AgendaTable } from "@/components/agenda-table";
import { AgendaFiltros } from "@/components/agenda-filtros";
import { formatFecha, inputValueToDate } from "@/lib/utils/fechas";

interface PageProps {
  searchParams: Promise<{
    medico?: string;
    fecha?: string;
  }>;
}

export default async function AgendaPage({ searchParams }: PageProps) {
  await requireRole(["receptionist"]);
  const params = await searchParams;
  const medicos = await listMedicosActivos();

  const fecha = params.fecha
    ? inputValueToDate(params.fecha)
    : new Date();
  const medicoId = params.medico ?? medicos[0]?.id ?? "";

  const turnos =
    medicoId ? await getAgendaDia(medicoId, fecha) : [];

  const medicoSeleccionado = medicos.find((m) => m.id === medicoId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Agenda del día</h1>
        <p className="text-muted-foreground">
          Turnos por médico y fecha
        </p>
      </div>

      <Suspense fallback={null}>
        <AgendaFiltros
          medicos={medicos}
          medicoId={medicoId}
          fecha={params.fecha ?? fecha.toISOString().slice(0, 10)}
        />
      </Suspense>

      {medicoSeleccionado && (
        <p className="text-sm text-muted-foreground">
          {formatFecha(fecha.toISOString())} — Dr/a.{" "}
          {medicoSeleccionado.profile
            ? `${medicoSeleccionado.profile.nombre} ${medicoSeleccionado.profile.apellido}`
            : medicoSeleccionado.matricula}
        </p>
      )}

      <AgendaTable turnos={turnos} />
    </div>
  );
}
