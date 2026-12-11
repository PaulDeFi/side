import { isAdminRequest } from "@/lib/admin-auth";
import { deliveryEmail, sendMail } from "@/lib/email";
import { publicErrorMessage, readRequestJson, withJson } from "@/lib/http";
import { deliverOrThrow } from "@/lib/pipeline";
import { applyDeliveryRetention, getOrder, invalidOrderIdResponse, saveOrder } from "@/lib/orders";

export const POST = withJson(async (request: Request) => {
  if (!(await isAdminRequest())) return Response.json({ error: "Non autorisé." }, { status: 401 });
  const parsed = await readRequestJson<{ orderId?: string }>(request);
  if (!parsed.ok) return parsed.response;
  const body = parsed.value;
  const badId = invalidOrderIdResponse(body.orderId);
  if (badId) return badId;
  const order = body.orderId ? await getOrder(body.orderId) : null;
  if (!order) return Response.json({ error: "Commande introuvable." }, { status: 404 });
  try {
    deliverOrThrow(order);
  } catch (error) {
    return Response.json({ error: publicErrorMessage(error) }, { status: 400 });
  }
  order.status = "delivered";
  applyDeliveryRetention(order, new Date().toISOString());
  await saveOrder(order);
  const mail = deliveryEmail(order);
  await sendMail({ to: order.email, ...mail });
  return Response.json({ ok: true, detail: "livré" });
});
