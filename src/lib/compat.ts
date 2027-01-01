import type { Category } from "@/data/seed";
import type { Product } from "./product";

type Specs = Product["spec"];
/** null: encaja. Texto: por qué no. */
type Rule = (a: Specs, b: Specs) => string | null;

/** Consumo del resto del equipo (mother, memoria, discos, ventiladores). */
export const BASE_WATTS = 100;
export const MARGIN = 1.2;

// Sin saber el procesador, se supone uno de 125 W.
export const psuFor = (gpuWatts: number) => Math.ceil(((gpuWatts + 125 + BASE_WATTS) * MARGIN) / 10) * 10;

/** Cuenta los cables PCIe de la fuente. null si la base no trae ese detalle. */
export function pcieCables(psu: Specs) {
  const found = [...String(psu.conectores).matchAll(/(\d+)x PCIe (\d+) pines/g)];
  if (!found.length) return null;
  const of = (pins: number) => found.filter((m) => Number(m[2]) === pins).reduce((n, m) => n + Number(m[1]), 0);
  return { eight: of(8), sixteen: of(16) };
}

/** Placas de 16 pines se pueden alimentar con dos cables de 8 usando el adaptador. */
export function cableProblem(gpu: Specs, psu: Specs): { level: "error" | "warn"; text: string } | null {
  const cables = pcieCables(psu);
  const need = /(\d+)x (\d+) pines/.exec(String(gpu.conectores_energia));
  if (!cables || !need) return null;
  const [count, pins] = [Number(need[1]), Number(need[2])];
  if (pins === 16) {
    if (cables.sixteen >= count) return null;
    return cables.eight >= 2
      ? { level: "warn", text: "La placa usa 16 pines: vas a conectar dos cables de 8 con su adaptador" }
      : { level: "error", text: "La placa usa 16 pines y la fuente no tiene cables suficientes ni para el adaptador" };
  }
  return cables.eight >= count
    ? null
    : { level: "error", text: `La placa pide ${count} cables PCIe de 8 pines y la fuente trae ${cables.eight}` };
}

const rules: Partial<Record<`${Category}:${Category}`, Rule>> = {
  "cpu:motherboard": (cpu, mb) => (cpu.socket === mb.socket ? null : `Socket distinto: ${cpu.socket} y ${mb.socket}`),
  "motherboard:ram": (mb, ram) => (mb.ddr === ram.ddr ? null : `La mother usa ${mb.ddr} y la memoria es ${ram.ddr}`),
  "motherboard:case": (mb, box) =>
    (box.formatos_mother as string[]).includes(String(mb.formato)) ? null : `El gabinete no admite ${mb.formato}`,
  "gpu:case": (gpu, box) =>
    Number(gpu.largo_mm) <= Number(box.max_gpu_mm) ? null : `Mide ${gpu.largo_mm} mm y entran hasta ${box.max_gpu_mm} mm`,
  "gpu:psu": (gpu, psu) => {
    const need = psuFor(Number(gpu.consumo_w));
    if (Number(psu.watts) < need) return `Pide unos ${need} W y entrega ${psu.watts} W`;
    const cables = cableProblem(gpu, psu);
    return cables?.level === "error" ? cables.text : null;
  },
  "cpu:cooler": (cpu, cooler) => {
    if (!(cooler.sockets as string[]).includes(String(cpu.socket))) return `No tiene anclaje para ${cpu.socket}`;
    return Number(cooler.tdp_soportado_w) >= Number(cpu.tdp_w) ? null : `Disipa ${cooler.tdp_soportado_w} W y el procesador pide ${cpu.tdp_w} W`;
  },
  // En aire decide el alto; en líquida, el largo del radiador.
  "cooler:case": (cooler, box) => {
    if (cooler.tipo === "aire") {
      return Number(cooler.alto_mm) <= Number(box.max_cooler_mm) ? null : `Mide ${cooler.alto_mm} mm de alto y entran hasta ${box.max_cooler_mm} mm`;
    }
    // Sin el dato en la base no se puede asegurar nada: no se bloquea.
    const max = box.max_radiador_mm;
    return max === undefined || Number(cooler.radiador_mm) <= Number(max) ? null : `El radiador mide ${cooler.radiador_mm} mm y entran hasta ${max} mm`;
  },
};

/** undefined: no hay regla entre esas dos categorías. */
export function check(a: Product, b: Product): string | null | undefined {
  const direct = rules[`${a.category}:${b.category}`];
  if (direct) return direct(a.spec, b.spec);
  return rules[`${b.category}:${a.category}`]?.(b.spec, a.spec);
}

export function compatibility(product: Product, catalog: Product[]) {
  const groups = new Map<Category, { fits: Product[]; misses: { product: Product; reason: string }[] }>();
  for (const other of catalog) {
    const reason = check(product, other);
    if (reason === undefined) continue;
    const group = groups.get(other.category) ?? { fits: [], misses: [] };
    if (reason === null) group.fits.push(other);
    else group.misses.push({ product: other, reason });
    groups.set(other.category, group);
  }
  return [...groups].map(([category, group]) => ({ category, ...group }));
}
