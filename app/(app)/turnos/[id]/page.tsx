import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TurnoEstadoBadge } from "@/components/turno-estado-badge";
import { AccionesTurno } from "@/components/acciones-turno";
import { isReceptionist } from "@/lib/db/auth";
import { getTurno } from "@/lib/db/turnos";
import { nombreCompleto } from "@/lib/db/types";
import { formatFecha, formatFechaHora, formatHora } from "@/lib/utils/fechas";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function TurnoDetallePage({ params }: PageProps) {
  const { id } = await params;
  const [turno, recep] = await Promise.all([getTurno(id), isReceptionist()]);

  if (!turno) notFound();

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link href="/turnos">
          <ArrowLeft className="size-4" />
          Volver a turnos
        </Link>
      </Button>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Detalle del turno</h1>
          <p className="text-muted-foreground">
            {formatFecha(turno.inicio)} · {formatHora(turno.inicio)}
          </p>
        </div>
        <TurnoEstadoBadge estado={turno.estado} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
          {recep && turno.paciente?.profile && (
            <div>
              <p className="font-medium text-muted-foreground">Paciente</p>
              <p>{nombreCompleto(turno.paciente.profile)}</p>
              <p className="text-muted-foreground">
                DNI {turno.paciente.dni}
                {turno.paciente.cobertura &&
                  ` · ${turno.paciente.cobertura}`}
              </p>
            </div>
          )}
          <div>
            <p className="font-medium text-muted-foreground">Médico</p>
            <p>
              Dr/a.{" "}
              {turno.medico?.profile
                ? nombreCompleto(turno.medico.profile)
                : "—"}
            </p>
            <p className="text-muted-foreground">
              Mat. {turno.medico?.matricula}
            </p>
          </div>
          <div>
            <p className="font-medium text-muted-foreground">Especialidad</p>
            <p>{turno.especialidad?.nombre ?? "—"}</p>
          </div>
          <div>
            <p className="font-medium text-muted-foreground">Horario</p>
            <p>
              {formatHora(turno.inicio)} – {formatHora(turno.fin)}
            </p>
          </div>
          <div>
            <p className="font-medium text-muted-foreground">Origen</p>
            <p className="capitalize">{turno.origen}</p>
          </div>
          <div>
            <p className="font-medium text-muted-foreground">Creado</p>
            <p>{formatFechaHora(turno.created_at)}</p>
          </div>
          {turno.notas && (
            <div className="sm:col-span-2">
              <p className="font-medium text-muted-foreground">Notas</p>
              <p>{turno.notas}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <AccionesTurno turno={turno} isReceptionist={recep} />
    </div>
  );
}
