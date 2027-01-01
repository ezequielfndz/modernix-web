import type { Metadata } from "next";
import Link from "next/link";
import { Doc } from "@/components/doc";

export const metadata: Metadata = { title: "Términos y condiciones" };

export default function Page() {
  return (
    <Doc legal title="Términos y condiciones" intro="Las reglas de esta tienda de demostración.">
      <section>
        <h2>Qué es esto</h2>
        <p>Un proyecto de portafolio. La marca, los productos, los precios y el stock son de ejemplo. Los pagos funcionan en modo de prueba y no se entrega nada.</p>
      </section>
      <section>
        <h2>Precios y pagos</h2>
        <p>Los precios están en pesos e incluyen IVA. El precio por transferencia es distinto del precio en cuotas, y el envío se muestra antes de confirmar.</p>
        <p>Un pedido sin pagar reserva el stock durante 24 horas y después se cancela solo.</p>
      </section>
      <section>
        <h2>Compatibilidad</h2>
        <p>El armador avisa los problemas que puede detectar con los datos de cada ficha. Antes de comprar de verdad conviene confirmar en la web del fabricante.</p>
      </section>
      <section>
        <h2>Devoluciones</h2>
        <p>Están en <Link href="/garantia" className="underline">garantía, cambios y devoluciones</Link>.</p>
      </section>
    </Doc>
  );
}
