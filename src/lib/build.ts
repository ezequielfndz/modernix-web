import type { Category } from "@/data/seed";
import { BASE_WATTS, cableProblem, check, MARGIN } from "./compat";
import type { Product } from "./product";

export const slots = [
  { id: "cpu", category: "cpu", name: "Procesador" },
  { id: "motherboard", category: "motherboard", name: "Mother" },
  { id: "ram", category: "ram", name: "Memoria" },
  { id: "gpu", category: "gpu", name: "Video" },
  { id: "storage", category: "storage", name: "Disco" },
  { id: "storage2", category: "storage", name: "Segundo disco" },
  { id: "psu", category: "psu", name: "Fuente" },
  { id: "case", category: "case", name: "Gabinete" },
  { id: "cooler", category: "cooler", name: "Cooler" },
] as const satisfies readonly { id: string; category: Category; name: string }[];

export type SlotId = (typeof slots)[number]["id"];
export type Build = Partial<Record<SlotId, Product>>;

export interface Issue {
  level: "error" | "warn" | "ok";
  title: string;
  detail: string;
  /** Piezas involucradas, para poder ir a cambiarlas. */
  slots: SlotId[];
}

// Pares que se revisan, con el título para cuando encaja y cuando no.
const pairs: [SlotId, SlotId, ok: string, bad: string][] = [
  ["cpu", "motherboard", "El procesador entra en la mother", "El procesador no entra en la mother"],
  ["motherboard", "ram", "La memoria es la correcta", "La memoria no entra en la mother"],
  ["motherboard", "case", "La mother entra en el gabinete", "La mother no entra en el gabinete"],
  ["gpu", "case", "La placa de video entra en el gabinete", "La placa de video no entra en el gabinete"],
  ["cpu", "cooler", "El cooler alcanza", "El cooler no sirve para este procesador"],
  ["cooler", "case", "El cooler entra en el gabinete", "El cooler no entra en el gabinete"],
];

export const estimatedWatts = ({ cpu, gpu }: Build) =>
  cpu || gpu ? Number(cpu?.spec.tdp_w ?? 0) + Number(gpu?.spec.consumo_w ?? 0) + BASE_WATTS : 0;

export function issues(build: Build): Issue[] {
  const found: Issue[] = [];
  const add = (level: Issue["level"], title: string, detail: string, involved: SlotId[]) =>
    found.push({ level, title, detail, slots: involved });
  const { cpu, motherboard, gpu, psu, cooler } = build;

  for (const [a, b, ok, bad] of pairs) {
    const [first, second] = [build[a], build[b]];
    if (!first || !second) continue;
    const reason = check(first, second);
    if (reason) add("error", bad, `${reason}. Cambiá una de las dos piezas.`, [a, b]);
    else add("ok", ok, `${first.brand} ${first.model} con ${second.brand} ${second.model}`, [a, b]);
  }

  const bios = cpu && (motherboard?.spec.bios_min_por_generacion as Record<string, string> | undefined)?.[String(cpu.spec.generacion)];
  if (bios && cpu?.spec.socket === motherboard?.spec.socket) {
    add("warn", "Puede necesitar actualizar el BIOS", `Para ${cpu.spec.generacion} la mother pide BIOS ${bios} o posterior. Actualizalo antes de instalar el procesador.`, ["motherboard", "cpu"]);
  }

  if (psu && (cpu || gpu)) {
    const need = estimatedWatts(build);
    const watts = Number(psu.spec.watts);
    if (watts < need) add("error", "La fuente no alcanza", `El equipo pide unos ${need} W y entrega ${watts} W. Elegí una más grande.`, ["psu"]);
    else if (watts < need * MARGIN) add("warn", "La fuente queda justa", `Consume unos ${need} W de ${watts} W. Conviene dejar un 20 % libre.`, ["psu"]);
    else add("ok", "La fuente alcanza", `Unos ${need} W de ${watts} W`, ["psu"]);
  }
  if (psu && gpu) {
    const cables = cableProblem(gpu.spec, psu.spec);
    if (cables) add(cables.level, cables.level === "error" ? "Faltan cables para la placa" : "La placa usa un adaptador", `${cables.text}.`, ["psu", "gpu"]);
  }

  if (motherboard) {
    const disks = (["storage", "storage2"] as const).filter((id) => build[id]);
    for (const [interfaz, key, label] of [["NVMe", "ranuras_m2", "ranuras M.2"], ["SATA", "puertos_sata", "puertos SATA"]] as const) {
      const used = disks.filter((id) => build[id]!.spec.interfaz === interfaz);
      const free = Number(motherboard.spec[key]);
      if (used.length > free) add("error", "Sobran discos para la mother", `Tiene ${free} ${label} y elegiste ${used.length} discos ${interfaz}. Cambiá un disco o la mother.`, [...used, "motherboard"]);
    }
  }

  if (cooler && cooler.spec.tipo !== "aire" && build.case && build.case.spec.max_radiador_mm === undefined) {
    add("warn", "Revisá el radiador", `Confirmá que el gabinete admita un radiador de ${cooler.spec.radiador_mm} mm.`, ["cooler", "case"]);
  }

  for (const { id } of slots) {
    const part = build[id];
    if (!part) continue;
    const units = slots.filter((s) => build[s.id]?.sku === part.sku).length;
    if (part.stock < units) add("error", "Sin stock suficiente", `${part.brand} ${part.model} tiene ${part.stock} en stock. Elegí otra.`, [id]);
  }

  const order = { error: 0, warn: 1, ok: 2 };
  return found.sort((a, b) => order[a.level] - order[b.level]);
}

/** Qué hace falta para que la PC encienda. */
export function isRequired(build: Build, slot: SlotId) {
  if (slot === "storage2") return false;
  if (slot === "gpu") return build.cpu?.spec.video_integrado !== true;
  if (slot === "cooler") return build.cpu?.spec.incluye_cooler !== true;
  return true;
}

export const missing = (build: Build) => slots.filter((s) => !build[s.id] && isRequired(build, s.id));

/** Errores que aparecerían por poner esta pieza en ese lugar. */
export const conflicts = (build: Build, slot: SlotId, product: Product) =>
  issues({ ...build, [slot]: product }).filter((i) => i.level === "error" && i.slots.includes(slot));

export function toQuery(build: Build) {
  return new URLSearchParams(slots.flatMap(({ id }) => (build[id] ? [[id, build[id].slug]] : []))).toString();
}

export function fromQuery(query: string, catalog: Product[]): Build {
  const params = new URLSearchParams(query);
  const build: Build = {};
  for (const { id, category } of slots) {
    const product = catalog.find((p) => p.category === category && p.slug === params.get(id));
    if (product) build[id] = product;
  }
  return build;
}

export function fromSkus(skus: string[], catalog: Product[]): Build {
  const build: Build = {};
  for (const sku of skus) {
    const product = catalog.find((p) => p.sku === sku);
    const slot = product && slots.find((s) => s.category === product.category && !build[s.id]);
    if (slot) build[slot.id] = product;
  }
  return build;
}
