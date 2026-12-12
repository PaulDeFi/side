import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { EMPTY_DRAFT } from "./funnel.ts";
import { applyDeliveryRetention, assertTransition, canDeliver, createOrderInput } from "./orders.ts";
import { deliverOrThrow, runPaidToScenario } from "./pipeline/index.ts";

function sampleOrder() {
  return createOrderInput({
    email: "test@instatech.fr",
    draft: { ...EMPTY_DRAFT, buyerFirstName: "Paul", recipientFirstName: "Léa", originStory: "Un train de nuit." },
    previewSvg: "<svg></svg>",
    now: "2026-12-11T12:00:00.000Z",
  });
}

test("la livraison sans QA humaine est refusée", () => {
  const order = sampleOrder();
  order.status = "rendering";
  assert.equal(canDeliver(order), false);
  assert.throws(() => deliverOrThrow(order), /QA/);
});

test("qa_approved est le seul statut livrable", () => {
  const order = sampleOrder();
  order.status = "qa_approved";
  assert.equal(canDeliver(order), true);
  assert.doesNotThrow(() => deliverOrThrow(order));
});

test("on ne saute pas l'approbation du scénario", () => {
  assert.throws(() => assertTransition("paid", "rendering"));
  assert.doesNotThrow(() => assertTransition("paid", "scenario_ready"));
  assert.doesNotThrow(() => assertTransition("scenario_ready", "scenario_approved"));
});

test("sans clés IA, le scénario de secours reste français", async () => {
  const order = sampleOrder();
  order.status = "paid";
  const result = await runPaidToScenario(order);
  assert.ok(result.scenario?.title.includes("Léa"));
  assert.equal(result.scenario?.model, "fallback-template");
  assert.ok((result.totalCostUsd ?? 0) === 0);
});

test("le film est demandé en 3D Pixar, pas en aquarelle", () => {
  const images = readFileSync(new URL("./pipeline/images.ts", import.meta.url), "utf8");
  const video = readFileSync(new URL("./pipeline/video.ts", import.meta.url), "utf8");
  assert.match(images, /Pixar/);
  assert.match(video, /Pixar/);
  assert.match(images, /pas d'aquarelle/);
  assert.match(video, /pas d'aquarelle/);
  assert.doesNotMatch(images, /Noël, aquarelle/);
  assert.doesNotMatch(video, /animé, aquarelle/);
});

test("rétention photos 30 jours après la livraison", () => {
  const order = sampleOrder();
  applyDeliveryRetention(order, "2026-12-23T12:00:00.000Z");
  const days =
    (Date.parse(order.photosDeleteAfter) - Date.parse(order.deliveredAt ?? "")) / 86400000;
  assert.equal(days, 30);
  assert.notEqual(order.photosDeleteAfter, addDaysFromCreate(order));
});

function addDaysFromCreate(order: { createdAt: string }): string {
  const d = new Date(order.createdAt);
  d.setUTCDate(d.getUTCDate() + 30);
  return d.toISOString();
}
