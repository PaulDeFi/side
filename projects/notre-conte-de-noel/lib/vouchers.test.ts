import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_DRAFT } from "./funnel.ts";
import { createOrderInput } from "./orders.ts";
import { applyGiftRedemption, assertVoucherRedeemable, voucherRedeemPath } from "./vouchers.ts";

test("le lien de rédemption ouvre le funnel couple avec le code", () => {
  assert.equal(voucherRedeemPath(" AbC123 "), "/creer?bon=abc123");
});

test("un bon payé s'applique : film à 0 €, gift-paid, bon marqué", () => {
  const voucher = createOrderInput({
    email: "a@b.fr",
    draft: EMPTY_DRAFT,
    previewSvg: "<svg/>",
    productKind: "voucher",
  });
  voucher.status = "paid";
  const film = createOrderInput({
    email: "c@d.fr",
    draft: { ...EMPTY_DRAFT, voucherCode: voucher.voucherCode },
    previewSvg: "<svg/>",
  });
  const check = assertVoucherRedeemable(voucher, new Date("2026-12-12T12:00:00+01:00"));
  assert.equal(check.ok, true);
  applyGiftRedemption(film, voucher, new Date("2026-12-12T12:00:00+01:00"));
  assert.equal(film.amountCents, 0);
  assert.equal(film.giftPaid, true);
  assert.equal(film.status, "paid");
  assert.equal(film.redeemedVoucherId, voucher.id);
  assert.equal(voucher.redeemedByOrderId, film.id);
  assert.ok(voucher.redeemedAt);
});

test("un bon déjà utilisé ou après clôture est refusé", () => {
  const voucher = createOrderInput({
    email: "a@b.fr",
    draft: EMPTY_DRAFT,
    previewSvg: "<svg/>",
    productKind: "voucher",
  });
  voucher.status = "paid";
  voucher.redeemedAt = "2026-12-10T10:00:00.000Z";
  assert.equal(assertVoucherRedeemable(voucher, new Date("2026-12-12T12:00:00+01:00")).ok, false);
  const fresh = createOrderInput({
    email: "a@b.fr",
    draft: EMPTY_DRAFT,
    previewSvg: "<svg/>",
    productKind: "voucher",
  });
  fresh.status = "paid";
  const late = assertVoucherRedeemable(fresh, new Date("2026-12-22T00:00:30+01:00"));
  assert.equal(late.ok, false);
  if (!late.ok) assert.match(late.error, /Commandes closes/);
});
