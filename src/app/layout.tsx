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
        <a href="#contenido" className="sr-only focus:not-sr-only focus:p-4">Saltar al contenido</a>
        <Waves className="print:hidden fixed inset-x-0 bottom-0 -z-10 h-40 opacity-[0.08] md:h-56" />
        <Header />
        <main id="contenido" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-8">{children}</main>
        <footer className="border-t border-line text-sm text-muted print:hidden">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 px-4 py-2 md:px-8">
            <p className="py-3">Demo: no se vende nada, precios de ejemplo</p>
            <Link className="ml-auto py-3 hover:text-accent" href="/panel?demo=1">Panel de vendedor (demo)</Link>
            <Link className="py-3 hover:text-accent" href="/garantia">Garantía y cambios</Link>
            <Link className="py-3 hover:text-accent" href="/arrepentimiento">Botón de arrepentimiento</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
