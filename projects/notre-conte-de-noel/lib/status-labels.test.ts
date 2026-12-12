import assert from "node:assert/strict";
import test from "node:test";
import { ORDER_STATUSES } from "./orders.ts";
import { STATUS_LABELS, statusLabel } from "./status-labels.ts";

test("chaque statut interne a un libellé français, sans underscore", () => {
  for (const status of ORDER_STATUSES) {
    assert.ok(STATUS_LABELS[status]);
    assert.doesNotMatch(STATUS_LABELS[status], /_/);
    assert.doesNotMatch(STATUS_LABELS[status], /qa_pending|pending_payment/);
  }
  assert.equal(statusLabel("qa_pending"), "Relecture humaine");
  assert.equal(statusLabel("delivered"), "Film livré");
});
