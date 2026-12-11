export const RECIPIENTS = [
  "partenaire",
  "enfants",
  "ami",
  "maman",
  "papa",
  "parents",
  "grands-parents",
  "couple-amis",
  "autre",
] as const;

export type RecipientId = (typeof RECIPIENTS)[number];

export const RECIPIENT_LABELS: Record<RecipientId, string> = {
  partenaire: "Mon / ma partenaire",
  enfants: "Un enfant",
  ami: "Un(e) ami(e)",
  maman: "Maman",
  papa: "Papa",
  parents: "Mes parents",
  "grands-parents": "Les grands-parents",
  "couple-amis": "Un couple d'amis",
  autre: "Quelqu'un d'autre",
};

export const OCCASIONS = [
  "Noel",
  "Amour",
  "Anniversaire",
  "Couple",
  "Mariage",
  "Comme-ca",
] as const;

export const OCCASION_LABELS: Record<(typeof OCCASIONS)[number], string> = {
  Noel: "Noël",
  Amour: "Pour le dire",
  Anniversaire: "Un anniversaire",
  Couple: "Nos années à deux",
  Mariage: "Un mariage",
  "Comme-ca": "Juste comme ça",
};

export const MOODS = ["romantique", "drole", "aventure"] as const;
export type MoodId = (typeof MOODS)[number];

export const MOOD_LABELS: Record<MoodId, string> = {
  romantique: "Tendre",
  drole: "Drôle",
  aventure: "Aventure",
};

/** Ordre calqué sur le concurrent (funnel.md), slugs à nous. */
export const FUNNEL_STEPS = [
  "destinataire",
  "occasion",
  "duree",
  "lieu",
  "lieu-detail",
  "histoire",
  "histoire-detail",
  "rire",
  "rire-detail",
  "present",
  "present-detail",
  "sentiment",
  "photo",
  "prenom-destinataire",
  "apparence-1",
  "prenom-acheteur",
  "apparence-2",
  "autres",
  "ambiance",
  "essentiel",
  "chanson",
  "figures",
  "livre",
  "email",
] as const;

export type FunnelStep = (typeof FUNNEL_STEPS)[number];

export type Appearance = {
  hair: string;
  eyes: string;
  extra: string;
};

export type Draft = {
  recipient: RecipientId | null;
  occasion: string;
  durationLabel: string;
  place: string;
  placeDetail: string;
  originStory: string;
  originDetail: string;
  funnyMemory: string;
  funnyDetail: string;
  present: string;
  presentDetail: string;
  feeling: string;
  buyerFirstName: string;
  recipientFirstName: string;
  recipientSecondName: string;
  relationship: string;
  years: string;
  mustInclude: string;
  mood: MoodId | null;
  petKind: string;
  petName: string;
  extraCast: string;
  appearance: Appearance;
  appearanceBuyer: Appearance;
  skipAppearance: boolean;
  hasPhoto: boolean;
  photoConsent: boolean;
  childGuardianConsent: boolean;
  extras: {
    song: boolean;
    book: boolean;
    letter: boolean;
    extraPerson: boolean;
    express: boolean;
  };
  email: string;
  previewOptIn: boolean;
  letterText: string;
};

const EMPTY_APPEARANCE: Appearance = { hair: "", eyes: "", extra: "" };

export const EMPTY_DRAFT: Draft = {
  recipient: null,
  occasion: "",
  durationLabel: "",
  place: "",
  placeDetail: "",
  originStory: "",
  originDetail: "",
  funnyMemory: "",
  funnyDetail: "",
  present: "",
  presentDetail: "",
  feeling: "",
  buyerFirstName: "",
  recipientFirstName: "",
  recipientSecondName: "",
  relationship: "",
  years: "",
  mustInclude: "",
  mood: null,
  petKind: "",
  petName: "",
  extraCast: "",
  appearance: { ...EMPTY_APPEARANCE },
  appearanceBuyer: { ...EMPTY_APPEARANCE },
  skipAppearance: false,
  hasPhoto: false,
  photoConsent: false,
  childGuardianConsent: false,
  extras: {
    song: false,
    book: false,
    letter: false,
    extraPerson: false,
    express: false,
  },
  email: "",
  previewOptIn: false,
  letterText: "",
};

export function isChildRecipient(recipient: RecipientId | null): boolean {
  return recipient === "enfants";
}

export function isCoupleLike(recipient: RecipientId | null): boolean {
  return recipient === "partenaire" || recipient === "couple-amis";
}

function shouldSkip(step: FunnelStep, draft: Draft): boolean {
  if ((step === "apparence-1" || step === "apparence-2") && (draft.skipAppearance || draft.hasPhoto)) {
    return true;
  }
  if (step === "lieu-detail" && !draft.place) return true;
  if (step === "histoire-detail" && !draft.originStory) return true;
  return false;
}

export function visibleSteps(draft: Draft): FunnelStep[] {
  return FUNNEL_STEPS.filter((step) => !shouldSkip(step, draft));
}

export function nextStep(current: FunnelStep, draft: Draft): FunnelStep | "apercu" {
  const i = FUNNEL_STEPS.indexOf(current);
  let n = i + 1;
  while (n < FUNNEL_STEPS.length) {
    const step = FUNNEL_STEPS[n];
    if (!shouldSkip(step, draft)) return step;
    n += 1;
  }
  return "apercu";
}

export function prevStep(current: FunnelStep, draft: Draft): FunnelStep | null {
  const i = FUNNEL_STEPS.indexOf(current);
  let n = i - 1;
  while (n >= 0) {
    const step = FUNNEL_STEPS[n];
    if (!shouldSkip(step, draft)) return step;
    n -= 1;
  }
  return null;
}

export function stepIndex(current: FunnelStep, draft: Draft): { current: number; total: number } {
  const visible = visibleSteps(draft);
  return { current: Math.max(1, visible.indexOf(current) + 1), total: visible.length };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim().toLowerCase());
}

function need(value: string, message: string): string | null {
  return value.trim() ? null : message;
}

export function validateStep(step: FunnelStep, draft: Draft): string | null {
  switch (step) {
    case "destinataire":
      return draft.recipient ? null : "Choisissez à qui s'adresse le conte.";
    case "occasion":
      return need(draft.occasion, "Choisissez l'occasion.");
    case "duree":
      return need(draft.durationLabel, "Dites depuis combien de temps.");
    case "lieu":
      return need(draft.place, "Un lieu, même vague, suffit.");
    case "lieu-detail":
      return need(draft.placeDetail, "Précisez en quelques mots, ou tapez « je ne sais plus ».");
    case "histoire":
      return need(draft.originStory, "Racontez au moins une phrase.");
    case "histoire-detail":
      return need(draft.originDetail, "Un détail de plus, ou « surprise ».");
    case "rire":
      return need(draft.funnyMemory, "Un souvenir suffit, même tout petit.");
    case "rire-detail":
      return need(draft.funnyDetail, "Qui, quoi, ou « je ne sais plus ».");
    case "present":
      return need(draft.present, "Une phrase sur aujourd'hui.");
    case "present-detail":
      return need(draft.presentDetail, "Un geste, un objet, une habitude.");
    case "sentiment":
      return need(draft.feeling, "Choisissez ce qui doit rester à la fin.");
    case "photo":
      if (draft.hasPhoto && !draft.photoConsent) {
        return "Pour envoyer une photo, il faut cocher le consentement.";
      }
      if (isChildRecipient(draft.recipient) && !draft.childGuardianConsent) {
        return "Pour un film sur un enfant, le consentement du tuteur est obligatoire.";
      }
      return null;
    case "prenom-destinataire":
      return need(draft.recipientFirstName, "Indiquez le prénom à l'écran.");
    case "apparence-1":
      return draft.appearance.hair.trim() || draft.appearance.eyes.trim()
        ? null
        : "Un trait, ou revenez à la photo.";
    case "prenom-acheteur":
      return need(draft.buyerFirstName, "Indiquez votre prénom.");
    case "apparence-2":
      return draft.appearanceBuyer.hair.trim() || draft.appearanceBuyer.eyes.trim()
        ? null
        : "Un trait, ou passez.";
    case "autres":
      return null;
    case "ambiance":
      return draft.mood ? null : "Choisissez une ambiance.";
    case "essentiel":
      return need(draft.mustInclude, "Un détail à ne pas oublier, ou écrivez « surprise ».");
    case "chanson":
      return null;
    case "figures":
      return null;
    case "livre":
      return null;
    case "email":
      if (!isValidEmail(draft.email)) return "Indiquez un e-mail valide.";
      if (!draft.previewOptIn) {
        return "Cochez pour recevoir l'affiche à cette adresse (un message transactionnel).";
      }
      return null;
    default:
      return "Étape inconnue.";
  }
}

export function titleFromDraft(draft: Draft): string {
  const a = draft.recipientFirstName.trim();
  const b = draft.recipientSecondName.trim();
  if (a && b) return `${a} & ${b}`;
  if (a && draft.buyerFirstName.trim() && isCoupleLike(draft.recipient)) {
    return `${draft.buyerFirstName.trim()} & ${a}`;
  }
  if (a) return a;
  return "Votre conte";
}

export const DRAFT_STORAGE_KEY = "ncdn-draft";
export const UTM_STORAGE_KEY = "ncdn-utm";
export const CONSENT_STORAGE_KEY = "ncdn-consent";

export const CHIPS: Partial<Record<FunnelStep, string[]>> = {
  duree: ["Moins d'un an", "1 à 5 ans", "5 à 15 ans", "15 à 30 ans", "Plus de 30 ans"],
  lieu: ["Au travail", "En soirée", "En ligne", "En voyage", "Dans le quartier", "À l'école"],
  histoire: ["Un regard", "Une aide inattendue", "Un malentendu", "Une fête"],
  rire: ["Quelqu'un de trop nerveux", "Un cadeau raté", "Un voyage de travers", "Une recette"],
  present: ["On se soutient", "On se taquine", "On construit", "On se retrouve"],
  sentiment: ["Aimé(e)", "Fier / fière", "Ému(e)", "En sécurité"],
  essentiel: ["Un lieu", "Un objet", "Un animal", "Une phrase", "Surprise"],
};
