export const guides = [
  {
    slug: "que-va-con-que",
    title: "Qué va con qué: procesador, mother y memoria",
    intro: "Tres datos que tienen que coincidir antes de mirar el precio.",
    sections: [
      ["Socket", "Es el encastre del procesador. Un procesador AM5 no entra en una mother AM4, y uno Intel no entra en una AMD."],
      ["BIOS", "Aunque el socket coincida, una mother puede necesitar una versión más nueva del BIOS para reconocer el procesador."],
      ["Memoria", "La mother admite DDR4 o DDR5, no las dos. Comprá dos módulos iguales para usar doble canal."],
    ],
    next: { href: "/armar", label: "Probarlo en el armador" },
  },
  {
    slug: "elegir-la-fuente",
    title: "Cómo elegir la fuente",
    intro: "Ni la más chica que alcance ni la más grande que haya.",
    sections: [
      ["Watts", "Sumá el consumo del procesador y la placa de video, más unos 100 W para el resto, y dejá un 20 % libre."],
      ["Cables", "Mirá qué conectores pide la placa de video. Algunas nuevas usan el de 16 pines."],
      ["Calidad", "Una certificación 80 Plus indica eficiencia, no garantiza calidad por sí sola. No recortes en esta pieza."],
    ],
    next: { href: "/productos/psu", label: "Ver fuentes" },
  },
  {
    slug: "por-donde-empezar",
    title: "Tu primera PC: en qué gastar",
    intro: "El orden depende de para qué la vas a usar.",
    sections: [
      ["Para jugar", "La placa de video es lo que más pesa. Acompañala con un procesador de gama media."],
      ["Para estudiar o trabajar", "Un procesador con video integrado evita comprar placa. Priorizá memoria y un disco NVMe."],
      ["Para después", "Una buena mother y una fuente con margen permiten mejorar sin cambiar todo."],
    ],
    next: { href: "/kits", label: "Ver kits armados" },
  },
];
