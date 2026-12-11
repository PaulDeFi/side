import { isAdminRequest } from "@/lib/admin-auth";
import { withJson } from "@/lib/http";
import { listOrders, purchaseCount } from "@/lib/orders";

export const GET = withJson(async () => {
  if (!(await isAdminRequest())) return Response.json({ error: "Non autorisé." }, { status: 401 });
  const [orders, count] = await Promise.all([listOrders(), purchaseCount()]);
  return Response.json({ orders, purchaseCount: count });
});
