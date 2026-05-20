"use client";

import { useMemo, useTransition } from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { reservarTurnoAction } from "@/app/actions/turnos";
import {
  nombreCompleto,
  type Especialidad,
  type Medico,
  type Paciente,
  type Slot,
} from "@/lib/db/types";
import { Check, ChevronsUpDown } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface ReservaWizardProps {
  isReceptionist: boolean;
  pacienteActual: Paciente | null;
  pacientes: Paciente[];
  especialidades: Especialidad[];
  medicos: Medico[];
  slots: Slot[];
  pacienteId: string;
  especialidadId: string;
  medicoId: string;
  slotId: string;
}

export function ReservaWizard({
  isReceptionist,
  pacienteActual,
  pacientes,
  especialidades,
  medicos,
  slots,
  pacienteId,
  especialidadId,
  medicoId,
  slotId,
}: ReservaWizardProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [pacienteOpen, setPacienteOpen] = useState(false);

  const selectedPaciente =
    pacientes.find((p) => p.id === pacienteId) ?? pacienteActual;
  const selectedEsp = especialidades.find((e) => e.id === especialidadId);
  const selectedMedico = medicos.find((m) => m.id === medicoId);
  const selectedSlot = slots.find((s) => s.id === slotId);

  const effectivePacienteId = pacienteId || pacienteActual?.id || "";

  const baseParams = new URLSearchParams();
  if (effectivePacienteId) baseParams.set("paciente", effectivePacienteId);

  const slotsPorDia = useMemo(() => {
    const map = new Map<string, Slot[]>();
    for (const slot of slots) {
      const dia = format(parseISO(slot.inicio), "yyyy-MM-dd");
      if (!map.has(dia)) map.set(dia, []);
      map.get(dia)!.push(slot);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [slots]);

  const step = slotId
    ? "confirmar"
    : medicoId
      ? "slot"
      : especialidadId
        ? "medico"
        : effectivePacienteId || !isReceptionist
          ? "especialidad"
          : "paciente";

  function confirmar() {
    if (!effectivePacienteId || !medicoId || !especialidadId || !slotId) {
      toast.error("Completá todos los pasos");
      return;
    }
    startTransition(async () => {
      const result = await reservarTurnoAction({
        pacienteId: effectivePacienteId,
        medicoId,
        especialidadId,
        slotId,
      });
      if (result?.error) toast.error(result.error);
    });
  }

  return (
    <div className="space-y-6">
      {step === "paciente" && isReceptionist && (
        <Card>
          <CardHeader>
            <CardTitle>1. Elegir paciente</CardTitle>
          </CardHeader>
          <CardContent>
            <Popover open={pacienteOpen} onOpenChange={setPacienteOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  className="w-full max-w-md justify-between"
                >
                  {selectedPaciente?.profile
                    ? `${nombreCompleto(selectedPaciente.profile)} — DNI ${selectedPaciente.dni}`
                    : "Buscar paciente..."}
                  <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[400px] p-0" align="start">
                <Command>
                  <CommandInput placeholder="Buscar por nombre o DNI..." />
                  <CommandList>
                    <CommandEmpty>Sin resultados.</CommandEmpty>
                    <CommandGroup>
                      {pacientes.map((p) => (
                        <CommandItem
                          key={p.id}
                          value={`${p.profile?.nombre} ${p.profile?.apellido} ${p.dni}`}
                          onSelect={() => {
                            router.push(
                              `/turnos/nuevo?paciente=${p.id}`
                            );
                            setPacienteOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 size-4",
                              pacienteId === p.id ? "opacity-100" : "opacity-0"
                            )}
                          />
                          {p.profile
                            ? `${nombreCompleto(p.profile)} (${p.dni})`
                            : p.dni}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </CardContent>
        </Card>
      )}

      {step === "especialidad" && (
        <Card>
          <CardHeader>
            <CardTitle>
              {isReceptionist ? "2" : "1"}. Elegir especialidad
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {especialidades.map((esp) => {
              const p = new URLSearchParams(baseParams);
              p.set("especialidad", esp.id);
              return (
                <Button key={esp.id} variant="outline" className="h-auto py-4" asChild>
                  <Link href={`/turnos/nuevo?${p.toString()}`}>{esp.nombre}</Link>
                </Button>
              );
            })}
          </CardContent>
        </Card>
      )}

      {step === "medico" && (
        <Card>
          <CardHeader>
            <CardTitle>
              {isReceptionist ? "3" : "2"}. Elegir médico — {selectedEsp?.nombre}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            {medicos.length === 0 ? (
              <p className="text-muted-foreground">
                No hay médicos para esta especialidad.
              </p>
            ) : (
              medicos.map((m) => {
                const p = new URLSearchParams(baseParams);
                p.set("especialidad", especialidadId);
                p.set("medico", m.id);
                return (
                  <Button key={m.id} variant="outline" className="h-auto justify-start py-3" asChild>
                    <Link href={`/turnos/nuevo?${p.toString()}`}>
                      Dr/a. {m.profile ? nombreCompleto(m.profile) : m.matricula}
                      <span className="ml-2 text-xs text-muted-foreground">
                        Mat. {m.matricula}
                      </span>
                    </Link>
                  </Button>
                );
              })
            )}
          </CardContent>
        </Card>
      )}

      {step === "slot" && (
        <Card>
          <CardHeader>
            <CardTitle>
              {isReceptionist ? "4" : "3"}. Elegir horario — Dr/a.{" "}
              {selectedMedico?.profile
                ? nombreCompleto(selectedMedico.profile)
                : ""}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {slotsPorDia.length === 0 ? (
              <p className="text-muted-foreground">
                No hay horarios disponibles en los próximos días.
              </p>
            ) : (
              slotsPorDia.map(([dia, diaSlots]) => (
                <div key={dia}>
                  <p className="mb-2 text-sm font-medium capitalize">
                    {format(parseISO(diaSlots[0].inicio), "EEEE d MMMM", {
                      locale: es,
                    })}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {diaSlots.map((slot) => {
                      const p = new URLSearchParams(baseParams);
                      p.set("especialidad", especialidadId);
                      p.set("medico", medicoId);
                      p.set("slot", slot.id);
                      return (
                        <Button key={slot.id} size="sm" variant="outline" asChild>
                          <Link href={`/turnos/nuevo?${p.toString()}`}>
                            {format(parseISO(slot.inicio), "HH:mm")}
                          </Link>
                        </Button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {step === "confirmar" && selectedSlot && (
        <Card>
          <CardHeader>
            <CardTitle>
              {isReceptionist ? "5" : "4"}. Confirmar reserva
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {selectedPaciente?.profile && (
              <p>
                <span className="font-medium">Paciente:</span>{" "}
                {nombreCompleto(selectedPaciente.profile)}
              </p>
            )}
            <p>
              <span className="font-medium">Especialidad:</span>{" "}
              {selectedEsp?.nombre}
            </p>
            <p>
              <span className="font-medium">Médico:</span> Dr/a.{" "}
              {selectedMedico?.profile
                ? nombreCompleto(selectedMedico.profile)
                : "—"}
            </p>
            <p>
              <span className="font-medium">Fecha y hora:</span>{" "}
              {format(parseISO(selectedSlot.inicio), "EEEE d MMMM yyyy HH:mm", {
                locale: es,
              })}
            </p>
            <div className="flex gap-2 pt-4">
              <Button variant="outline" asChild>
                <Link
                  href={`/turnos/nuevo?${(() => {
                    const p = new URLSearchParams(baseParams);
                    p.set("especialidad", especialidadId);
                    p.set("medico", medicoId);
                    return p.toString();
                  })()}`}
                >
                  Volver
                </Link>
              </Button>
              <Button disabled={pending} onClick={confirmar}>
                {pending ? "Reservando..." : "Confirmar turno"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
