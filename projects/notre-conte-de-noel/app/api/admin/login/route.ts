import { ADMIN_COOKIE, passwordOk, signAdminToken } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const body = (await request.json()) as { password?: string };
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
}
