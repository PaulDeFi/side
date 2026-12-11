import { ADMIN_COOKIE, passwordOk, signAdminToken } from "@/lib/admin-auth";
import { readRequestJson, withJson } from "@/lib/http";

export const POST = withJson(async (request: Request) => {
  const parsed = await readRequestJson<{ password?: string }>(request);
  if (!parsed.ok) return parsed.response;
  const body = parsed.value;
  if (!body.password || !passwordOk(body.password)) {
    return Response.json({ error: "Refusé." }, { status: 401 });
  }
  const token = signAdminToken();
  return new Response(JSON.stringify({ ok: true }), {
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": `${ADMIN_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=43200`,
    },
  });
});
