import { listOrders } from "@/lib/orders";
import { purgePreviewPhotos } from "@/lib/photos";
import { withJson } from "@/lib/http";

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET || process.env.ADMIN_PASSWORD;
  if (!secret) return false;
  const header = request.headers.get("authorization") || "";
  const query = new URL(request.url).searchParams.get("secret");
  return header === `Bearer ${secret}` || query === secret;
}

export const GET = withJson(async (request: Request) => {
  if (!authorized(request)) {
    return Response.json({ error: "Non autorisé." }, { status: 401 });
  }
  const orders = await listOrders();
  const removed = await purgePreviewPhotos(orders);
  return Response.json({ removed, previewDays: 7 });
});
