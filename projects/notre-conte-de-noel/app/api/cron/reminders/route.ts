import { listOrders, saveOrder } from "@/lib/orders";
import { purgePreviewPhotos } from "@/lib/photos";
import { REMINDER_SLOTS, sendReminder, shouldSendReminder } from "@/lib/reminders";
import { withJson } from "@/lib/http";

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET || process.env.ADMIN_PASSWORD;
  if (!secret) return false;
  const header = request.headers.get("authorization") || "";
  const query = new URL(request.url).searchParams.get("secret");
  return header === `Bearer ${secret}` || query === secret;
}

async function runReminders(dry: boolean) {
  const now = new Date();
  const orders = await listOrders();
  const items: { orderId: string; slot: string; detail: string }[] = [];
  for (const order of orders) {
    for (const slot of REMINDER_SLOTS) {
      if (!shouldSendReminder(order, slot, now)) continue;
      if (dry) {
        items.push({ orderId: order.id, slot, detail: "à envoyer" });
        continue;
      }
      const result = await sendReminder(order, slot);
      if (result.ok && process.env.RESEND_API_KEY) {
        order.remindersSent = [...(order.remindersSent || []), slot];
        await saveOrder(order);
      }
      items.push({ orderId: order.id, slot, detail: result.detail });
    }
  }
  const photos = dry ? [] : await purgePreviewPhotos(orders);
  return {
    sent: dry ? 0 : items.length,
    due: items.length,
    items,
    photosPurged: photos,
    resend: Boolean(process.env.RESEND_API_KEY),
    note: process.env.RESEND_API_KEY ? undefined : "RESEND_API_KEY absente : aucun envoi.",
  };
}

export const GET = withJson(async (request: Request) => {
  if (!authorized(request)) {
    return Response.json({ error: "Non autorisé." }, { status: 401 });
  }
  const dry = new URL(request.url).searchParams.get("dry") === "1";
  return Response.json(await runReminders(dry));
});

export const POST = withJson(async (request: Request) => {
  if (!authorized(request)) {
    return Response.json({ error: "Non autorisé." }, { status: 401 });
  }
  return Response.json(await runReminders(false));
});
