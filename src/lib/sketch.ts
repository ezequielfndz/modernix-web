import type { Build, SlotId } from "./build";
import type { Product } from "./product";

/** Caja del boceto, en milímetros. Origen en el centro del gabinete. x: hacia el frente, y: arriba, z: hacia el vidrio. */
export interface Box {
  id: string;
  slot: SlotId;
  kind: "board" | "chip" | "tower" | "pump" | "radiator" | "module" | "card" | "drive" | "supply";
  size: [number, number, number];
  pos: [number, number, number];
}

export interface CaseShape {
  /** Sin gabinete elegido se dibuja una torre de referencia. */
  chosen: boolean;
  size: [depth: number, height: number, width: number];
}

const num = (p: Product | undefined, key: string, fallback: number) => Number(p?.spec[key] ?? fallback);

const boards: Record<string, [height: number, depth: number]> = {
  ATX: [305, 244],
  "Micro ATX": [244, 244],
  "Mini ITX": [170, 170],
};

/** Los datos no traen las medidas externas: se derivan de lo que el gabinete admite adentro. */
export function caseShape(part: Product | undefined): CaseShape {
  const formats = (part?.spec.formatos_mother as string[] | undefined) ?? ["ATX"];
  const maxGpu = num(part, "max_gpu_mm", 330);
  const height = formats.includes("ATX") ? (maxGpu >= 400 ? 500 : 450) : formats.includes("Micro ATX") ? 380 : 290;
  return { chosen: !!part, size: [maxGpu + 16, height, Math.max(num(part, "max_cooler_mm", 165) + 40, 190)] };
}

export function layout(build: Build): Box[] {
  const [depth, height, width] = caseShape(build.case).size;
  const [rear, floor, top, tray] = [-depth / 2, -height / 2, height / 2, -width / 2];
  const boxes: Box[] = [];
  const add = (slot: SlotId, kind: Box["kind"], size: Box["size"], pos: Box["pos"], n = 0) =>
    boxes.push({ id: `${slot}-${n}`, slot, kind, size, pos });

  const [boardH, boardD] = boards[String(build.motherboard?.spec.formato ?? "Micro ATX")] ?? boards["Micro ATX"];
  const boardTop = top - 15;
  const surface = tray + 8;
  const cpuX = rear + 10 + boardD * 0.42;
  const cpuY = boardTop - 70;

  if (build.motherboard) add("motherboard", "board", [boardD, boardH, 4], [rear + 10 + boardD / 2, boardTop - boardH / 2, tray + 6]);
  if (build.cpu) add("cpu", "chip", [44, 44, 6], [cpuX, cpuY, surface + 3]);

  const cooler = build.cooler;
  if (cooler?.spec.tipo === "líquida") {
    const radiator = num(cooler, "radiador_mm", 240);
    add("cooler", "pump", [68, 68, num(cooler, "alto_mm", 55)], [cpuX, cpuY, surface + 6 + num(cooler, "alto_mm", 55) / 2]);
    add("cooler", "radiator", [radiator, 30, 120], [rear + depth - radiator / 2 - 15, top - 18, tray + width / 2 + 10], 1);
  } else if (cooler) {
    const tall = num(cooler, "alto_mm", 155);
    const side = tall < 80 ? 100 : 122;
    add("cooler", "tower", [side, side, tall - 6], [cpuX, cpuY, surface + 6 + (tall - 6) / 2]);
  }

  if (build.ram) {
    const tall = num(build.ram, "alto_mm", 34);
    for (let i = 0; i < num(build.ram, "modulos", 2); i++) {
      add("ram", "module", [7, 133, tall], [cpuX + 70 + i * 16, cpuY, surface + tall / 2], i);
    }
  }

  if (build.gpu) {
    const long = num(build.gpu, "largo_mm", 260);
    const thick = num(build.gpu, "ranuras_ocupadas", 2) * 20;
    const below = boardH < 200 ? 140 : 170;
    add("gpu", "card", [long, thick, 115], [rear + 8 + long / 2, boardTop - below - thick / 2, surface + 57.5]);
  }

  (["storage", "storage2"] as const).forEach((slot, i) => {
    const disk = build[slot];
    if (!disk) return;
    if (disk.spec.interfaz === "NVMe") add(slot, "drive", [80, 22, 5], [cpuX, i ? boardTop - boardH + 22 : boardTop - 150, surface + 3]);
    else add(slot, "drive", [100, 8, 70], [rear + depth - 65, floor + 10 + i * 16, tray + 60]);
  });

  if (build.psu) add("psu", "supply", [140, 86, 150], [rear + 75, floor + 48, tray + 85]);

  return boxes;
}

/** Lo que se mide de la pieza, para el pie del boceto. */
export function measure(slot: SlotId, build: Build): string {
  const p = build[slot];
  if (!p) return "Todavía sin elegir";
  const s = p.spec;
  switch (slot) {
    case "cpu": return `Socket ${s.socket}`;
    case "motherboard": return `${s.formato}, ${boards[String(s.formato)]?.join(" × ")} mm`;
    case "ram": return `${s.modulos} ${Number(s.modulos) === 1 ? "módulo" : "módulos"} de ${s.alto_mm} mm de alto`;
    case "gpu": return `${s.largo_mm} mm de largo, ${s.ranuras_ocupadas} ranuras`;
    case "storage":
    case "storage2": return String(s.formato);
    case "psu": return `Formato ${s.formato}`;
    case "case": return `Admite placa de ${s.max_gpu_mm} mm, cooler de ${s.max_cooler_mm} mm y radiador de ${s.max_radiador_mm ?? "?"} mm`;
    case "cooler": return s.tipo === "líquida" ? `Radiador de ${s.radiador_mm} mm` : `${s.alto_mm} mm de alto`;
  }
}
