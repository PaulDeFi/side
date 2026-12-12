import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_DRAFT } from "./funnel.ts";
import { createOrderInput } from "./orders.ts";
import { reminderCopy, shouldSendReminder } from "./reminders.ts";

function order(partial: { reminderOptIn?: boolean; status?: "preview" | "paid"; createdAt?: string }) {
  const o = createOrderInput({
    email: "paul@instatech.fr",
    draft: { ...EMPTY_DRAFT, reminderOptIn: Boolean(partial.reminderOptIn), previewOptIn: true, email: "paul@instatech.fr" },
    previewSvg: "<svg/>",
    now: partial.createdAt || "2026-12-01T10:00:00.000Z",
  });
  if (partial.status) o.status = partial.status;
  return o;
}

test("sans opt-in, aucune relance", () => {
  const o = order({ reminderOptIn: false });
  assert.equal(shouldSendReminder(o, "r1", new Date("2026-12-10T10:00:00.000Z")), false);
});

test("opt-in CNIL : case false par défaut, r1 après 24 h", () => {
  assert.equal(EMPTY_DRAFT.reminderOptIn, false);
  const o = order({ reminderOptIn: true });
  assert.equal(shouldSendReminder(o, "r1", new Date("2026-12-01T12:00:00.000Z")), false);
  assert.equal(shouldSendReminder(o, "r1", new Date("2026-12-02T11:00:00.000Z")), true);
  assert.match(reminderCopy("deadline", o).html, /désinscrire/i);
});

test("commande payée : plus de relance panier", () => {
  const o = order({ reminderOptIn: true, status: "paid" });
  assert.equal(shouldSendReminder(o, "r1", new Date("2026-12-20T10:00:00.000Z")), false);
});

test("plus de relance r1-r3 après le 21/12 23 h 59, et pas d'Express", () => {
  const o = order({ reminderOptIn: true });
  assert.equal(shouldSendReminder(o, "r1", new Date("2026-12-22T00:00:30+01:00")), false);
  assert.doesNotMatch(reminderCopy("deadline", o).text, /Express/i);
  assert.doesNotMatch(reminderCopy("deadline", o).html, /Express/i);
  assert.match(reminderCopy("r1", o).text, /^Bonjour,/);
});
