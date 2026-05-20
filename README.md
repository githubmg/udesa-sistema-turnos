# Sistema de reserva de turnos médicos

Next.js 15 (App Router) + Supabase + shadcn/ui + Tailwind.

## Requisitos

- Node.js 20+
- [Supabase CLI](https://supabase.com/docs/guides/cli)

## Arranque local

```bash
# Base de datos (migraciones + seed)
supabase start
supabase db reset

# App
npm install
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

## Cuentas de prueba (seed)

Contraseña para todas: `demo1234`

| Rol | Email |
|-----|-------|
| Paciente | `sofia.fernandez@mail.test` |
| Recepcionista | `carla.mendez@clinica.test` |

## Capacidades

**Paciente**
- Listar sus turnos (filtros por estado y rango de fechas)
- Ver detalle
- Reservar (especialidad → médico → slot → confirmar)
- Cancelar si está `requested` o `confirmed` y es a futuro

**Recepcionista** (`profiles.rol = 'receptionist'`)
- Todo lo anterior para cualquier paciente
- Agenda del día por médico
- Marcar atendido / ausente

## Estructura

- `lib/db/` — capa de acceso a datos (Supabase)
- `app/(app)/` — rutas protegidas
- `supabase/migrations/` — schema + RPC `reservar_turno` / `cancelar_turno`
