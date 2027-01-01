import type { Metadata } from "next";
import { Doc } from "@/components/doc";

export const metadata: Metadata = { title: "Privacidad" };

export default function Page() {
  return (
    <Doc legal title="Privacidad" intro="Qué datos guarda la demo. Usá datos inventados.">
      <section>
        <h2>Qué se guarda</h2>
        <ul>
          <li>Al comprar: nombre, email, teléfono, dirección si hay envío, y CUIT y razón social si pedís factura A.</li>
          <li>Al crear una cuenta: email y contraseña, que gestiona Supabase.</li>
          <li>En reseñas: el nombre que elijas mostrar, el puntaje y el texto.</li>
          <li>En trámites: nombre, email, número de pedido y tu comentario.</li>
        </ul>
      </section>
      <section>
        <h2>En tu navegador</h2>
        <p>El carrito, el armado, el tema y, si ingresás, la sesión. No hay publicidad ni seguimiento de terceros.</p>
      </section>
      <section>
        <h2>Quién lo ve</h2>
        <p>El vendedor ve los pedidos y trámites. El panel de demostración los muestra con los datos ocultos. Si pagás con Mercado Pago, ese pago se procesa en sus servidores.</p>
      </section>
      <section>
        <h2>Tus datos</h2>
        <p>En una tienda real, acá figuraría quién es el responsable y cómo pedir acceso, corrección o borrado.</p>
      </section>
    </Doc>
  );
}
