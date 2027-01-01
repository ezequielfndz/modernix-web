// Datos de ejemplo. Fuente única: `npm run seed` genera supabase/seed.sql.
import { slugify } from "../lib/slug";

export type Category = "cpu" | "motherboard" | "ram" | "gpu" | "storage" | "psu" | "case" | "cooler";
export type Condition = "nuevo" | "outlet" | "reacondicionado";
export type Spec = Record<string, string | number | boolean | string[] | Record<string, string>>;

export interface SeedProduct {
  sku: string;
  slug: string;
  category: Category;
  brand: string;
  model: string;
  priceList: number;
  priceTransfer: number;
  stock: number;
  condition: Condition;
  warrantyMonths: number;
  spec: Spec;
}

type Row = [model: string, brand: string, price: number, stock: number, spec: Spec, condition?: Condition];

function group(category: Category, prefix: string, rows: Row[]): SeedProduct[] {
  return rows.map(([model, brand, price, stock, spec, condition = "nuevo"], i) => ({
    sku: `${prefix}-${String(i + 1).padStart(3, "0")}`,
    slug: slugify(`${brand} ${model}`),
    category,
    brand,
    model,
    priceTransfer: price,
    priceList: Math.round((price * 1.2) / 100) * 100,
    stock,
    condition,
    warrantyMonths: condition === "nuevo" ? 36 : 6,
    spec,
  }));
}

const cpu = (socket: string, generacion: string, tdp_w: number, video_integrado: boolean, incluye_cooler: boolean): Spec =>
  ({ socket, generacion, tdp_w, video_integrado, incluye_cooler });
const mb = (socket: string, chipset: string, ddr: string, formato: string, ranuras_ram: number, ranuras_m2: number, bios: Record<string, string> = {}): Spec =>
  ({ socket, chipset, bios_min_por_generacion: bios, ddr, formato, ranuras_ram, ranuras_m2, puertos_sata: 4, conectores_cpu: "1x 8 pines" });
const ram = (ddr: string, capacidad_gb: number, modulos: number, mhz: number, alto_mm: number): Spec =>
  ({ ddr, capacidad_gb, modulos, mhz, alto_mm });
const gpu = (consumo_w: number, ranuras_ocupadas: number, conectores_energia: string, largo_mm: number): Spec =>
  ({ consumo_w, ranuras_ocupadas, conectores_energia, largo_mm });
const ssd = (interfaz: string, formato: string, capacidad_gb: number): Spec => ({ interfaz, formato, capacidad_gb });
const psu = (watts: number, certificacion: string, pcie: string): Spec => ({ watts, certificacion, formato: "ATX", conectores: `24 pines, 8 pines CPU, ${pcie}` });
const pcCase = (formatos_mother: string[], max_gpu_mm: number, max_cooler_mm: number, max_radiador_mm: number): Spec =>
  ({ formatos_mother, max_gpu_mm, max_cooler_mm, max_radiador_mm, formatos_psu: ["ATX"] });
const cooler = (tipo: string, tdp_soportado_w: number, radiador_mm: number, alto_mm: number): Spec =>
  ({ sockets: ["AM4", "AM5", "LGA1700"], tipo, tdp_soportado_w, radiador_mm, alto_mm });

export const products: SeedProduct[] = [
  ...group("cpu", "CPU", [
    ["Ryzen 5 5600", "AMD", 150000, 14, cpu("AM4", "Ryzen 5000", 65, false, true)],
    ["Ryzen 7 5700X", "AMD", 220000, 9, cpu("AM4", "Ryzen 5000", 65, false, false)],
    ["Ryzen 5 7600", "AMD", 290000, 11, cpu("AM5", "Ryzen 7000", 65, true, true)],
    ["Ryzen 7 7800X3D", "AMD", 560000, 4, cpu("AM5", "Ryzen 7000", 120, true, false)],
    ["Core i5-12400F", "Intel", 170000, 12, cpu("LGA1700", "12a generación", 65, false, true)],
    ["Core i5-14600K", "Intel", 380000, 6, cpu("LGA1700", "14a generación", 125, true, false)],
  ]),
  ...group("motherboard", "MB", [
    ["B550M Base", "Norte", 130000, 10, mb("AM4", "B550", "DDR4", "Micro ATX", 4, 2, { "Ryzen 5000": "F11" })],
    ["A620M Base", "Norte", 120000, 12, mb("AM5", "A620", "DDR5", "Micro ATX", 2, 1)],
    ["B650M", "Norte", 190000, 8, mb("AM5", "B650", "DDR5", "Micro ATX", 4, 2)],
    ["X670 Pro", "Norte", 390000, 3, mb("AM5", "X670", "DDR5", "ATX", 4, 4)],
    ["B760M DDR4", "Norte", 160000, 7, mb("LGA1700", "B760", "DDR4", "Micro ATX", 4, 2, { "14a generación": "F10" })],
    ["Z790 DDR5", "Norte", 360000, 1, mb("LGA1700", "Z790", "DDR5", "ATX", 4, 4, { "14a generación": "F8" }), "outlet"],
  ]),
  ...group("ram", "RAM", [
    ["16 GB (2x8) DDR4 3200", "Pulso", 75000, 25, ram("DDR4", 16, 2, 3200, 34)],
    ["32 GB (2x16) DDR4 3600", "Pulso", 140000, 15, ram("DDR4", 32, 2, 3600, 42)],
    ["16 GB (2x8) DDR5 5200", "Pulso", 110000, 18, ram("DDR5", 16, 2, 5200, 34)],
    ["32 GB (2x16) DDR5 6000", "Pulso", 190000, 13, ram("DDR5", 32, 2, 6000, 35)],
    ["64 GB (2x32) DDR5 6000", "Pulso", 370000, 5, ram("DDR5", 64, 2, 6000, 44)],
    ["8 GB DDR4 3200", "Pulso", 30000, 0, ram("DDR4", 8, 1, 3200, 34), "reacondicionado"],
  ]),
  ...group("gpu", "GPU", [
    ["RTX 4060 8 GB", "Vértice", 520000, 9, gpu(115, 2, "1x 8 pines", 240)],
    ["RTX 4070 12 GB", "Vértice", 890000, 6, gpu(200, 2, "1x 8 pines", 267)],
    ["RTX 4070 Ti Super 16 GB", "Vértice", 1350000, 3, gpu(285, 3, "1x 16 pines", 305)],
    ["RX 7600 8 GB", "Vértice", 420000, 10, gpu(165, 2, "1x 8 pines", 242)],
    ["RX 7800 XT 16 GB", "Vértice", 830000, 4, gpu(263, 3, "2x 8 pines", 280)],
    ["RTX 3060 12 GB", "Vértice", 330000, 2, gpu(170, 2, "1x 8 pines", 242), "reacondicionado"],
  ]),
  ...group("storage", "SSD", [
    ["SSD SATA 480 GB", "Cubo", 45000, 30, ssd("SATA", "2.5 pulgadas", 480)],
    ["SSD SATA 960 GB", "Cubo", 80000, 17, ssd("SATA", "2.5 pulgadas", 960)],
    ["NVMe 500 GB", "Cubo", 60000, 22, ssd("NVMe", "M.2 2280", 500)],
    ["NVMe 1 TB", "Cubo", 100000, 20, ssd("NVMe", "M.2 2280", 1000)],
    ["NVMe 2 TB", "Cubo", 190000, 8, ssd("NVMe", "M.2 2280", 2000)],
    ["NVMe 4 TB", "Cubo", 420000, 2, ssd("NVMe", "M.2 2280", 4000)],
  ]),
  ...group("psu", "PSU", [
    ["500 W Bronze", "Voltio", 60000, 16, psu(500, "80 Plus Bronze", "1x PCIe 8 pines")],
    ["550 W Bronze", "Voltio", 75000, 14, psu(550, "80 Plus Bronze", "1x PCIe 8 pines")],
    ["650 W Bronze", "Voltio", 95000, 12, psu(650, "80 Plus Bronze", "2x PCIe 8 pines")],
    ["750 W Gold", "Voltio", 160000, 9, psu(750, "80 Plus Gold", "2x PCIe 8 pines")],
    ["850 W Gold", "Voltio", 210000, 5, psu(850, "80 Plus Gold", "3x PCIe 8 pines, 1x PCIe 16 pines")],
    ["1000 W Platinum", "Voltio", 330000, 2, psu(1000, "80 Plus Platinum", "4x PCIe 8 pines, 1x PCIe 16 pines")],
  ]),
  ...group("case", "CAS", [
    ["Compacto M", "Chapa", 70000, 8, pcCase(["Micro ATX", "Mini ITX"], 280, 155, 240)],
    ["Torre Media", "Chapa", 110000, 11, pcCase(["ATX", "Micro ATX", "Mini ITX"], 330, 165, 280)],
    ["Torre Malla", "Chapa", 150000, 7, pcCase(["ATX", "Micro ATX", "Mini ITX"], 380, 170, 360)],
    ["Cubo ITX", "Chapa", 160000, 3, pcCase(["Mini ITX"], 300, 70, 240)],
    ["Torre Grande", "Chapa", 240000, 2, pcCase(["ATX", "Micro ATX", "Mini ITX"], 420, 185, 360)],
    ["Torre Media outlet", "Chapa", 80000, 1, pcCase(["ATX", "Micro ATX"], 330, 160, 240), "outlet"],
  ]),
  ...group("cooler", "COO", [
    ["Aire 120", "Brisa", 45000, 20, cooler("aire", 150, 0, 154)],
    ["Aire Doble Torre", "Brisa", 90000, 9, cooler("aire", 220, 0, 162)],
    ["Perfil Bajo", "Brisa", 50000, 6, cooler("aire", 95, 0, 67)],
    ["Líquida 240", "Brisa", 130000, 8, cooler("líquida", 250, 240, 55)],
    ["Líquida 360", "Brisa", 190000, 4, cooler("líquida", 300, 360, 55)],
    ["Líquida 280", "Brisa", 165000, 0, cooler("líquida", 270, 280, 55)],
  ]),
];
