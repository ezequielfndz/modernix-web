export type RequestType = "arrepentimiento" | "garantia";
export const requestStates = ["recibido", "en revisión", "resuelto"] as const;
export type RequestState = (typeof requestStates)[number];

export interface RequestData {
  type: RequestType;
  nombre: string;
  email: string;
  pedido: string;
  detalle: string;
}

export function validateRequest(input: Record<string, string>): { data: RequestData; errors?: never } | { errors: Record<string, string>; data?: never } {
  const value = (key: string, max: number) => String(input[key] ?? "").trim().slice(0, max);
  const type = input.tipo === "garantia" ? "garantia" : "arrepentimiento";
  const nombre = value("nombre", 120);
  const email = value("email", 120);
  const pedido = value("pedido", 12).toUpperCase();
  const detalle = value("detalle", 500);
  const errors: Record<string, string> = {};

  if (nombre.length < 2) errors.nombre = "Escribí tu nombre";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Revisá el email: lo usamos para responderte";
  // Para arrepentirse no se exige nada más: ni motivo ni número de pedido.
  if (type === "garantia" && detalle.length < 10) errors.detalle = "Contá qué falla, al menos 10 caracteres";

  return Object.keys(errors).length ? { errors } : { data: { type, nombre, email, pedido, detalle } };
}
