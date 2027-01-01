"use server";

import { headers } from "next/headers";
import { allow } from "@/lib/rate-limit";
import { createRequest, requestsReady } from "@/lib/request-store";
import { validateRequest } from "@/lib/requests";

export interface RequestResult {
  code?: string;
  errors: Record<string, string>;
  values: Record<string, string>;
}

export async function sendRequest(_: RequestResult, form: FormData): Promise<RequestResult> {
  const values = Object.fromEntries(form) as Record<string, string>;
  const { data, errors } = validateRequest(values);
  if (errors) return { errors, values };
  const fail = (message: string) => ({ errors: { form: message }, values });
  if (!requestsReady) return fail("Los trámites todavía no están disponibles.");
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (!allow(`tramite:${ip}`)) return fail("Enviaste muchos pedidos seguidos. Probá de nuevo en unos minutos.");
  try {
    return { code: await createRequest(data), errors: {}, values: {} };
  } catch (error) {
    console.error(error);
    return fail("No pudimos registrarlo. Probá de nuevo.");
  }
}
