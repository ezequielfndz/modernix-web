import type { Product } from "./product";

/** Cuanto más alto el número, mejor. Las palabras dicen en qué gana o pierde. */
type Criterion = [rank: (p: Product) => number, best: string, worst: string];

const more = (key: string, best = "Más", worst = "Menos"): Criterion => [(p) => Number(p.spec[key]), best, worst];
const less = (key: string, best: string, worst: string): Criterion => [(p) => -Number(p.spec[key]), best, worst];
const yes = (key: string): Criterion => [(p) => Number(p.spec[key] === true), "Lo trae", "No lo trae"];
const count = (key: string): Criterion => [(p) => (p.spec[key] as string[]).length, "Admite más", "Admite menos"];
const scale = (key: string, order: (value: string) => number, best: string, worst: string): Criterion =>
  [(p) => order(String(p.spec[key])), best, worst];

const certification = ["Bronze", "Silver", "Gold", "Platinum", "Titanium"];

// Solo lo que tiene una dirección clara. Largo, formato o chipset dependen del armado.
const criteria: Record<string, Criterion> = {
  price: [(p) => -p.priceTransfer, "Más barato", "Más caro"],
  stock: [(p) => Number(p.stock > 0), "Disponible", "No disponible"],
  condition: [(p) => ({ nuevo: 2, outlet: 1, reacondicionado: 0 })[p.condition], "Sin uso previo", "Con detalles o uso"],
  warranty: [(p) => p.warrantyMonths, "Más larga", "Más corta"],
  socket: scale("socket", (v) => (v === "AM4" ? 0 : 1), "Plataforma actual", "Plataforma anterior"),
  ddr: scale("ddr", (v) => Number(v.replace("DDR", "")), "Más actual", "Generación anterior"),
  interfaz: scale("interfaz", (v) => (v === "NVMe" ? 1 : 0), "Mucho más rápido", "Más lento"),
  certificacion: scale("certificacion", (v) => certification.findIndex((c) => v.includes(c)), "Más eficiente", "Menos eficiente"),
  tdp_w: less("tdp_w", "Consume menos", "Consume más"),
  consumo_w: less("consumo_w", "Consume menos", "Consume más"),
  video_integrado: yes("video_integrado"),
  incluye_cooler: yes("incluye_cooler"),
  capacidad_gb: more("capacidad_gb"),
  mhz: more("mhz", "Más rápida", "Más lenta"),
  ranuras_ram: more("ranuras_ram"),
  ranuras_m2: more("ranuras_m2"),
  puertos_sata: more("puertos_sata"),
  watts: more("watts", "Más potencia", "Menos potencia"),
  max_gpu_mm: more("max_gpu_mm", "Entran más largas", "Entran más cortas"),
  max_cooler_mm: more("max_cooler_mm", "Entran más altos", "Entran más bajos"),
  max_radiador_mm: more("max_radiador_mm", "Entran radiadores más largos", "Entran radiadores más cortos"),
  tdp_soportado_w: more("tdp_soportado_w", "Enfría más", "Enfría menos"),
  formatos_mother: count("formatos_mother"),
  sockets: count("sockets"),
};

export interface Verdict {
  good: boolean;
  text: string;
}

/** Marca los mejores y los peores de una fila. Los del medio, y los empates totales, no llevan marca. */
export function verdicts(key: string, products: Product[]): (Verdict | null)[] {
  const criterion = criteria[key];
  if (!criterion) return products.map(() => null);
  const [rank, best, worst] = criterion;
  const values = products.map(rank);
  const max = Math.max(...values);
  const min = Math.min(...values);
  return values.map((v) => {
    if (max === min) return null;
    if (v === max) return { good: true, text: best };
    return v === min ? { good: false, text: worst } : null;
  });
}
