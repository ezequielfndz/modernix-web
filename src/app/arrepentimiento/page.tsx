import type { Metadata } from "next";
import { Doc } from "@/components/doc";
import { RequestForm } from "@/components/request-form";

export const metadata: Metadata = { title: "Botón de arrepentimiento" };

export default async function Page({ searchParams }: { searchParams: Promise<{ pedido?: string }> }) {
  const { pedido } = await searchParams;
  return (
    <Doc legal title="Arrepentimiento de compra" intro="Tenés 10 días corridos desde que comprás o recibís el producto, lo que pase último. Sin cuenta, sin dar motivos y sin costo.">
      <section>
        <h2>Pedilo acá</h2>
        <RequestForm type="arrepentimiento" order={pedido?.slice(0, 8)} />
      </section>
      <section>
        <h2>Qué pasa después</h2>
        <ul>
          <li>Te damos el código en el momento.</li>
          <li>Coordinamos el retiro: los gastos de devolución corren por la tienda.</li>
          <li>El producto vuelve como lo recibiste, con sus accesorios.</li>
          <li>La devolución del dinero va por el mismo medio de pago.</li>
        </ul>
        <p>Esta página sigue la Ley 24.240, artículo 34, y la Disposición 954/2025.</p>
      </section>
    </Doc>
  );
}
