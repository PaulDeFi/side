import assert from "node:assert/strict";
import test from "node:test";
import {
  EMPTY_DRAFT,
  FUNNEL_STEPS,
  chipsFor,
  nextStep,
  prevStep,
  stepIndex,
  stepQuestion,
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

test("enfant et grands-parents : pas de « au travail » ni de « depuis combien de temps »", () => {
  assert.equal(stepQuestion("duree", "enfants"), "Quel âge a l'enfant ?");
  assert.doesNotMatch(stepQuestion("duree", "enfants"), /depuis combien de temps/i);
  assert.doesNotMatch(stepQuestion("lieu", "enfants"), /histoire a-t-elle commencé/i);
  assert.ok(!chipsFor("lieu", "enfants").includes("Au travail"));
  assert.ok(chipsFor("lieu", "enfants").includes("À la maison"));
  assert.doesNotMatch(stepQuestion("duree", "grands-parents"), /depuis combien de temps/i);
  assert.ok(!chipsFor("lieu", "grands-parents").includes("Au travail"));
  assert.ok(chipsFor("duree", "partenaire").includes("1 à 5 ans"));
  assert.ok(chipsFor("lieu", "partenaire").includes("Au travail"));
});

test("variante pub : 8 à 10 étapes, e-mail tôt", () => {
  const draft = { ...EMPTY_DRAFT, short: true, recipient: "partenaire" as const };
  const vis = visibleSteps(draft);
  assert.ok(vis.length >= 8 && vis.length <= 10);
  assert.equal(vis[0], "destinataire");
  assert.equal(vis[1], "email");
  assert.ok(!vis.includes("figures"));
  assert.equal(nextStep("destinataire", draft), "email");
});

test("figures sautée : on passe à livre, pas au début", () => {
  assert.equal(nextStep("chanson", EMPTY_DRAFT), "livre");
  assert.equal(nextStep("figures", EMPTY_DRAFT), "livre");
  assert.ok(!visibleSteps(EMPTY_DRAFT).includes("figures"));
});

test("compteur d'étapes : total fixe, ne recule pas si on saute l'apparence", () => {
  const photo = stepIndex("photo", EMPTY_DRAFT);
  const afterPhoto = stepIndex("prenom-destinataire", { ...EMPTY_DRAFT, hasPhoto: true });
  const buyer = stepIndex("prenom-acheteur", { ...EMPTY_DRAFT, hasPhoto: true });
  assert.equal(photo.total, afterPhoto.total);
  assert.equal(afterPhoto.total, buyer.total);
  assert.ok(afterPhoto.current > photo.current);
  assert.ok(buyer.current > afterPhoto.current);
});

test("e-mail : opt-in d'aperçu non pré-coché", () => {
  const draft = {
    ...EMPTY_DRAFT,
    email: "paul@instatech.fr",
    emailConfirm: "paul@instatech.fr",
    previewOptIn: false,
  };
  assert.match(validateStep("email", draft) ?? "", /affiche/);
});
