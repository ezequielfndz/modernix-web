import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { accountsReady, getUser } from "@/lib/session";

export const metadata: Metadata = { title: "Ingresar" };
export const dynamic = "force-dynamic";

export default async function SignInPage() {
  if (await getUser()) redirect("/cuenta");
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-6 font-display text-4xl font-black leading-none md:text-5xl">Ingresar</h1>
      {accountsReady ? <AuthForm /> : <p className="text-muted">Las cuentas necesitan la base conectada.</p>}
      <p className="mt-6 border-t border-line pt-4 text-sm text-muted">
        ¿Venís a ver cómo funciona la tienda por dentro?
        <Link href="/panel?demo=1" className="pill mt-2 flex min-h-11 items-center justify-center rounded-full border border-control text-ink">Ver el panel de vendedor (demo)</Link>
      </p>
    </div>
  );
}
