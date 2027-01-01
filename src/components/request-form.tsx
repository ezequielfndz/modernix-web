"use client";

import { useActionState } from "react";
import { sendRequest } from "@/app/tramites/actions";
import type { RequestType } from "@/lib/requests";

export function RequestForm({ type, order = "" }: { type: RequestType; order?: string }) {
  const [state, action, pending] = useActionState(sendRequest, { errors: {}, values: {} });
  const { errors, values } = state;

  if (state.code) {
    return (
      <div role="status" className="border border-t-4 border-line border-t-spark bg-surface p-5">
        <p>Registramos tu pedido. Guardá este código de trámite:</p>
        <p className="my-2 font-display text-4xl font-black break-all">{state.code}</p>
        <p className="text-sm text-muted">Es una demo: nadie te va a escribir y no hay dinero que devolver.</p>
      </div>
    );
  }

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium">{label}</label>
      <input id={name} name={name} defaultValue={values[name] ?? props.defaultValue} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${name}-error` : undefined} {...props} className={`min-h-11 w-full rounded-full border bg-surface px-5 ${errors[name] ? "border-error" : "border-control"}`} />
      {errors[name] && <p id={`${name}-error`} className="mt-1 text-sm text-error">{errors[name]}</p>}
    </div>
  );

  return (
    <form action={action} noValidate className="space-y-4">
      <input type="hidden" name="tipo" value={type} />
      {field("nombre", "Nombre y apellido", { autoComplete: "name", maxLength: 120 })}
      {field("email", "Email", { type: "email", autoComplete: "email", maxLength: 120 })}
      {field("pedido", "Número de pedido (si lo tenés)", { maxLength: 8, defaultValue: order })}
      <div>
        <label htmlFor="detalle" className="mb-1 block text-sm font-medium">{type === "garantia" ? "Qué falla" : "Comentario (opcional)"}</label>
        <textarea id="detalle" name="detalle" rows={3} maxLength={500} defaultValue={values.detalle} aria-invalid={!!errors.detalle} aria-describedby={errors.detalle ? "detalle-error" : undefined} className={`w-full rounded-[30px] border bg-surface px-5 py-3 ${errors.detalle ? "border-error" : "border-control"}`} />
        {errors.detalle && <p id="detalle-error" className="mt-1 text-sm text-error">{errors.detalle}</p>}
      </div>
      <button type="submit" disabled={pending} className="min-h-12 w-full rounded-full bg-accent px-6 font-medium text-on-accent disabled:opacity-60">
        {pending ? "Enviando" : type === "garantia" ? "Iniciar garantía" : "Arrepentirme de la compra"}
      </button>
      <p role="alert" className="text-sm text-error">{errors.form}</p>
    </form>
  );
}
