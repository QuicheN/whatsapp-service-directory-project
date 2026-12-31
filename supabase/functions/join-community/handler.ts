export type JoinOutcome =
  | { result: "joined"; community: { id: string; name: string }; role: "member" | "reviewer" }
  | { result: "invalid_code" | "too_many_attempts" | "other_community" | "unknown_user" };

const FAILURE_STATUS = {
  invalid_code: 422,
  too_many_attempts: 429,
  other_community: 409,
  unknown_user: 401,
} as const;

/** Ignores case, spaces and the long dashes that phone keyboards insert. */
export function normalizeCode(input: unknown): string | null {
  if (typeof input !== "string" || input.length > 100) return null;
  const code = input.replace(/\s+/g, "").replace(/[\u2010-\u2015\u2212]/g, "-").toUpperCase();
  return code || null;
}

const failure = (error: string, status: number) => Response.json({ error }, { status });

export async function joinCommunity(
  request: Request,
  join: (code: string) => Promise<JoinOutcome>,
): Promise<Response> {
  if (request.method !== "POST") return failure("method_not_allowed", 405);
  const body = await request.json().catch(() => null);
  const code = normalizeCode(body?.code);
  if (!code) return failure("missing_code", 400);
  const outcome = await join(code);
  if (outcome.result !== "joined") return failure(outcome.result, FAILURE_STATUS[outcome.result]);
  return Response.json({ community: outcome.community, role: outcome.role });
}
