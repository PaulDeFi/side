import { getOrderByUnsubToken, saveOrder } from "@/lib/orders";
import { withJson } from "@/lib/http";

export const POST = withJson(async (request: Request) => {
  const contentType = request.headers.get("content-type") || "";
  let token = "";
  if (contentType.includes("application/json")) {
    const body = (await request.json()) as { token?: string };
    token = body.token || "";
  } else {
    const form = await request.formData();
    token = String(form.get("token") || "");
  }
  const order = token ? await getOrderByUnsubToken(token) : null;
  if (!order) {
    if (contentType.includes("application/json")) {
      return Response.json({ error: "Lien invalide." }, { status: 400 });
    }
    return Response.redirect(new URL("/desinscription", request.url), 303);
  }
  if (!order.unsubscribedAt) {
    order.unsubscribedAt = new Date().toISOString();
    order.draft.reminderOptIn = false;
    await saveOrder(order);
  }
  if (contentType.includes("application/json")) {
    return Response.json({ ok: true });
  }
  const next = new URL("/desinscription", request.url);
  next.searchParams.set("token", token);
  next.searchParams.set("ok", "1");
  return Response.redirect(next, 303);
});
