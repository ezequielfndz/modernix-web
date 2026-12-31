"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type Ref } from "react";
import { BoxGeometry, EdgesGeometry, MathUtils, QuadraticBezierCurve3, Vector3, type Group } from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { Build, SlotId } from "@/lib/build";
import { caseShape, layout, type Box } from "@/lib/sketch";
import { fills } from "./case-flat";

export interface ViewHandle {
  turn: (degrees: number) => void;
  zoom: (factor: number) => void;
  reset: () => void;
}

const MM = 0.01;
// Hasta acá gira: más atrás, la tapa trasera taparía las piezas.
const [MIN_TURN, MAX_TURN] = [MathUtils.degToRad(-20), MathUtils.degToRad(75)];
const tokens = ["--bg", "--surface", "--ink", "--muted", "--line", "--control", "--plate", "--spark", "--accent", "--error"] as const;
type Colors = Record<string, string>;

/** Los colores salen del tema de la página y cambian con él. */
function useColors(): Colors {
  const read = () => {
    const style = getComputedStyle(document.documentElement);
    return Object.fromEntries(tokens.map((t) => [t, style.getPropertyValue(t).trim()]));
  };
  const [colors, setColors] = useState(read);
  useEffect(() => {
    const observer = new MutationObserver(() => setColors(read()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);
  return colors;
}

const scaled = (v: readonly number[]) => v.map((n) => n * MM) as [number, number, number];

function Block({ size, pos = [0, 0, 0], color, edge }: { size: [number, number, number]; pos?: [number, number, number]; color: string; edge: string }) {
  const [x, y, z] = scaled(size);
  const geometry = useMemo(() => new BoxGeometry(x, y, z), [x, y, z]);
  const edges = useMemo(() => new EdgesGeometry(geometry), [geometry]);
  useEffect(() => () => { geometry.dispose(); edges.dispose(); }, [geometry, edges]);
  return (
    <group position={scaled(pos)}>
      <mesh geometry={geometry}><meshLambertMaterial color={color} /></mesh>
      <lineSegments geometry={edges}><lineBasicMaterial color={edge} /></lineSegments>
    </group>
  );
}

function Fan({ radius, pos, rotation, color }: { radius: number; pos: [number, number, number]; rotation?: [number, number, number]; color: string }) {
  return (
    <group position={scaled(pos)} rotation={rotation}>
      {[radius, radius * 0.35].map((r) => (
        <mesh key={r}>
          <torusGeometry args={[r * MM, 2.5 * MM, 6, 32]} />
          <meshBasicMaterial color={color} />
        </mesh>
      ))}
    </group>
  );
}

/** Detalles mínimos para que cada caja se lea como la pieza que es. */
function Part({ box, color, edge, detail }: { box: Box; color: string; edge: string; detail: string }) {
  const [x, y, z] = box.size;
  return (
    <>
      <Block size={box.size} color={color} edge={edge} />
      {box.kind === "tower" && <Fan radius={x * 0.42} pos={[0, 0, z / 2 + 2]} color={detail} />}
      {box.kind === "pump" && <Fan radius={x * 0.35} pos={[0, 0, z / 2 + 2]} color={detail} />}
      {box.kind === "radiator" &&
        Array.from({ length: Math.round(x / 120) }, (_, i) => (
          <Fan key={i} radius={52} pos={[-x / 2 + 60 + i * 120, -y / 2 - 3, 0]} rotation={[Math.PI / 2, 0, 0]} color={detail} />
        ))}
      {box.kind === "module" && <Block size={[x + 2, y, 6]} pos={[0, 0, z / 2 - 3]} color={detail} edge={edge} />}
      {box.kind === "card" && <Block size={[x - 30, y * 0.3, 2]} pos={[0, 0, z / 2 + 1]} color={detail} edge={edge} />}
      {box.kind === "supply" && <Fan radius={32} pos={[0, 0, z / 2 + 2]} color={detail} />}
    </>
  );
}

/** La pieza nueva entra desde el lado abierto y se asienta en su lugar. */
function Entering({ position, delay, still, children }: { position: [number, number, number]; delay: number; still: boolean; children: React.ReactNode }) {
  const ref = useRef<Group>(null);
  const start = useRef(0);
  const invalidate = useThree((s) => s.invalidate);
  const place = (t: number) => {
    const rest = (1 - t) ** 3;
    ref.current!.position.set(position[0], position[1] + rest * 0.4, position[2] + rest * 2.4);
  };
  useLayoutEffect(() => {
    start.current = performance.now() + delay;
    place(still ? 1 : 0);
    invalidate();
    // Solo al montarse: cambiar de pieza cambia la clave y vuelve a entrar.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Otro gabinete mueve la pieza sin cambiarla: hay que volver a dibujar.
  useEffect(() => invalidate(), [position.join(), invalidate]); // eslint-disable-line react-hooks/exhaustive-deps
  useFrame(() => {
    if (still) return place(1);
    const t = MathUtils.clamp((performance.now() - start.current) / 380, 0, 1);
    place(t);
    if (t < 1) invalidate();
  });
  return <group ref={ref}>{children}</group>;
}

function Tubes({ boxes, color }: { boxes: Box[]; color: string }) {
  const pump = boxes.find((b) => b.kind === "pump");
  const radiator = boxes.find((b) => b.kind === "radiator");
  if (!pump || !radiator) return null;
  return (
    <>
      {[-14, 14].map((offset) => {
        const from = new Vector3(pump.pos[0] + 30, pump.pos[1] + offset, pump.pos[2]);
        const to = new Vector3(radiator.pos[0] + radiator.size[0] / 2 - 25 + offset, radiator.pos[1] - 15, radiator.pos[2]);
        const bend = new Vector3(to.x, from.y, to.z);
        const curve = new QuadraticBezierCurve3(from.multiplyScalar(MM), bend.multiplyScalar(MM), to.multiplyScalar(MM));
        return (
          <mesh key={offset}>
            <tubeGeometry args={[curve, 24, 7 * MM, 8]} />
            <meshLambertMaterial color={color} />
          </mesh>
        );
      })}
    </>
  );
}

function Controls({ distance, handle }: { distance: number; handle: Ref<ViewHandle> }) {
  const { camera, gl, invalidate } = useThree();
  const controls = useRef<OrbitControls>(null);

  const place = (azimuth: number, length: number, polar = 1.32) => {
    const orbit = controls.current!;
    camera.position.setFromSphericalCoords(MathUtils.clamp(length, orbit.minDistance, orbit.maxDistance), polar, MathUtils.clamp(azimuth, MIN_TURN, MAX_TURN));
    orbit.update();
    invalidate();
  };

  useEffect(() => {
    const orbit = new OrbitControls(camera, gl.domElement);
    controls.current = orbit;
    orbit.enablePan = false;
    orbit.minAzimuthAngle = MIN_TURN;
    orbit.maxAzimuthAngle = MAX_TURN;
    orbit.minPolarAngle = 0.5;
    orbit.maxPolarAngle = 1.65;
    orbit.addEventListener("change", () => invalidate());
    // Con el dedo: de costado gira, hacia arriba o abajo la página sigue bajando.
    orbit.domElement!.style.touchAction = "pan-y";
    // La rueda sigue moviendo la página; con Ctrl (o pellizco en el panel táctil) acerca.
    const wheel = (e: WheelEvent) => !e.ctrlKey && e.stopPropagation();
    const parent = gl.domElement.parentElement!;
    parent.addEventListener("wheel", wheel, { capture: true });
    return () => {
      parent.removeEventListener("wheel", wheel, { capture: true });
      orbit.dispose();
    };
  }, [camera, gl, invalidate]);

  useEffect(() => {
    const orbit = controls.current!;
    orbit.minDistance = distance * 0.55;
    orbit.maxDistance = distance * 1.5;
    place(0.55, distance);
  }, [distance]); // eslint-disable-line react-hooks/exhaustive-deps

  useImperativeHandle(handle, () => ({
    turn: (degrees) => place(controls.current!.getAzimuthalAngle() + MathUtils.degToRad(degrees), camera.position.length(), controls.current!.getPolarAngle()),
    zoom: (factor) => place(controls.current!.getAzimuthalAngle(), camera.position.length() * factor, controls.current!.getPolarAngle()),
    reset: () => place(0.55, distance),
  }));

  return null;
}

export default function Case3d({ build, active, bad, still, handle }: { build: Build; active: SlotId; bad: SlotId[]; still: boolean; handle: Ref<ViewHandle> }) {
  const colors = useColors();
  const { chosen, size: [depth, height, width] } = caseShape(build.case);
  const boxes = layout(build);
  const frame = active === "case" ? colors["--spark"] : bad.includes("case") ? colors["--error"] : colors["--control"];
  const distance = Math.max(height, depth) * MM * 2.65;
  const outline = useMemo(() => {
    const box = new BoxGeometry(depth * MM, height * MM, width * MM);
    const edges = new EdgesGeometry(box);
    box.dispose();
    return edges;
  }, [depth, height, width]);

  return (
    <Canvas flat frameloop="demand" dpr={[1, 1.75]} camera={{ fov: 32, position: [5, 3, 9] }} role="img" aria-label="Boceto 3D del gabinete con las piezas elegidas">
      <ambientLight intensity={2} />
      <directionalLight position={[3, 6, 8]} intensity={1.4} />
      <Controls distance={distance} handle={handle} />

      {/* Gabinete: bandeja y piso llenos, el resto en líneas para ver adentro. Sin elegir, solo líneas tenues. */}
      {chosen && (
        <>
          <Block size={[depth, height, 3]} pos={[0, 0, -width / 2 - 2]} color={colors["--bg"]} edge={frame} />
          <Block size={[depth, 3, width]} pos={[0, -height / 2 - 2, 0]} color={colors["--bg"]} edge={frame} />
          <Block size={[3, height, width]} pos={[-depth / 2 - 2, 0, 0]} color={colors["--bg"]} edge={frame} />
        </>
      )}
      <lineSegments geometry={outline}>
        <lineBasicMaterial color={frame} transparent opacity={chosen ? 1 : 0.55} />
      </lineSegments>

      {boxes.map((box, i) => {
        const wrong = bad.includes(box.slot);
        return (
          <Entering key={`${box.id}-${build[box.slot]!.sku}`} position={scaled(box.pos)} delay={i * 45} still={still}>
            <Part
              box={box}
              color={wrong ? colors["--error"] : colors[fills[box.kind]]}
              edge={box.slot === active ? colors["--spark"] : colors["--ink"]}
              detail={box.slot === active ? colors["--spark"] : colors["--surface"]}
            />
          </Entering>
        );
      })}
      <Tubes boxes={boxes} color={colors["--muted"]} />
    </Canvas>
  );
}
