"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import {
  ESTADOS_TURNO,
  estadoTurnoLabel,
  nombreCompleto,
  type EstadoTurno,
  type Paciente,
} from "@/lib/db/types";

interface FiltrosTurnosProps {
  pacientes?: Paciente[];
  showPacienteFilter?: boolean;
}

export function FiltrosTurnos({
  pacientes = [],
  showPacienteFilter = false,
}: FiltrosTurnosProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateParams = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(key, value);
      else params.delete(key);
      router.push(`/turnos?${params.toString()}`);
    },
    [router, searchParams]
  );

  const estado = searchParams.get("estado") ?? "";
  const pacienteId = searchParams.get("paciente") ?? "";
  const desdeStr = searchParams.get("desde");
  const hastaStr = searchParams.get("hasta");
  const desde = desdeStr ? new Date(desdeStr) : undefined;
  const hasta = hastaStr ? new Date(hastaStr) : undefined;

  const limpiar = () => router.push("/turnos");

  return (
    <div className="flex flex-wrap items-end gap-4 rounded-lg border bg-card p-4">
      <div className="space-y-2">
        <Label>Estado</Label>
        <Select
          value={estado || "todos"}
          onValueChange={(v) =>
            updateParams("estado", v === "todos" ? null : v)
          }
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos</SelectItem>
            {ESTADOS_TURNO.map((e) => (
              <SelectItem key={e} value={e}>
                {estadoTurnoLabel(e as EstadoTurno)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {showPacienteFilter && pacientes.length > 0 && (
        <div className="space-y-2">
          <Label>Paciente</Label>
          <Select
            value={pacienteId || "todos"}
            onValueChange={(v) =>
              updateParams("paciente", v === "todos" ? null : v)
            }
          >
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los pacientes</SelectItem>
              {pacientes.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.profile
                    ? `${nombreCompleto(p.profile)} (${p.dni})`
                    : p.dni}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-2">
        <Label>Desde</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-[160px] justify-start text-left font-normal",
                !desde && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 size-4" />
              {desde
                ? format(desde, "d/M/yyyy", { locale: es })
                : "Elegir fecha"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={desde}
              onSelect={(d) =>
                updateParams("desde", d ? d.toISOString().slice(0, 10) : null)
              }
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="space-y-2">
        <Label>Hasta</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-[160px] justify-start text-left font-normal",
                !hasta && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 size-4" />
              {hasta
                ? format(hasta, "d/M/yyyy", { locale: es })
                : "Elegir fecha"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={hasta}
              onSelect={(d) =>
                updateParams("hasta", d ? d.toISOString().slice(0, 10) : null)
              }
            />
          </PopoverContent>
        </Popover>
      </div>

      <Button variant="ghost" onClick={limpiar}>
        Limpiar filtros
      </Button>
    </div>
  );
}
