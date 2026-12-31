"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import type { Product } from "@/lib/product";
import { Skeleton } from "./skeleton";

// Solo en el navegador: el armado sale de la URL y de lo guardado en el equipo.
const BuildStudio = dynamic(() => import("./build-studio").then((m) => m.BuildStudio), { ssr: false, loading: Skeleton });

// La URL se lee del router: al navegar dentro del sitio, window.location todavía no cambió.
function WithQuery({ products }: { products: Product[] }) {
  return <BuildStudio products={products} query={useSearchParams().toString()} />;
}

export function BuildLoader({ products }: { products: Product[] }) {
  return (
    <Suspense fallback={<Skeleton />}>
      <WithQuery products={products} />
    </Suspense>
  );
}
