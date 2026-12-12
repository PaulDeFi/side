import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  chipId,
  chipImageSrc,
  contextKeys,
  neededContextVariants,
  funnelImageIfPresent,
  isCoupleDrawnFile,
  isPlainChipStep,
  isTextOnlyChip,
  resolveFunnelImageSrc,
} from "./chip-id.ts";
import { funnelOptionManifest, missingFunnelImages } from "./funnel-options.ts";
import {
  applyCharacterPhoto,
  EMPTY_DRAFT,
  hasFacePhotos,
  EXTRA_TRAIT_CHIPS,
  FUNNEL_STEPS,
  petBreedsFor,
  OCCASION_LABELS,
  RECIPIENT_CHOICES,
  chipsFor,
  isChildRecipient,
  nextStep,
  occasionsFor,
  photoConsentError,
  FIRST_NAME_MAX,
  photoNeedsMoreFaces,
  photoQuiState,
  placeDetailPlaceholder,
  prevStep,
  sameFirstName,
  SHORT_FUNNEL_MAX,
  SHORT_FUNNEL_MIN,
  stepIndex,
  stepQuestion,
  unassignedCharacters,
  validateStep,
  visibleRecipients,
  visibleSteps,
} from "./funnel.ts";

test("le questionnaire suit la mécanique du concurrent (~20 pas affichés)", () => {
  assert.ok(FUNNEL_STEPS.length >= 20 && FUNNEL_STEPS.length <= 30);
  assert.ok(FUNNEL_STEPS.includes("rire-what"));
  assert.equal(FUNNEL_STEPS[0], "destinataire");
  assert.equal(FUNNEL_STEPS.at(-1), "email");
  assert.ok(FUNNEL_STEPS.includes("chanson"));
  assert.ok(FUNNEL_STEPS.includes("livre"));
  assert.ok(FUNNEL_STEPS.includes("photo"));
  assert.ok(FUNNEL_STEPS.includes("photo-qui"));
  assert.ok(FUNNEL_STEPS.includes("portraits"));
});

test("12 destinataires dans le code, couple seulement à l'écran", () => {
  assert.equal(RECIPIENT_CHOICES.length, 12);
  assert.ok(RECIPIENT_CHOICES.includes("mari"));
  assert.ok(RECIPIENT_CHOICES.includes("petit-enfant"));
  assert.ok(RECIPIENT_CHOICES.includes("meilleure-amie"));
  assert.deepEqual(visibleRecipients(), ["mari", "femme"]);
});

test("l'apparence est sautée si une photo est fournie", () => {
  const draft = { ...EMPTY_DRAFT, hasPhoto: true, recipient: "mari" as const };
  assert.equal(nextStep("prenom-destinataire", draft), "photo");
  assert.ok(!visibleSteps(draft).includes("prenom-acheteur"));
  assert.equal(nextStep("photo", draft), "autres");
  assert.ok(!visibleSteps(draft).includes("apparence-1"));
});

test("après des visages, on attribue qui est qui", () => {
  const faces = [{ id: "f1", src: "data:image/jpeg;base64,x" }];
  const draft = { ...EMPTY_DRAFT, hasPhoto: true, recipient: "mari" as const, photoFaces: faces };
  assert.equal(nextStep("photo", draft), "photo-qui");
  assert.equal(nextStep("photo-qui", draft), "autres");
  assert.equal(prevStep("autres", draft), "photo-qui");
  assert.equal(stepQuestion("photo-qui", "mari"), "Qui est qui\u00a0?");
});

test("on revient en arrière sans retomber sur l'apparence sautée", () => {
  const draft = { ...EMPTY_DRAFT, hasPhoto: true, recipient: "mari" as const };
  assert.equal(prevStep("photo", draft), "prenom-destinataire");
  assert.equal(prevStep("autres", draft), "photo");
});

test("une photo par personnage se range dans photos et photoPath", () => {
  const first = applyCharacterPhoto(EMPTY_DRAFT, "recipient", "a.jpg");
  assert.equal(first.photos.recipient, "a.jpg");
  assert.equal(first.photoPath, "a.jpg");
  assert.equal(first.hasPhoto, true);
  const both = applyCharacterPhoto(first, "buyer", "b.jpg");
  assert.equal(both.photos.buyer, "b.jpg");
  assert.equal(both.photoPath, "a.jpg");
  const cleared = applyCharacterPhoto(both, "recipient", "");
  assert.equal(cleared.photos.recipient, undefined);
  assert.equal(cleared.photoPath, "b.jpg");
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
  assert.equal(isChildRecipient("petit-enfant"), true);
  assert.match(validateStep("photo", draft) ?? "", /tuteur/);
  assert.match(photoConsentError(draft) ?? "", /tuteur/);
  assert.match(
    photoConsentError({ ...EMPTY_DRAFT, recipient: "enfants" as const, photoConsent: false, childGuardianConsent: true }) ?? "",
    /droit à l'image/,
  );
  assert.doesNotMatch(
    photoConsentError({ ...EMPTY_DRAFT, recipient: "enfants" as const, photoConsent: false, childGuardianConsent: true }) ?? "",
    /tuteur/,
  );
  assert.equal(
    validateStep("photo", { ...EMPTY_DRAFT, recipient: "enfants" as const, childGuardianConsent: false }),
    null,
  );
});

test("qui est qui : tout le monde ou personne, pas un entre-deux", () => {
  const faces = [{ id: "f1", src: "data:image/jpeg;base64,x" }, { id: "f2", src: "data:image/jpeg;base64,y" }];
  const base = {
    ...EMPTY_DRAFT,
    hasPhoto: true,
    recipient: "mari" as const,
    recipientFirstName: "Léa",
    buyerFirstName: "Paul",
    photoFaces: faces,
  };
  assert.equal(photoQuiState(base), "empty");
  assert.equal(validateStep("photo-qui", base), null);
  assert.equal(unassignedCharacters(base).map((p) => p.name).join(","), "Léa,Paul");
  const one = { ...base, photoAssign: { recipient: "f1" } };
  assert.equal(photoQuiState(one), "partial");
  assert.match(validateStep("photo-qui", one) ?? "", /Paul/);
  const both = { ...base, photoAssign: { recipient: "f1", buyer: "f2" } };
  assert.equal(photoQuiState(both), "ok");
  assert.equal(validateStep("photo-qui", both), null);
});

test("enfant : pas de prénom ni d'apparence de l'acheteur", () => {
  const draft = { ...EMPTY_DRAFT, recipient: "enfants" as const, hasPhoto: true };
  assert.equal(nextStep("prenom-destinataire", draft), "photo");
  assert.equal(nextStep("photo", draft), "autres");
  assert.ok(!visibleSteps(draft).includes("prenom-acheteur"));
  assert.ok(!visibleSteps(draft).includes("apparence-2"));
});

test("enfant et grands-parents : pas de « au travail » ni de « depuis combien de temps »", () => {
  assert.equal(stepQuestion("duree", "enfants"), "Quel âge a l'enfant\u00a0?");
  assert.doesNotMatch(stepQuestion("duree", "enfants"), /depuis combien de temps/i);
  assert.doesNotMatch(stepQuestion("lieu", "enfants"), /histoire a-t-elle commencé/i);
  assert.ok(!chipsFor("lieu", "enfants").includes("Au travail"));
  assert.ok(chipsFor("lieu", "enfants").includes("À la maison"));
  assert.doesNotMatch(stepQuestion("duree", "grands-parents"), /depuis combien de temps/i);
  assert.ok(!chipsFor("lieu", "grands-parents").includes("Au travail"));
  assert.ok(chipsFor("duree", "partenaire").includes("1 à 5 ans"));
  assert.ok(chipsFor("lieu", "mari").includes("Au travail"));
});

test("occasions de couple absentes pour enfant et grands-parents", () => {
  const coupleOnly = ["Pour le dire", "Nos années à deux", "Un mariage"];
  for (const id of ["enfants", "petit-enfant", "grands-parents", "maman"] as const) {
    const labels = occasionsFor(id).map((o) => OCCASION_LABELS[o]);
    for (const forbidden of coupleOnly) {
      assert.ok(!labels.includes(forbidden), `${id} ne doit pas proposer ${forbidden}`);
    }
  }
  const couple = occasionsFor("femme").map((o) => OCCASION_LABELS[o]);
  assert.ok(couple.includes("Pour le dire"));
  assert.ok(couple.includes("Un mariage"));
});

test("précision du lieu adaptée à la branche", () => {
  assert.equal(stepQuestion("lieu-detail", "enfants"), "Où, plus précisément\u00a0?");
  assert.match(placeDetailPlaceholder("enfants"), /sapin/i);
  assert.equal(stepQuestion("lieu-detail", "mari"), "Comment, exactement\u00a0?");
  assert.match(placeDetailPlaceholder("mari"), /open space/i);
  assert.doesNotMatch(placeDetailPlaceholder("enfants"), /open space/i);
});

test("variante pub : 8 à 10 étapes, e-mail tôt", () => {
  const draft = { ...EMPTY_DRAFT, short: true, recipient: "partenaire" as const };
  const vis = visibleSteps(draft);
  assert.ok(vis.length >= SHORT_FUNNEL_MIN && vis.length <= SHORT_FUNNEL_MAX);
  assert.equal(vis[0], "destinataire");
  assert.equal(vis[1], "email");
  assert.ok(!vis.includes("figures"));
  assert.equal(nextStep("destinataire", draft), "email");
});

test("figures sautée : on passe à livre, pas au début", () => {
  assert.ok(!visibleSteps(EMPTY_DRAFT).includes("figures"));
  assert.ok(!visibleSteps(EMPTY_DRAFT).includes("chanson"));
  assert.ok(!visibleSteps(EMPTY_DRAFT).includes("livre"));
  assert.equal(nextStep("essentiel", EMPTY_DRAFT), "portraits");
  assert.equal(nextStep("figures", EMPTY_DRAFT), "portraits");
  assert.equal(nextStep("livre", EMPTY_DRAFT), "portraits");
});

test("compteur d'étapes : le parcours visible avance de 1 et le total ne recule pas", () => {
  const couple = { ...EMPTY_DRAFT, recipient: "mari" as const };
  const shown = visibleSteps(couple);
  assert.ok(!shown.includes("univers"));
  assert.ok(!shown.includes("figures"));
  for (let i = 1; i < shown.length; i += 1) {
    const prev = stepIndex(shown[i - 1], couple);
    const at = stepIndex(shown[i], couple);
    assert.equal(at.total, prev.total);
    assert.equal(at.current, prev.current + 1);
  }
  const first = stepIndex(shown[0], couple);
  const last = stepIndex(shown.at(-1)!, couple);
  assert.equal(first.current, 1);
  assert.equal(last.current, shown.length);
  assert.ok(last.total >= last.current);
  const withPlace = { ...couple, place: "Au travail" };
  const duree = stepIndex("duree", withPlace);
  const lieu = stepIndex("lieu", withPlace);
  assert.equal(lieu.current, duree.current + 1);
  assert.equal(lieu.total, duree.total);
  const withOrigin = { ...withPlace, originStory: "Un regard" };
  const withPhoto = {
    ...withOrigin,
    hasPhoto: true,
    photoFaces: [{ id: "f1", src: "data:image/jpeg;base64,x" }],
  };
  assert.equal(stepIndex("destinataire", EMPTY_DRAFT).total, stepIndex("destinataire", couple).total);
  assert.equal(stepIndex("destinataire", couple).total, stepIndex("occasion", couple).total);
  assert.equal(stepIndex("destinataire", couple).total, stepIndex("email", withPlace).total);
  assert.equal(stepIndex("email", withOrigin).total, stepIndex("email", withPhoto).total);
  assert.equal(stepIndex("email", couple).total, stepIndex("email", withPhoto).total);
  const assigned = {
    ...withOrigin,
    recipientFirstName: "Léa",
    buyerFirstName: "Paul",
    hasPhoto: true,
    photoFaces: [
      { id: "f1", src: "data:image/jpeg;base64,x" },
      { id: "f2", src: "data:image/jpeg;base64,y" },
    ],
    photoAssign: { recipient: "f1", buyer: "f2" },
  };
  const emailNoPhoto = stepIndex("email", withOrigin);
  const emailAssigned = stepIndex("email", assigned);
  assert.equal(emailAssigned.total, emailNoPhoto.total - 1);
  assert.equal(emailAssigned.current, emailAssigned.total);
  const facesWithoutFlag = { ...assigned, hasPhoto: false };
  assert.equal(hasFacePhotos(facesWithoutFlag), true);
  assert.ok(!visibleSteps(facesWithoutFlag).includes("apparence-1"));
  assert.ok(visibleSteps(facesWithoutFlag).includes("photo-qui"));
  assert.ok(!visibleSteps(facesWithoutFlag).includes("apparence-2"));
  assert.equal(stepIndex("email", facesWithoutFlag).total, emailAssigned.total);
  assert.equal(stepIndex("email", facesWithoutFlag).current, stepIndex("email", facesWithoutFlag).total);
  const shownAssigned = visibleSteps(assigned);
  for (let i = 1; i < shownAssigned.length; i += 1) {
    const prev = stepIndex(shownAssigned[i - 1], assigned);
    const at = stepIndex(shownAssigned[i], assigned);
    assert.equal(at.total, prev.total);
    assert.equal(at.current, prev.current + 1);
  }
});

test("couple : vos prénoms sur une seule étape", () => {
  const draft = { ...EMPTY_DRAFT, recipient: "mari" as const };
  assert.equal(stepQuestion("prenom-destinataire", "mari"), "Vos prénoms");
  assert.match(validateStep("prenom-destinataire", draft) ?? "", /votre prénom/i);
  assert.match(
    validateStep("prenom-destinataire", { ...draft, buyerFirstName: "Paul" }) ?? "",
    /conjoint/,
  );
  assert.equal(
    validateStep("prenom-destinataire", {
      ...draft,
      buyerFirstName: "Paul",
      recipientFirstName: "Léa",
    }),
    null,
  );
  assert.match(
    validateStep("prenom-destinataire", {
      ...draft,
      buyerFirstName: "Léa",
      recipientFirstName: "Lea",
    }) ?? "",
    /identiques/,
  );
  assert.equal(sameFirstName("Inès", "Ines"), true);
  assert.equal(FIRST_NAME_MAX, 24);
  assert.ok(!visibleSteps(draft).includes("prenom-acheteur"));
  assert.ok(visibleSteps(draft).includes("rire-what"));
  assert.equal(nextStep("rire-what", { ...draft, funnyDetail: "Un plat brûlé" }), "present");
});

test("e-mail : opt-in d'aperçu non pré-coché", () => {
  const draft = {
    ...EMPTY_DRAFT,
    email: "paul@instatech.fr",
    emailConfirm: "paul@instatech.fr",
    previewOptIn: false,
  };
  assert.match(validateStep("email", draft) ?? "", /affiche/);
  assert.equal(EMPTY_DRAFT.reminderOptIn, false);
});

test("les précisions sont des vignettes, pas un texte obligatoire", () => {
  assert.ok(chipsFor("lieu-detail", "mari", { place: "Au travail" }).includes("Dans la même équipe"));
  assert.ok(chipsFor("lieu-detail", "mari", { place: "En soirée" }).includes("Au bar"));
  assert.ok(chipsFor("rire-detail", "mari").includes("Nous deux"));
  assert.ok(!chipsFor("rire-detail", "mari").includes("Les enfants"));
  assert.ok(!chipsFor("rire-detail", "mari").includes("Les grands-parents"));
  assert.ok(!chipsFor("rire-detail", "mari").includes("Toute la famille"));
  assert.ok(chipsFor("rire-what", "mari").includes("Un plat brûlé"));
  assert.ok(chipsFor("rire-what", "mari").includes("Je ne sais plus"));
  assert.ok(chipsFor("lieu-detail", "enfants").includes("Sous le sapin"));
  assert.ok(chipsFor("present-detail", "mari").includes("Le café du matin"));
  assert.equal(validateStep("rire-detail", { ...EMPTY_DRAFT, funnyWho: "Nous deux" }), null);
  assert.equal(validateStep("rire-what", { ...EMPTY_DRAFT, funnyDetail: "Autre" }), null);
  assert.equal(nextStep("rire-detail", { ...EMPTY_DRAFT, funnyWho: "Nous deux" }), "rire-what");
  assert.equal(validateStep("lieu-detail", { ...EMPTY_DRAFT, placeDetail: "Dans la même équipe" }), null);
  assert.match(validateStep("rire-detail", EMPTY_DRAFT) ?? "", /qui était là/);
});

test("chaque option a un fichier /funnel/<étape>/<id>.webp", () => {
  assert.equal(chipId("Mon mari"), "mari");
  assert.equal(chipId("Aimé(e)"), "aime");
  assert.equal(chipId("Nous deux"), "nous-deux");
  assert.equal(chipId("Taches de rousseur"), "taches-de-rousseur");
  assert.equal(chipId("Personne d'autre"), "personne-dautre");
  assert.equal(chipImageSrc("rire-detail", "nous-deux"), "/funnel/rire-detail/nous-deux.webp");
  const rows = funnelOptionManifest();
  assert.ok(rows.length > 40);
  assert.ok(rows.some((row) => row.step === "destinataire" && row.option === "mari"));
  assert.equal(
    rows.some((row) => row.step === "rire-detail" && row.option === "autre"),
    false,
  );
  assert.ok(rows.some((row) => row.step === "rire-what" && row.option === "autre"));
  const keys = rows.map((row) => `${row.step}/${row.option}`);
  assert.equal(keys.length, new Set(keys).size);
  const disk = JSON.parse(readFileSync(new URL("../public/funnel/manifest.json", import.meta.url), "utf8")) as {
    options: { step: string; option: string; file: string }[];
  };
  assert.deepEqual(disk.options, rows);
  const missing = missingFunnelImages();
  assert.ok(missing.length < rows.length, "les illustrations finales couvrent une partie des options");
  assert.equal(
    missing.some((row) => row.step === "destinataire" && row.option === "mari"),
    false,
  );
  assert.equal(missing.some((row) => row.step === "lieu-detail"), false);
  assert.equal(missing.some((row) => row.step === "histoire-detail"), false);
  assert.equal(missing.some((row) => row.option === "autre"), false);
  assert.ok(missing.some((row) => row.step === "apparence-1"));
});

test("les tuiles funnel pointent vers un webp existant, shared en repli", () => {
  assert.equal(resolveFunnelImageSrc("destinataire", "mari", { label: "Mon mari" }), "/funnel/destinataire/mari.webp");
  assert.equal(
    resolveFunnelImageSrc("duree", "moins-dun-an", { label: "Moins d'un an", tone: "couple" }),
    "/funnel/duree/couple-moins-d-un-an.webp",
  );
  assert.equal(
    resolveFunnelImageSrc("essentiel", "surprise", { label: "Surprise", tone: "couple" }),
    "/funnel/shared/surprise.webp",
  );
  assert.equal(
    funnelImageIfPresent("essentiel", "surprise", { label: "Surprise", tone: "couple" }),
    null,
  );
  assert.equal(
    funnelImageIfPresent("essentiel", "autre", { label: "Autre" }),
    "/funnel/shared/autre.webp",
  );
  assert.notEqual(
    funnelImageIfPresent("essentiel", "surprise", { label: "Surprise" }),
    funnelImageIfPresent("essentiel", "autre", { label: "Autre" }),
  );
  assert.equal(funnelImageIfPresent("apparence-1", "bruns", { label: "Bruns" }), null);
  assert.equal(funnelImageIfPresent("autres", "personne-dautre", { label: "Personne d'autre" }), null);
  assert.equal(isPlainChipStep("apparence-1"), true);
  assert.equal(isPlainChipStep("apparence-2"), true);
  assert.equal(isPlainChipStep("essentiel"), false);
  assert.equal(
    resolveFunnelImageSrc("sentiment", "aime", { label: "Aimé(e)", tone: "couple" }),
    "/funnel/sentiment/couple-aime-e.webp",
  );
  assert.equal(
    resolveFunnelImageSrc("lieu-detail", "meme-equipe", { label: "Dans la même équipe" }),
    "/funnel/lieu-detail/meme-equipe.webp",
  );
  assert.equal(
    resolveFunnelImageSrc("lieu-detail", "autre", { label: "Autre" }),
    "/funnel/shared/autre.webp",
  );
  assert.deepEqual(contextKeys({ context: "enfants", tone: "enfant" }), ["enfant"]);
  assert.deepEqual(contextKeys({ context: "maman", tone: "parent" }), ["parent"]);
  assert.deepEqual(contextKeys({ context: "grands-parents", tone: "grands-parents" }), ["grands-parents"]);
  assert.deepEqual(contextKeys({ context: "mari", tone: "couple" }), []);
  assert.equal(
    funnelImageIfPresent("histoire-detail", "son-rire", {
      label: "Son rire",
      tone: "ami",
      context: "meilleure-amie",
    }),
    null,
  );
  assert.equal(
    funnelImageIfPresent("histoire-detail", "son-regard", { label: "Son regard", tone: "autre", context: "autre" }),
    null,
  );
  assert.equal(
    funnelImageIfPresent("histoire-detail", "imprevu", { label: "Un imprévu", tone: "ami" }),
    null,
  );
  assert.equal(
    funnelImageIfPresent("present-detail", "soirees-jeux", { label: "Soirées jeux", tone: "autre" }),
    null,
  );
  assert.equal(isTextOnlyChip("surprise", "Surprise"), true);
  assert.equal(isTextOnlyChip("personne-dautre", "Personne d'autre"), true);
  assert.equal(isTextOnlyChip("je-ne-sais-plus", "Je ne sais plus"), true);
  assert.equal(isCoupleDrawnFile("lieu/couple-au-travail.webp"), true);
  assert.equal(isCoupleDrawnFile("lieu/ami-a-l-ecole.webp"), false);
  assert.equal(
    funnelImageIfPresent("lieu", "au-travail", { label: "Au travail", tone: "autre", context: "autre" }),
    null,
  );
  assert.equal(
    funnelImageIfPresent("lieu", "autre", { label: "Autre", tone: "autre", context: "autre" }),
    null,
  );
  assert.equal(
    funnelImageIfPresent("lieu", "autre", { label: "Autre", tone: "couple", context: "mari" }),
    "/funnel/shared/autre.webp",
  );
  assert.equal(
    funnelImageIfPresent("essentiel", "un-lieu", { label: "Un lieu", tone: "autre", context: "autre" }),
    null,
  );
  assert.equal(
    funnelImageIfPresent("lieu", "a-l-ecole", { label: "À l'école", tone: "ami", context: "meilleure-amie" }),
    "/funnel/lieu/ami-a-l-ecole.webp",
  );
  assert.ok(
    funnelImageIfPresent("lieu", "au-travail", { label: "Au travail", tone: "couple", context: "mari" })?.includes(
      "couple-",
    ),
  );
  assert.ok(
    funnelImageIfPresent("histoire-detail", "son-rire", { label: "Son rire", tone: "couple", context: "mari" }),
  );
  assert.doesNotMatch(
    resolveFunnelImageSrc("univers", "etoiles", { label: "Étoiles", tone: "couple", context: "mari" }),
    /etoiles--/,
  );
  assert.equal(
    funnelImageIfPresent("univers", "etoiles", { label: "Étoiles", tone: "couple", context: "mari" }),
    null,
  );
  assert.equal(
    funnelImageIfPresent("univers", "etoiles", { label: "Étoiles", tone: "enfant", context: "enfants" }),
    "/funnel/univers/enfant-etoiles.webp",
  );
  assert.equal(
    resolveFunnelImageSrc("histoire-detail", "son-rire", {
      label: "Son rire",
      tone: "enfant",
      context: "enfants",
    }),
    "/funnel/histoire-detail/son-rire--enfant.webp",
  );
  assert.equal(
    resolveFunnelImageSrc("histoire-detail", "son-regard", {
      label: "Son regard",
      tone: "parent",
      context: "maman",
    }),
    "/funnel/histoire-detail/son-regard--parent.webp",
  );
  assert.equal(
    resolveFunnelImageSrc("histoire-detail", "imprevu", {
      label: "Un imprévu",
      tone: "grands-parents",
      context: "grands-parents",
    }),
    "/funnel/histoire-detail/imprevu--grands-parents.webp",
  );
  assert.equal(
    resolveFunnelImageSrc("present-detail", "soirees-jeux", {
      label: "Soirées jeux",
      tone: "enfant",
      context: "petit-enfant",
    }),
    "/funnel/present-detail/soirees-jeux--enfant.webp",
  );
  assert.equal(
    resolveFunnelImageSrc("histoire-detail", "son-rire", {
      label: "Son rire",
      tone: "couple",
      context: "mari",
    }),
    "/funnel/histoire-detail/son-rire.webp",
  );
  assert.equal(neededContextVariants().length, 0);
});

test("rire-what ne répète pas Un cadeau raté ; Fier(e) comme Aimé(e)", () => {
  const rireWhat = chipsFor("rire-what", "mari");
  const rire = chipsFor("rire", "mari");
  assert.ok(rire.includes("Un cadeau raté"));
  assert.equal(rireWhat.includes("Un cadeau raté"), false);
  assert.ok(chipsFor("sentiment", "mari").includes("Fier(e)"));
  assert.equal(chipsFor("sentiment", "mari").includes("Fier / fière"), false);
});

test("une photo à un visage pour un couple : photoNeedsMoreFaces", () => {
  const draft = {
    ...EMPTY_DRAFT,
    recipient: "mari" as const,
    recipientFirstName: "Léa",
    buyerFirstName: "Paul",
    photoFaces: [{ id: "f1", src: "x" }],
  };
  assert.equal(photoNeedsMoreFaces(draft), true);
  assert.match(validateStep("photo-qui", draft) ?? "", /assez de visages|Changez de photo/);
});

test("apparence et animaux : taches de rousseur, chiens et chats séparés", () => {
  assert.equal(EXTRA_TRAIT_CHIPS.includes("Freckles"), false);
  assert.ok(EXTRA_TRAIT_CHIPS.includes("Taches de rousseur"));
  assert.ok(petBreedsFor("Chien").includes("Labrador"));
  assert.equal(petBreedsFor("Chien").includes("Siamois"), false);
  assert.ok(petBreedsFor("Chat").includes("Siamois"));
  assert.equal(petBreedsFor("Chat").includes("Labrador"), false);
});
