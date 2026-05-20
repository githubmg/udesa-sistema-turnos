"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  cancelarTurnoAction,
  marcarAtendidoAction,
  marcarAusenteAction,
} from "@/app/actions/turnos";
import {
  puedeCancelar,
  puedeMarcarAsistencia,
} from "@/lib/turno-rules";
import type { Turno } from "@/lib/db/types";

export function AgendaAcciones({ turno }: { turno: Turno }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const canCancel = puedeCancelar(turno);
  const canMark = puedeMarcarAsistencia(turno);

  function run(action: () => Promise<{ error?: string; success?: boolean }>) {
    startTransition(async () => {
      const result = await action();
      if (result?.error) toast.error(result.error);
      else {
        toast.success("Actualizado");
        router.refresh();
      }
    });
  }

  return (
    <div className="flex gap-1">
      {canMark && (
        <>
          <Button
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() => run(() => marcarAtendidoAction(turno.id))}
          >
            Atendido
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={pending}
            onClick={() => run(() => marcarAusenteAction(turno.id))}
          >
            Ausente
          </Button>
        </>
      )}
      {canCancel && (
        <Button
          size="sm"
          variant="destructive"
          disabled={pending}
          onClick={() => run(() => cancelarTurnoAction(turno.id))}
        >
          Cancelar
        </Button>
      )}
    </div>
  );
}
