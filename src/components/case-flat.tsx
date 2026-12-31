import { caseShape, layout, type Box } from "@/lib/sketch";
import type { Build, SlotId } from "@/lib/build";

export const fills: Record<Box["kind"], string> = {
  board: "--plate", chip: "--muted", tower: "--control", pump: "--control", radiator: "--control",
  module: "--accent", card: "--accent", drive: "--muted", supply: "--line",
};

/** Vista lateral en dos dimensiones: para equipos sin 3D, con movimiento reducido y mientras carga. */
export function CaseFlat({ build, active, bad }: { build: Build; active: SlotId; bad: SlotId[] }) {
  const { chosen, size: [depth, height] } = caseShape(build.case);
  const boxes = layout(build).sort((a, b) => a.pos[2] + a.size[2] / 2 - (b.pos[2] + b.size[2] / 2));
  return (
    <svg viewBox={`${-depth / 2 - 60} ${-height / 2 - 20} ${depth + 120} ${height + 40}`} role="img" aria-label="Vista lateral del gabinete con las piezas elegidas" className="h-full w-full">
      <rect
        x={-depth / 2} y={-height / 2} width={depth} height={height}
        fill="var(--bg)" stroke={active === "case" ? "var(--spark)" : bad.includes("case") ? "var(--error)" : "var(--control)"}
        strokeWidth={4} strokeDasharray={chosen ? undefined : "14 10"}
      />
      {boxes.map((b) => (
        <rect
          key={b.id}
          x={b.pos[0] - b.size[0] / 2} y={-b.pos[1] - b.size[1] / 2} width={b.size[0]} height={b.size[1]}
          fill={bad.includes(b.slot) ? "var(--error)" : `var(${fills[b.kind]})`}
          stroke={b.slot === active ? "var(--spark)" : "var(--ink)"}
          strokeWidth={b.slot === active ? 6 : 1.5}
        />
      ))}
    </svg>
  );
}
