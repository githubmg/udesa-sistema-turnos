"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState } from "react";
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

interface AccionesTurnoProps {
  turno: Turno;
  isReceptionist: boolean;
}

export function AccionesTurno({ turno, isReceptionist }: AccionesTurnoProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [cancelOpen, setCancelOpen] = useState(false);

  const canCancel = puedeCancelar(turno);
  const canMark = isReceptionist && puedeMarcarAsistencia(turno);

  function handleCancel() {
    startTransition(async () => {
      const result = await cancelarTurnoAction(turno.id);
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success("Turno cancelado");
        setCancelOpen(false);
        router.refresh();
      }
    });
  }

  function handleAtendido() {
    startTransition(async () => {
      const result = await marcarAtendidoAction(turno.id);
      if (result?.error) toast.error(result.error);
      else {
        toast.success("Turno marcado como atendido");
        router.refresh();
      }
    });
  }

  function handleAusente() {
    startTransition(async () => {
      const result = await marcarAusenteAction(turno.id);
      if (result?.error) toast.error(result.error);
      else {
        toast.success("Turno marcado como ausente");
        router.refresh();
      }
    });
  }

  if (!canCancel && !canMark) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {canCancel && (
        <>
          <Button
            variant="destructive"
            disabled={pending}
            onClick={() => setCancelOpen(true)}
          >
            Cancelar turno
          </Button>
          <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>¿Cancelar este turno?</DialogTitle>
                <DialogDescription>
                  Esta acción liberará el horario. No se puede deshacer.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setCancelOpen(false)}>
                  Volver
                </Button>
                <Button
                  variant="destructive"
                  disabled={pending}
                  onClick={handleCancel}
                >
                  Confirmar cancelación
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}

      {canMark && (
        <>
          <Button disabled={pending} onClick={handleAtendido}>
            Marcar atendido
          </Button>
          <Button variant="outline" disabled={pending} onClick={handleAusente}>
            Marcar ausente
          </Button>
        </>
      )}
    </div>
  );
}
