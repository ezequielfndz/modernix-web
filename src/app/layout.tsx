import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/outfit/400.css";
import "@fontsource/outfit/500.css";
import "@fontsource/outfit/600.css";
import "@fontsource/outfit/700.css";
import "@fontsource/outfit/900.css";
import "./globals.css";
import { Header } from "@/components/header";
import { Waves } from "@/components/waves";

export const metadata: Metadata = {
  metadataBase: new URL("https://modernix-web.vercel.app"),
  title: { default: "Modernix", template: "%s · Modernix" },
  description: "Tienda demo de componentes de PC con armador y control de compatibilidad.",
};

// Corre antes de pintar, para que no parpadee el tema equivocado.
const themeScript = `try{var t=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a href="#contenido" className="absolute top-2 left-2 z-50 -translate-y-20 rounded-full bg-accent px-6 py-3 text-on-accent focus:translate-y-0 print:hidden">Saltar al contenido</a>
        <aside aria-label="Aviso" className="border-b border-line bg-surface text-sm print:hidden">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 px-4 md:px-8">
            <p className="py-1 text-muted">Tienda demo</p>
            <Link href="/arrepentimiento" className="flex min-h-11 items-center font-semibold underline">Botón de arrepentimiento</Link>
          </div>
        </aside>
        <Header />
        <main id="contenido" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-8">{children}</main>
        <footer className="relative isolate border-t border-line text-sm text-muted print:hidden">
          <Waves className="absolute inset-0 -z-10 opacity-[0.08]" />
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 px-4 pb-2 pt-10 md:px-8">
            <p className="py-3">Demo: no se vende nada, precios de ejemplo</p>
            <nav aria-label="Ayuda y legales" className="flex flex-wrap gap-x-6 md:ml-auto">
              <Link className="py-3 hover:text-accent" href="/ayuda">Ayuda</Link>
              <Link className="py-3 hover:text-accent" href="/guias">Guías</Link>
              <Link className="py-3 hover:text-accent" href="/garantia">Garantía y devoluciones</Link>
              <Link className="py-3 hover:text-accent" href="/terminos">Términos</Link>
              <Link className="py-3 hover:text-accent" href="/privacidad">Privacidad</Link>
              <Link className="py-3 hover:text-accent" href="/arrepentimiento">Botón de arrepentimiento</Link>
              <Link className="py-3 hover:text-accent" href="/panel?demo=1">Panel de vendedor (demo)</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
