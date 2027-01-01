import type { Metadata } from "next";
import Link from "next/link";
import { Doc } from "@/components/doc";
import { RequestForm } from "@/components/request-form";

export const metadata: Metadata = { title: "Garantía, cambios y devoluciones" };

export default function Page() {
  return (
    <Doc legal title="Garantía, cambios y devoluciones" intro="Qué cubre cada garantía, cuánto dura y cómo iniciar el trámite.">
      <section>
        <h2>Cómo devolver algo</h2>
        <ul>
          <li><b>Te arrepentiste:</b> usá el <Link href="/arrepentimiento" className="underline">botón de arrepentimiento</Link> dentro de los 10 días.</li>
          <li><b>Falla:</b> completá el formulario de garantía de más abajo.</li>
        </ul>
      </section>
      <section>
        <h2>Garantía de la tienda y de la marca</h2>
        <p><b>Garantía legal:</b> 6 meses para productos nuevos y 3 para usados o reacondicionados, desde la entrega. La tienda responde junto con el fabricante: no te podemos derivar y desentendernos.</p>
        <p><b>Garantía de marca:</b> el plazo que figura en cada ficha (ejemplo). Puede ser más largo que el legal y tramitarse con el fabricante.</p>
        <p>Si hay que trasladar el producto para repararlo en garantía, el costo no es tuyo.</p>
      </section>
      <section>
        <h2>Qué no cubre</h2>
        <ul>
          <li>Golpes, líquidos o pines doblados al instalar.</li>
          <li>Daños por una fuente que no corresponde o por forzar conectores.</li>
        </ul>
      </section>
      <section>
        <h2>Iniciar una garantía</h2>
        <RequestForm type="garantia" />
      </section>
    </Doc>
  );
}
