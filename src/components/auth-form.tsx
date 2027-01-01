"use client";

import { useActionState, useState } from "react";
import { authenticate } from "@/app/ingresar/actions";

export function AuthForm() {
  const [signUp, setSignUp] = useState(false);
  const [state, action, pending] = useActionState(authenticate, { message: "", email: "" });
  const input = "min-h-11 w-full rounded-full border border-control bg-surface px-5";

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="modo" value={signUp ? "crear" : "entrar"} />
      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" defaultValue={state.email} className={input} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium">Contraseña</label>
        <input id="password" name="password" type="password" required minLength={8} maxLength={72} autoComplete={signUp ? "new-password" : "current-password"} className={input} />
        {signUp && <p className="mt-1 text-sm text-muted">Mínimo 8 caracteres. Es una demo: no uses una contraseña que uses en otro lado.</p>}
      </div>
      <button type="submit" disabled={pending} className="min-h-12 w-full rounded-full bg-accent px-6 font-medium text-on-accent disabled:opacity-60">
        {pending ? "Procesando" : signUp ? "Crear cuenta" : "Ingresar"}
      </button>
      <p role="alert" className="text-sm text-error">{state.message}</p>
      <button type="button" className="min-h-11 w-full underline" onClick={() => setSignUp(!signUp)}>
        {signUp ? "Ya tengo cuenta" : "Crear una cuenta"}
      </button>
    </form>
  );
}
