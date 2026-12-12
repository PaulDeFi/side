import { CLOSED_ERROR, canAcceptOrder } from "./calendar.ts";
import type { Order } from "./orders.ts";

export function normalizeVoucherCode(code: string): string {
  return code.trim().replace(/\s+/g, "").toLowerCase();
}

export function voucherRedeemPath(code: string): string {
  return `/creer?bon=${encodeURIComponent(normalizeVoucherCode(code))}`;
}

export function assertVoucherRedeemable(
  voucher: Order | null,
  now = new Date(),
): { ok: true; voucher: Order } | { ok: false; error: string } {
  if (!voucher || voucher.productKind !== "voucher") {
    return { ok: false, error: "Ce code n'est pas un bon cadeau." };
  }
  if (voucher.status !== "paid") {
    return { ok: false, error: "Ce bon n'est pas encore payé." };
  }
  if (voucher.redeemedAt || voucher.redeemedByOrderId) {
    return { ok: false, error: "Ce bon a déjà été utilisé." };
  }
  const windowCheck = canAcceptOrder(now, false);
  if (!windowCheck.ok) {
    return { ok: false, error: windowCheck.error || CLOSED_ERROR };
  }
  return { ok: true, voucher };
}

export function applyGiftRedemption(film: Order, voucher: Order, now = new Date()): void {
  const iso = now.toISOString();
  film.amountCents = 0;
  film.giftPaid = true;
  film.redeemedVoucherId = voucher.id;
  film.status = "paid";
  film.paidAt = iso;
  film.updatedAt = iso;
  voucher.redeemedAt = iso;
  voucher.redeemedByOrderId = film.id;
  voucher.updatedAt = iso;
}
