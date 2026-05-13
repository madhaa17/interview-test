/** Tiny fetch Response stand-ins compatible with TanStack Query in JSDOM. */

export function stubJsonResponse(
  payload: unknown,
  init?: Readonly<{ status?: number; ok?: boolean }>,
): Response {
  const status = init?.status ?? 200;
  const ok =
    typeof init?.ok === "boolean" ? init.ok : status >= 200 && status < 300;

  return {
    ok,
    status,
    json: async () => payload,
  } as Response;
}
