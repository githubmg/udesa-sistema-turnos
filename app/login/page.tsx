import { LoginForm } from "@/components/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Stethoscope } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <Stethoscope className="size-10 text-primary" />
          <h1 className="text-2xl font-bold">Clínica UDESA</h1>
          <p className="text-sm text-muted-foreground">
            Sistema de reserva de turnos médicos
          </p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Iniciar sesión</CardTitle>
            <CardDescription>
              Usá las credenciales del seed de desarrollo (contraseña:{" "}
              <code className="rounded bg-muted px-1">demo1234</code>)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
            <div className="mt-4 space-y-1 text-xs text-muted-foreground">
              <p className="font-medium">Cuentas de prueba:</p>
              <p>Paciente: sofia.fernandez@mail.test</p>
              <p>Recepción: carla.mendez@clinica.test</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
