"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/db/server";

export async function loginAction(
  formData: FormData
): Promise<{ error?: string } | void> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: error.message };
  }

  redirect("/turnos");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
