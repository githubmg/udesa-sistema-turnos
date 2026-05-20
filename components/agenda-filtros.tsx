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
import { nombreCompleto, type Medico } from "@/lib/db/types";

interface AgendaFiltrosProps {
  medicos: Medico[];
  medicoId: string;
  fecha: string;
}

export function AgendaFiltros({
  medicos,
  medicoId,
  fecha,
}: AgendaFiltrosProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fechaDate = fecha ? new Date(fecha + "T12:00:00") : new Date();

  const update = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(key, value);
      if (key === "medico" && !params.has("fecha")) {
        params.set("fecha", fecha);
      }
      router.push(`/agenda?${params.toString()}`);
    },
    [router, searchParams, fecha]
  );

  return (
    <div className="flex flex-wrap items-end gap-4 rounded-lg border bg-card p-4">
      <div className="space-y-2">
        <Label>Médico</Label>
        <Select value={medicoId} onValueChange={(v) => update("medico", v)}>
          <SelectTrigger className="w-[260px]">
            <SelectValue placeholder="Elegir médico" />
          </SelectTrigger>
          <SelectContent>
            {medicos.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                Dr/a. {m.profile ? nombreCompleto(m.profile) : m.matricula}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Fecha</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn("w-[180px] justify-start text-left font-normal")}
            >
              <CalendarIcon className="mr-2 size-4" />
              {format(fechaDate, "d/M/yyyy", { locale: es })}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={fechaDate}
              onSelect={(d) => {
                if (d) update("fecha", d.toISOString().slice(0, 10));
              }}
            />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
