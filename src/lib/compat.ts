import type { Category } from "@/data/seed";
import type { Product } from "./product";

/** null: encaja. Texto: por qué no. */
type Rule = (a: Product["spec"], b: Product["spec"]) => string | null;

// CPU de 125 W más 100 W para el resto, con 20 % de margen.
export const psuFor = (gpuWatts: number) => Math.ceil(((gpuWatts + 225) * 1.2) / 10) * 10;

const rules: Partial<Record<`${Category}:${Category}`, Rule>> = {
  "cpu:motherboard": (cpu, mb) => (cpu.socket === mb.socket ? null : `Socket distinto: ${cpu.socket} y ${mb.socket}`),
  "motherboard:ram": (mb, ram) => (mb.ddr === ram.ddr ? null : `La mother usa ${mb.ddr} y la memoria es ${ram.ddr}`),
  "motherboard:case": (mb, box) =>
    (box.formatos_mother as string[]).includes(String(mb.formato)) ? null : `El gabinete no admite ${mb.formato}`,
  "gpu:case": (gpu, box) =>
    Number(gpu.largo_mm) <= Number(box.max_gpu_mm) ? null : `Mide ${gpu.largo_mm} mm y entran hasta ${box.max_gpu_mm} mm`,
  "gpu:psu": (gpu, psu) => {
    const need = psuFor(Number(gpu.consumo_w));
    return Number(psu.watts) >= need ? null : `Pide unos ${need} W y entrega ${psu.watts} W`;
  },
  "cpu:cooler": (cpu, cooler) => {
    if (!(cooler.sockets as string[]).includes(String(cpu.socket))) return `No tiene anclaje para ${cpu.socket}`;
    return Number(cooler.tdp_soportado_w) >= Number(cpu.tdp_w) ? null : `Disipa ${cooler.tdp_soportado_w} W y el procesador pide ${cpu.tdp_w} W`;
  },
  // En líquida el alto no decide: depende del radiador, que todavía no está cargado en los gabinetes.
  "cooler:case": (cooler, box) =>
    cooler.tipo !== "aire" || Number(cooler.alto_mm) <= Number(box.max_cooler_mm)
      ? null
      : `Mide ${cooler.alto_mm} mm de alto y entran hasta ${box.max_cooler_mm} mm`,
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
