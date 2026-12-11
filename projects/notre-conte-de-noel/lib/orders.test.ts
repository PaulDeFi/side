import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_DRAFT } from "./funnel.ts";
import { createOrderInput } from "./orders.ts";

test("une commande d'aperçu n'est pas un achat", () => {
  const order = createOrderInput({
    email: "a@b.fr",
    draft: EMPTY_DRAFT,
    previewSvg: "<svg />",
  });
  assert.equal(order.status, "preview");
  assert.equal(order.eventId, order.id);
  assert.ok(order.eventId.length > 8);
  assert.equal(order.currency, "eur");
});
