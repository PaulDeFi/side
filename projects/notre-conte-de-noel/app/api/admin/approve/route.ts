import { isAdminRequest } from "@/lib/admin-auth";
import { statusEmail, sendMail } from "@/lib/email";
import { readRequestJson, withJson } from "@/lib/http";
import { assertTransition, getOrder, invalidOrderIdResponse, saveOrder } from "@/lib/orders";
import { statusLabel } from "@/lib/status-labels";

export const POST = withJson(async (request: Request) => {
  const parsed = await readRequestJson<{ orderId?: string; kind?: string; token?: string }>(request);
  const body = parsed.ok ? parsed.value : {};

  if (body.kind === "scenario-customer") {
    if (!parsed.ok) return parsed.response;
    const badId = invalidOrderIdResponse(body.orderId);
    if (badId) return badId;
    const order = body.orderId ? await getOrder(body.orderId) : null;
    if (!order) return Response.json({ error: "Commande introuvable." }, { status: 404 });
    if (body.token !== order.customerToken) return Response.json({ error: "Lien invalide." }, { status: 403 });
    assertTransition(order.status, "scenario_approved");
    order.status = "scenario_approved";
    order.updatedAt = new Date().toISOString();
    await saveOrder(order);
    return Response.json({ ok: true });
  }

  if (!(await isAdminRequest())) {
    return Response.json({ error: "Non autorisé." }, { status: 401 });
  }

  if (!parsed.ok) return parsed.response;
  const badAdminId = invalidOrderIdResponse(body.orderId);
  if (badAdminId) return badAdminId;
  const order = body.orderId ? await getOrder(body.orderId) : null;
  if (!order) return Response.json({ error: "Commande introuvable." }, { status: 404 });

  if (body.kind === "scenario") {
    if (order.status === "paid") {
      order.status = "scenario_ready";
    }
    assertTransition(order.status, "scenario_approved");
    order.status = "scenario_approved";
  } else if (body.kind === "film") {
    if (order.status === "rendering") order.status = "qa_pending";
    assertTransition(order.status, "qa_approved");
    order.status = "qa_approved";
  } else {
    return Response.json({ error: "Kind inconnu." }, { status: 400 });
  }
  order.updatedAt = new Date().toISOString();
  await saveOrder(order);
  const mail = statusEmail(order, `Statut : ${statusLabel(order.status)}.`);
  await sendMail({ to: order.email, ...mail });
  return Response.json({ ok: true, detail: order.status });
});
