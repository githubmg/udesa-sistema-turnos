import { redirect } from "next/navigation";
import { createClient } from "@/lib/db/server";
import type { Paciente, Profile, RolUsuario } from "@/lib/db/types";

export async function getSession() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error || !data) return null;
  return data as Profile;
}

export async function getPacienteForCurrentUser(): Promise<Paciente | null> {
  const profile = await getCurrentProfile();
  if (!profile || profile.rol !== "patient") return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pacientes")
    .select("*")
    .eq("profile_id", profile.id)
    .single();

  if (error || !data) return null;
  return data as Paciente;
}

export async function requireAuth(): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  return profile;
}

export async function requireRole(roles: RolUsuario[]): Promise<Profile> {
  const profile = await requireAuth();
  if (!roles.includes(profile.rol)) redirect("/turnos");
  return profile;
}

export async function isReceptionist(): Promise<boolean> {
  const profile = await getCurrentProfile();
  return profile?.rol === "receptionist";
}

export async function isPatient(): Promise<boolean> {
  const profile = await getCurrentProfile();
  return profile?.rol === "patient";
}
