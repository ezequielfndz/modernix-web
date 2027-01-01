export type Status = "pendiente" | "pagado" | "preparando" | "enviado" | "entregado" | "cancelado";

export const statusNames: Record<Status, string> = {
  pendiente: "Pago pendiente",
  pagado: "Pago confirmado",
  preparando: "En preparación",
  enviado: "Enviado",
  entregado: "Entregado",
  cancelado: "Pedido cancelado",
};

/** A qué estados puede pasar el vendedor. Lo pagado no se cancela desde acá: implica devolver plata. */
export const nextStates: Record<Status, Status[]> = {
  pendiente: ["pagado", "cancelado"],
  pagado: ["preparando"],
  preparando: ["enviado"],
  enviado: ["entregado"],
  entregado: [],
  cancelado: [],
};

/** Deja ver que hay un dato sin mostrarlo: "ana@correo.com" queda "a•••". */
export const mask = (value: string) => (value ? `${value[0]}•••` : "");

export function parseProductEdit(input: Record<string, string>) {
  const number = (key: string) => (/^\d{1,9}$/.test(input[key] ?? "") ? Number(input[key]) : null);
  const [transfer, list, stock] = [number("transferencia"), number("lista"), number("stock")];
  if (transfer === null || list === null || stock === null) return { error: "Usá números enteros, sin puntos ni signos." };
  if (!transfer || list < transfer) return { error: "El precio de lista no puede ser menor que el de transferencia." };
  return { data: { precio_transferencia: transfer, precio_lista: list, stock } };
}
