/** Deben coincidir con shipping_zones: el costo que vale es el de la base. */
export const zones = [
  { name: "Retiro en punto acordado", cost: 0, address: false },
  { name: "Moto en zona cercana", cost: 7000, address: true },
  { name: "Envío a domicilio", cost: 12000, address: true },
];

export type Method = "transferencia" | "mercadopago";

export interface CheckoutData {
  contacto: { nombre: string; email: string; telefono: string; cuit?: string; razonSocial?: string };
  entrega: { zona: string; direccion?: string };
  medio: Method;
  comprobante: "A" | "B";
}

/** IVA del 21 % ya incluido en el precio. */
export const includedTax = (total: number) => Math.round((total * 21) / 121);

export function validate(input: Record<string, string>): { data: CheckoutData; errors?: never } | { errors: Record<string, string>; data?: never } {
  const value = (key: string) => String(input[key] ?? "").trim().slice(0, 120);
  const errors: Record<string, string> = {};
  const nombre = value("nombre");
  const email = value("email");
  const telefono = value("telefono");
  const zone = zones.find((z) => z.name === value("zona"));
  const direccion = value("direccion");
  const medio = value("medio");
  const comprobante = value("comprobante") === "A" ? "A" : "B";
  const cuit = value("cuit").replace(/\D/g, "");
  const razonSocial = value("razonSocial");

  if (nombre.length < 2) errors.nombre = "Escribí tu nombre";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Revisá el email: falta algo, por ejemplo nombre@correo.com";
  if (telefono.replace(/\D/g, "").length < 8) errors.telefono = "Escribí un teléfono con código de área";
  if (!zone) errors.zona = "Elegí cómo recibirlo";
  if (zone?.address && direccion.length < 6) errors.direccion = "Escribí calle, número y localidad";
  if (medio !== "transferencia" && medio !== "mercadopago") errors.medio = "Elegí cómo pagar";
  if (comprobante === "A" && cuit.length !== 11) errors.cuit = "El CUIT tiene 11 números";
  if (comprobante === "A" && razonSocial.length < 2) errors.razonSocial = "Escribí la razón social";

  if (Object.keys(errors).length) return { errors };
  return {
    data: {
      contacto: { nombre, email, telefono, ...(comprobante === "A" && { cuit, razonSocial }) },
      entrega: { zona: zone!.name, ...(zone!.address && { direccion }) },
      medio: medio as Method,
      comprobante,
    },
  };
}
