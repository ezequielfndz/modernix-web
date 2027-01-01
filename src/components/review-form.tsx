"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveReview } from "@/app/producto/[slug]/actions";

export function ReviewForm({ sku }: { sku: string }) {
  const [message, action, pending] = useActionState(saveReview.bind(null, sku), "");
  const input = "w-full border border-control bg-surface px-5";

  return (
    <details className="mt-4">
      <summary className="flex min-h-11 cursor-pointer items-center font-medium underline">Escribir una reseña</summary>
      <form action={action} className="space-y-3">
        <p className="text-sm text-muted">
          Opinan quienes compraron con su cuenta. <Link href="/ingresar" className="underline">Ingresar</Link>
        </p>
        <label className="block text-sm">
          Nombre que se muestra
          <input name="autor" required maxLength={40} className={`min-h-11 rounded-full ${input}`} />
        </label>
        <label className="block text-sm">
          Puntaje
          <select name="puntaje" defaultValue="5" className={`min-h-11 rounded-full ${input}`}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} de 5</option>)}
          </select>
        </label>
        <label className="block text-sm">
          Tu experiencia
          <textarea name="texto" required minLength={10} maxLength={500} rows={3} className={`rounded-[30px] py-3 ${input}`} />
        </label>
        <button disabled={pending} className="min-h-11 rounded-full bg-accent px-6 font-medium text-on-accent disabled:opacity-60">Publicar</button>
        <p role="status" className="text-sm">{message}</p>
      </form>
    </details>
  );
}
