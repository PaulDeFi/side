import { BRAND, ORDER_DEADLINE, SITE_URL } from "./brand.ts";
import { standardCloseAt } from "./calendar.ts";
import { sendMail } from "./email.ts";
import { helloLine } from "./greeting.ts";
import type { Order } from "./orders.ts";

export const REMINDER_SLOTS = ["r1", "r2", "r3", "deadline"] as const;
export type ReminderSlot = (typeof REMINDER_SLOTS)[number];

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function unsubUrl(order: Order): string {
  return `${SITE_URL}/desinscription?token=${encodeURIComponent(order.unsubToken || order.customerToken)}`;
}

export function reminderCopy(
  slot: ReminderSlot,
  order: Order,
): { subject: string; html: string; text: string } {
  const hello = helloLine(order.draft.buyerFirstName);
  const offer = `${SITE_URL}/offre?id=${order.id}`;
  const unsub = unsubUrl(order);
  const lines: Record<ReminderSlot, { subject: string; body: string }> = {
    r1: {
      subject: `Votre affiche vous attend — ${BRAND.name}`,
      body: `L'affiche de ${order.draft.recipientFirstName || "votre film"} est prête. Elle n'engage pas de paiement.`,
    },
    r2: {
      subject: `On a gardé votre film — ${BRAND.name}`,
      body: `Trois questions suffisaient. Le lien vers l'offre est toujours là, sans relance commerciale hors consentement.`,
    },
    r3: {
      subject: `Dernier souvenir avant de ranger — ${BRAND.name}`,
      body: `Si le moment n'est pas le bon, ignorez ce message. Sinon, l'offre est ici.`,
    },
    deadline: {
      subject: `Avant le ${ORDER_DEADLINE.label} — ${BRAND.name}`,
      body: `La commande se clôt le ${ORDER_DEADLINE.label} à ${ORDER_DEADLINE.timeLabel}. Après, nous ne prenons plus de commande pour Noël.`,
    },
  };
  const { subject, body } = lines[slot];
  const text = `${hello}\n\n${body}\n\n${offer}\n\nSe désinscrire : ${unsub}\n${BRAND.name}`;
  const html = `<p>${escapeHtml(hello)}</p><p>${escapeHtml(body)}</p><p><a href="${offer}">Reprendre l'offre</a></p><p><a href="${unsub}">Se désinscrire</a></p>`;
  return { subject, html, text };
}

export function reminderDueAt(createdAt: string, slot: ReminderSlot): Date {
  const created = new Date(createdAt);
  if (slot === "r1") return new Date(created.getTime() + 24 * 3600 * 1000);
  if (slot === "r2") return new Date(created.getTime() + 3 * 24 * 3600 * 1000);
  if (slot === "r3") return new Date(created.getTime() + 7 * 24 * 3600 * 1000);
  return new Date(`${ORDER_DEADLINE.isoDate}T08:00:00+01:00`);
}

export function shouldSendReminder(order: Order, slot: ReminderSlot, now = new Date()): boolean {
  if (!order.draft.reminderOptIn) return false;
  if (order.unsubscribedAt) return false;
  if (order.status !== "preview" && order.status !== "pending_payment") return false;
  if ((order.remindersSent || []).includes(slot)) return false;
  if (now.getTime() > standardCloseAt()) return false;
  return now.getTime() >= reminderDueAt(order.createdAt, slot).getTime();
}

export async function sendReminder(order: Order, slot: ReminderSlot): Promise<{ ok: boolean; detail: string }> {
  if (!process.env.RESEND_API_KEY) {
    return { ok: true, detail: "RESEND_API_KEY absente : relance non envoyée." };
  }
  const mail = reminderCopy(slot, order);
  return sendMail({ to: order.email, ...mail });
}
