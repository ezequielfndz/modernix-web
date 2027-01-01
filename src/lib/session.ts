import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const accountsReady = !!url && !!key;

/** Cliente con la sesión de quien visita: lo que haga pasa por las reglas de la base (RLS). */
export async function userClient() {
  const store = await cookies();
  return createServerClient(url!, key!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (all) => {
        try {
          all.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Al dibujar una página no se pueden escribir cookies; las renueva proxy.ts.
        }
      },
    },
  });
}

export interface User {
  id: string;
  email: string;
  seller: boolean;
}

export async function getUser(): Promise<User | null> {
  if (!accountsReady) return null;
  // getUser pregunta a Supabase: no se confía en lo que diga la cookie.
  const { data } = await (await userClient()).auth.getUser();
  if (!data.user) return null;
  // app_metadata solo se cambia desde la base; el usuario no puede darse el rol.
  return { id: data.user.id, email: data.user.email ?? "", seller: data.user.app_metadata.role === "seller" };
}
