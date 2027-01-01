import type { Product } from "./product";

type Field = [key: string, label: string, unit?: string];

const fields: Record<Product["category"], Field[]> = {
  cpu: [["socket", "Socket"], ["generacion", "Generación"], ["tdp_w", "Consumo (TDP)", "W"], ["video_integrado", "Video integrado"], ["incluye_cooler", "Incluye cooler"]],
  motherboard: [["socket", "Socket"], ["chipset", "Chipset"], ["ddr", "Memoria"], ["formato", "Formato"], ["ranuras_ram", "Ranuras de memoria"], ["ranuras_m2", "Ranuras M.2"], ["puertos_sata", "Puertos SATA"], ["conectores_cpu", "Alimentación del procesador"]],
  ram: [["ddr", "Tipo"], ["capacidad_gb", "Capacidad", "GB"], ["modulos", "Módulos"], ["mhz", "Velocidad", "MHz"], ["alto_mm", "Alto", "mm"]],
  gpu: [["largo_mm", "Largo", "mm"], ["ranuras_ocupadas", "Ranuras que ocupa"], ["consumo_w", "Consumo", "W"], ["conectores_energia", "Alimentación"]],
  storage: [["capacidad_gb", "Capacidad", "GB"], ["interfaz", "Interfaz"], ["formato", "Formato"]],
  psu: [["watts", "Potencia", "W"], ["certificacion", "Certificación"], ["formato", "Formato"], ["conectores", "Conectores"]],
  case: [["formatos_mother", "Mothers que admite"], ["max_gpu_mm", "Placa de video de hasta", "mm"], ["max_cooler_mm", "Cooler de hasta", "mm"], ["max_radiador_mm", "Radiador de hasta", "mm"], ["formatos_psu", "Fuentes que admite"]],
  cooler: [["tipo", "Tipo"], ["sockets", "Sockets"], ["tdp_soportado_w", "Disipa hasta", "W"], ["alto_mm", "Alto", "mm"], ["radiador_mm", "Radiador", "mm"]],
};

function format(value: Product["spec"][string] | undefined, unit?: string) {
  if (value === undefined || value === null) return "Sin dato";
  if (typeof value === "boolean") return value ? "Sí" : "No";
  if (Array.isArray(value)) return value.join(", ");
  if (value === 0 && unit === "mm") return "No tiene";
  const text = String(value);
  return unit ? `${text} ${unit}` : text.charAt(0).toUpperCase() + text.slice(1);
}

export const specRows = (p: Product) =>
  fields[p.category].map(([key, label, unit]) => ({ key, label, value: format(p.spec[key], unit) }));
