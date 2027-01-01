import type { Metadata } from "next";
import Link from "next/link";
import { Doc } from "@/components/doc";

export const metadata: Metadata = { title: "Ayuda" };

const faq = [
  ["La PC enciende y no da video", "Revisá que la memoria esté bien trabada, que el monitor esté conectado a la placa de video y no a la mother, y que la placa tenga sus cables de energía."],
  ["¿Tengo que actualizar el BIOS?", "Puede pasar con un procesador más nuevo que la mother. La ficha y el armador indican la versión mínima. Algunas mothers permiten actualizar sin procesador puesto: buscá «BIOS Flashback» o «Q-Flash Plus» en el manual."],
  ["¿Qué drivers instalo?", "Primero el de chipset, desde la web del fabricante de la mother. Después el de video, desde NVIDIA, AMD o Intel. Red y sonido suelen estar en la página de la mother."],
  ["La memoria figura más lenta de lo que compré", "Activá el perfil XMP o EXPO en el BIOS."],
];

export default function Page() {
  const message = "Hola, tengo una consulta sobre Modernix.";
  return (
    <Doc title="Ayuda" intro="Cómo llega el pedido, qué revisar al recibirlo y las dudas más comunes al armar.">
      <section>
        <h2>Cómo se empaca</h2>
        <p>Cada pieza viaja en su caja, con la bolsa antiestática cerrada y relleno para que no se mueva. Los gabinetes van en doble caja.</p>
      </section>
      <section>
        <h2>Qué revisar al recibir</h2>
        <ul>
          <li>Que la caja no esté golpeada ni abierta. Si lo está, sacale fotos antes de firmar.</li>
          <li>Que el modelo coincida con el del resumen del pedido.</li>
          <li>Que estén los accesorios: cables, tornillos y manual.</li>
          <li>En la mother y el procesador, que no haya pines doblados.</li>
        </ul>
      </section>
      <section>
        <h2>Preguntas frecuentes</h2>
        <div className="divide-y divide-line border-y border-line">
          {faq.map(([question, answer]) => (
            <details key={question}>
              <summary className="flex min-h-11 cursor-pointer items-center py-2 font-semibold">{question}</summary>
              <p className="pb-3">{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <section>
        <h2>Seguir preguntando</h2>
        <p>
          Mirá las <Link href="/guias" className="underline">guías de compra</Link> o{" "}
          <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="underline">consultá por WhatsApp</a>.
        </p>
      </section>
    </Doc>
  );
}
