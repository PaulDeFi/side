export const CLIENT_ERROR = "Oups, réessaie dans un instant.";

const LEAK =
  /ENOENT|EACCES|EPERM|EEXIST|\/var\/task|\/tmp\/|node_modules|supabase|stack|at Object\.|Cannot find|invalid input syntax|22P02|SQLSTATE|postgres|relation |column |uuid/i;

export function publicErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error ?? "");
  const trimmed = raw.trim();
  if (!trimmed) return CLIENT_ERROR;
  if (LEAK.test(trimmed)) return CLIENT_ERROR;
  if (trimmed.includes("\\") || /(?:^|[\s:])(?:\/|\.\.\/)/.test(trimmed)) return CLIENT_ERROR;
  if (trimmed.length > 140) return CLIENT_ERROR;
  return trimmed;
}

export function jsonError(error: unknown, status = 500): Response {
  if (status >= 500) console.error("[api]", error);
  return Response.json({ error: publicErrorMessage(error) }, { status });
}

export async function readRequestJson<T>(request: Request): Promise<{ ok: true; value: T } | { ok: false; response: Response }> {
  try {
    return { ok: true, value: (await request.json()) as T };
  } catch {
    return { ok: false, response: Response.json({ error: "Requête illisible." }, { status: 400 }) };
  }
}

export function withJson(handler: (request: Request) => Promise<Response>): (request: Request) => Promise<Response> {
  return async (request: Request) => {
    try {
      return await handler(request);
    } catch (error) {
      return jsonError(error, 500);
    }
  };
}
