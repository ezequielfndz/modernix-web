"use client";

import dynamic from "next/dynamic";
import { Component, useRef, useState, type ReactNode } from "react";
import { slots, type Build, type SlotId } from "@/lib/build";
import { measure } from "@/lib/sketch";
import type { ViewHandle } from "./case-3d";
import { CaseFlat } from "./case-flat";

// Three.js se descarga solo acá, cuando hace falta.
const Case3d = dynamic(() => import("./case-3d"), { ssr: false, loading: () => <p className="p-4 text-sm text-muted">Cargando el boceto 3D</p> });

function supportsWebGL() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

class Fallback extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Solo se monta en el navegador (lo trae BuildStudio). */
export function CaseSketch({ build, active, bad }: { build: Build; active: SlotId; bad: SlotId[] }) {
  const [webgl] = useState(supportsWebGL);
  const [still] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [solid, setSolid] = useState(webgl && !still);
  const view = useRef<ViewHandle>(null);
  const flat = <CaseFlat build={build} active={active} bad={bad} />;
  const button = "flex h-11 min-w-11 items-center justify-center rounded-full border border-control bg-surface px-3 text-sm";

  return (
    <figure className="border border-line bg-surface">
      <div className="h-64 sm:h-96">
        {solid ? (
          <Fallback fallback={flat}>
            <Case3d build={build} active={active} bad={bad} still={still} handle={view} />
          </Fallback>
        ) : (
          flat
        )}
      </div>
      <figcaption className="flex flex-wrap items-center gap-2 border-t border-line p-3">
        <p className="mr-auto text-sm">
          <span className="block font-semibold">{slots.find((s) => s.id === active)!.name}</span>
          <span className="text-muted">{measure(active, build)}</span>
        </p>
        {solid && (
          <div className="flex gap-1">
            <button type="button" className={button} aria-label="Girar a la izquierda" onClick={() => view.current?.turn(-30)}>↺</button>
            <button type="button" className={button} aria-label="Girar a la derecha" onClick={() => view.current?.turn(30)}>↻</button>
            <button type="button" className={button} aria-label="Acercar" onClick={() => view.current?.zoom(0.8)}>+</button>
            <button type="button" className={button} aria-label="Alejar" onClick={() => view.current?.zoom(1.25)}>−</button>
          </div>
        )}
        {webgl ? (
          <button type="button" className={button} onClick={() => setSolid(!solid)}>{solid ? "Ver plano" : "Ver en 3D"}</button>
        ) : (
          <p className="text-sm text-muted">Vista plana: este equipo no muestra 3D.</p>
        )}
      </figcaption>
    </figure>
  );
}
