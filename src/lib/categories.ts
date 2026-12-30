import type { Category } from "@/data/seed";

export const categories: { id: Category; name: string }[] = [
  { id: "cpu", name: "Procesadores" },
  { id: "motherboard", name: "Motherboards" },
  { id: "ram", name: "Memorias" },
  { id: "gpu", name: "Placas de video" },
  { id: "storage", name: "Almacenamiento" },
  { id: "psu", name: "Fuentes" },
  { id: "case", name: "Gabinetes" },
  { id: "cooler", name: "Coolers" },
];

export const findCategory = (id: string) => categories.find((c) => c.id === id);

export const categoryImage = (id: Category) => `/img/categorias/${id}.webp`;
