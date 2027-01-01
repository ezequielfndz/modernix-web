"use server";

import { redirect } from "next/navigation";
import { accountsReady, userClient } from "@/lib/session";

export interface AuthState {
  message: string;
  email: string;
}

export async function authenticate(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "").trim().slice(0, 120);
  const password = String(form.get("password") ?? "").slice(0, 72);
  const signUp = form.get("modo") === "crear";
  const fail = (message: string) => ({ message, email });

  if (!accountsReady) return fail("Las cuentas necesitan la base conectada.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Revisá el email.");
  if (password.length < 8) return fail("La contraseña tiene que tener al menos 8 caracteres.");

  const auth = (await userClient()).auth;
  if (signUp) {
    const { data, error } = await auth.signUp({ email, password });
    if (error) return fail("No pudimos crear la cuenta. Si ya tenés una, ingresá.");
    if (!data.session) return fail("Te enviamos un email para confirmar la cuenta.");
  } else {
    const { error } = await auth.signInWithPassword({ email, password });
    if (error) return fail("El email o la contraseña no coinciden.");
  }
  redirect("/cuenta");
}

export async function signOut() {
  await (await userClient()).auth.signOut();
  redirect("/");
}
