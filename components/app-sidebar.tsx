import Link from "next/link";
import {
  CalendarDays,
  CalendarPlus,
  ClipboardList,
  LogOut,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { nombreCompleto, type Profile } from "@/lib/db/types";
import { logoutAction } from "@/app/actions/auth";

interface AppSidebarProps {
  profile: Profile;
}

export function AppSidebar({ profile }: AppSidebarProps) {
  const isRecep = profile.rol === "receptionist";

  return (
    <aside className="flex h-full w-56 flex-col border-r bg-card">
      <div className="flex items-center gap-2 px-4 py-5">
        <Stethoscope className="size-6 text-primary" />
        <div>
          <p className="text-sm font-semibold">Clínica UDESA</p>
          <p className="text-xs text-muted-foreground">Turnos médicos</p>
        </div>
      </div>
      <Separator />
      <nav className="flex flex-1 flex-col gap-1 p-3">
        <Link
          href="/turnos"
          className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
        >
          <ClipboardList className="size-4" />
          Mis turnos
        </Link>
        <Link
          href="/turnos/nuevo"
          className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
        >
          <CalendarPlus className="size-4" />
          Reservar turno
        </Link>
        {isRecep && (
          <Link
            href="/agenda"
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            <CalendarDays className="size-4" />
            Agenda del día
          </Link>
        )}
      </nav>
      <Separator />
      <div className="p-4">
        <p className="text-sm font-medium">{nombreCompleto(profile)}</p>
        <p className="text-xs text-muted-foreground capitalize">
          {profile.rol === "receptionist" ? "Recepcionista" : "Paciente"}
        </p>
        <form action={logoutAction} className="mt-3">
          <Button type="submit" variant="outline" size="sm" className="w-full">
            <LogOut className="size-4" />
            Cerrar sesión
          </Button>
        </form>
      </div>
    </aside>
  );
}
