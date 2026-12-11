import { isAdminRequest } from "@/lib/admin-auth";
import { deliveryEmail, sendMail } from "@/lib/email";
import { deliverOrThrow } from "@/lib/pipeline";
import { applyDeliveryRetention, getOrder, saveOrder } from "@/lib/orders";

export async function POST(request: Request) {
  if (!(await isAdminRequest())) return Response.json({ error: "Non autorisé." }, { status: 401 });
  const body = (await request.json()) as { orderId?: string };
  const order = body.orderId ? await getOrder(body.orderId) : null;
  if (!order) return Response.json({ error: "Commande introuvable." }, { status: 404 });
  try {
    deliverOrThrow(order);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "QA" }, { status: 400 });
  }
  order.status = "delivered";
  applyDeliveryRetention(order, new Date().toISOString());
  await saveOrder(order);
  const mail = deliveryEmail(order);
  await sendMail({ to: order.email, ...mail });
  return Response.json({ ok: true, detail: "livré" });
}
