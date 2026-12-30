// Armados de ejemplo. tests/kits.test.ts comprueba que las piezas sean compatibles.
export const kits = [
  {
    id: "inicial",
    name: "Kit inicial",
    use: "Para jugar en 1080p",
    skus: ["CPU-001", "MB-001", "RAM-001", "GPU-004", "SSD-003", "PSU-002", "CAS-001"],
  },
  {
    id: "medio",
    name: "Kit medio",
    use: "Para jugar en 1440p",
    skus: ["CPU-003", "MB-003", "RAM-004", "GPU-002", "SSD-004", "PSU-003", "CAS-002"],
  },
  {
    id: "alto",
    name: "Kit alto",
    use: "Para jugar y transmitir en 1440p",
    skus: ["CPU-004", "MB-004", "RAM-004", "GPU-003", "SSD-005", "PSU-005", "CAS-003", "COO-002"],
  },
];
