import assert from "node:assert/strict";
import test from "node:test";
import {
  EMPTY_DRAFT,
  FUNNEL_STEPS,
  nextStep,
  prevStep,
  validateStep,
  isChildRecipient,
  visibleSteps,
} from "./funnel.ts";

test("le questionnaire suit la mécanique du concurrent (~20 pas affichés)", () => {
  assert.ok(FUNNEL_STEPS.length >= 20 && FUNNEL_STEPS.length <= 28);
  assert.equal(FUNNEL_STEPS[0], "destinataire");
  assert.equal(FUNNEL_STEPS.at(-1), "email");
  assert.ok(FUNNEL_STEPS.includes("chanson"));
  assert.ok(FUNNEL_STEPS.includes("livre"));
  assert.ok(FUNNEL_STEPS.includes("figures"));
  assert.ok(FUNNEL_STEPS.includes("photo"));
});

test("l'apparence est sautée si une photo est fournie", () => {
  const draft = { ...EMPTY_DRAFT, hasPhoto: true };
  assert.equal(nextStep("photo", draft), "prenom-destinataire");
  assert.equal(nextStep("prenom-destinataire", draft), "prenom-acheteur");
  assert.ok(!visibleSteps(draft).includes("apparence-1"));
});

test("on revient en arrière sans retomber sur l'apparence sautée", () => {
  const draft = { ...EMPTY_DRAFT, hasPhoto: true };
  assert.equal(prevStep("prenom-acheteur", draft), "prenom-destinataire");
  assert.equal(prevStep("prenom-destinataire", draft), "photo");
});

test("photo d'enfant : tuteur obligatoire", () => {
  const draft = {
    ...EMPTY_DRAFT,
    recipient: "enfants" as const,
    hasPhoto: true,
    photoConsent: true,
    childGuardianConsent: false,
  };
  assert.equal(isChildRecipient("enfants"), true);
  assert.match(validateStep("photo", draft) ?? "", /tuteur/);
});

test("e-mail : opt-in d'aperçu non pré-coché", () => {
  const draft = { ...EMPTY_DRAFT, email: "paul@instatech.fr", previewOptIn: false };
  assert.match(validateStep("email", draft) ?? "", /affiche/);
});
