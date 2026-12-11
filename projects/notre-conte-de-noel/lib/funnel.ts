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
  photoPath: string;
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
  emailConfirm: string;
  previewOptIn: boolean;
  letterText: string;
  short: boolean;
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
  photoPath: "",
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
  emailConfirm: "",
  previewOptIn: false,
  letterText: "",
  short: false,
};

export function isChildRecipient(recipient: RecipientId | null): boolean {
  return recipient === "enfants";
}

export function isCoupleLike(recipient: RecipientId | null): boolean {
  return recipient === "partenaire" || recipient === "couple-amis";
}

export function isFamilyElder(recipient: RecipientId | null): boolean {
  return recipient === "grands-parents";
}

export function isParentRecipient(recipient: RecipientId | null): boolean {
  return recipient === "maman" || recipient === "papa" || recipient === "parents";
}

export type FunnelTone = "couple" | "enfant" | "grands-parents" | "parent" | "ami" | "autre";

export function funnelTone(recipient: RecipientId | null): FunnelTone {
  if (isChildRecipient(recipient)) return "enfant";
  if (isFamilyElder(recipient)) return "grands-parents";
  if (isParentRecipient(recipient)) return "parent";
  if (isCoupleLike(recipient)) return "couple";
  if (recipient === "ami") return "ami";
  return "autre";
}

const SHORT_SKIP = new Set<FunnelStep>([
  "duree",
  "lieu",
  "lieu-detail",
  "histoire-detail",
  "rire",
  "rire-detail",
  "present",
  "present-detail",
  "apparence-1",
  "apparence-2",
  "autres",
  "chanson",
  "figures",
  "livre",
]);

function shouldSkip(step: FunnelStep, draft: Draft): boolean {
  if (step === "figures") return true;
  if (draft.short && SHORT_SKIP.has(step)) return true;
  if ((step === "apparence-1" || step === "apparence-2") && (draft.skipAppearance || draft.hasPhoto)) {
    return true;
  }
  if (step === "lieu-detail" && !draft.place) return true;
  if (step === "histoire-detail" && !draft.originStory) return true;
  return false;
}

export const SHORT_STEPS: FunnelStep[] = [
  "destinataire",
  "email",
  "occasion",
  "histoire",
  "photo",
  "prenom-destinataire",
  "prenom-acheteur",
  "essentiel",
];

export const SHORT_FUNNEL_MIN = 8;
export const SHORT_FUNNEL_MAX = 10;

export function visibleSteps(draft: Draft): FunnelStep[] {
  if (draft.short) return SHORT_STEPS.filter((step) => !shouldSkip(step, draft));
  return FUNNEL_STEPS.filter((step) => !shouldSkip(step, draft));
}

function stepPool(draft: Draft): FunnelStep[] {
  return draft.short ? SHORT_STEPS : [...FUNNEL_STEPS];
}

export function nextStep(current: FunnelStep, draft: Draft): FunnelStep | "apercu" {
  const pool = visibleSteps(draft);
  const all = stepPool(draft);
  const at = all.indexOf(current);
  const after = all.slice(Math.max(0, at + 1)).find((s) => pool.includes(s));
  return after ?? "apercu";
}

export function prevStep(current: FunnelStep, draft: Draft): FunnelStep | null {
  const pool = visibleSteps(draft);
  const all = stepPool(draft);
  const at = all.indexOf(current);
  const before = all
    .slice(0, Math.max(0, at))
    .reverse()
    .find((s) => pool.includes(s));
  return before ?? null;
}

export function stepIndex(current: FunnelStep, draft: Draft): { current: number; total: number } {
  const pool = draft.short
    ? SHORT_STEPS
    : FUNNEL_STEPS.filter((s) => s !== "figures");
  const total = pool.length;
  const idx = pool.indexOf(current);
  return { current: Math.max(1, idx + 1), total };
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
      return need(
        draft.durationLabel,
        funnelTone(draft.recipient) === "enfant" ? "Indiquez l'âge de l'enfant." : "Choisissez une durée, même vague.",
      );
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
      if (draft.emailConfirm.trim().toLowerCase() !== draft.email.trim().toLowerCase()) {
        return "Confirmez le même e-mail, pour éviter une faute de frappe.";
      }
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

const DEFAULT_CHIPS: Partial<Record<FunnelStep, string[]>> = {
  duree: ["Moins d'un an", "1 à 5 ans", "5 à 15 ans", "15 à 30 ans", "Plus de 30 ans"],
  lieu: ["Au travail", "En soirée", "En ligne", "En voyage", "Dans le quartier", "À l'école"],
  histoire: ["Un regard", "Une aide inattendue", "Un malentendu", "Une fête"],
  rire: ["Quelqu'un de trop nerveux", "Un cadeau raté", "Un voyage de travers", "Une recette"],
  present: ["On se soutient", "On se taquine", "On construit", "On se retrouve"],
  sentiment: ["Aimé(e)", "Fier / fière", "Ému(e)", "En sécurité"],
  essentiel: ["Un lieu", "Un objet", "Un animal", "Une phrase", "Surprise"],
};

const TONE_CHIPS: Record<FunnelTone, Partial<Record<FunnelStep, string[]>>> = {
  couple: {},
  ami: {
    lieu: ["En soirée", "À l'école", "En voyage", "Dans le quartier", "En ligne"],
    histoire: ["Une blague", "Un voyage", "Une aide inattendue", "Une fête"],
  },
  parent: {
    duree: ["Toujours", "Depuis l'enfance", "Quelques années", "Cette année"],
    lieu: ["À la maison", "Dans la cuisine", "En voyage", "À l'école"],
    histoire: ["Un manteau trop grand", "La radio du 24", "Une lettre jamais envoyée", "Un surnom"],
    present: ["On s'appelle", "On se soutient", "On se taquine", "On se retrouve"],
  },
  enfant: {
    duree: ["1 à 3 ans", "4 à 6 ans", "7 à 10 ans", "11 ans et plus"],
    lieu: ["À la maison", "À l'école", "Chez les grands-parents", "Dans le jardin"],
    histoire: ["Le 24 décembre", "Le doudou", "Les chaussons trop grands", "La fenêtre aux lumières"],
    rire: ["Un gâteau volé", "Un mot inventé", "Un déguisement", "Une recette"],
    present: ["Les pyjamas", "Le doudou", "On se retrouve", "On se taquine"],
    sentiment: ["Aimé", "Fier", "En sécurité", "Émerveillé"],
    essentiel: ["Le doudou", "Une phrase", "Un animal", "Un objet", "Surprise"],
  },
  "grands-parents": {
    duree: ["Le premier Noël", "Quelques Noëls", "Beaucoup de Noëls", "Toujours"],
    lieu: ["À la maison", "Au jardin", "Au marché", "Le fauteuil près de la fenêtre"],
    histoire: ["Le jardin", "La tarte trop cuite", "La boîte à photos", "Le chien des Noëls"],
    rire: ["Une recette", "Une histoire racontée trop souvent", "Un chien trop présent", "Un cadeau raté"],
    present: ["On se retrouve", "On se taquine", "On se soutient", "On raconte"],
    essentiel: ["Un objet de la maison", "Une phrase", "Un animal", "Les petits-enfants", "Surprise"],
  },
  autre: {},
};

export function chipsFor(step: FunnelStep, recipient: RecipientId | null): string[] {
  const tone = funnelTone(recipient);
  return TONE_CHIPS[tone][step] ?? DEFAULT_CHIPS[step] ?? [];
}

/** @deprecated utiliser chipsFor — conservé pour les imports existants */
export const CHIPS = DEFAULT_CHIPS;

export function stepQuestion(step: FunnelStep, recipient: RecipientId | null): string {
  const tone = funnelTone(recipient);
  const byTone: Partial<Record<FunnelStep, Partial<Record<FunnelTone, string>>>> = {
    duree: {
      enfant: "Quel âge a l'enfant ?",
      "grands-parents": "Combien de Noëls autour de cette table ?",
      parent: "Depuis quand cette histoire-là ?",
      couple: "Depuis combien de temps ?",
    },
    lieu: {
      enfant: "Où se passe souvent Noël ?",
      "grands-parents": "Où les retrouve-t-on le 24 ?",
      parent: "Où se passe le geste que vous reconnaîtriez les yeux fermés ?",
      couple: "Où vous êtes-vous croisés la première fois ?",
    },
    histoire: {
      enfant: "Comment l'enfant appelle-t-il le 24 décembre ?",
      "grands-parents": "Quel objet de la maison doit apparaître ?",
      parent: "Quel geste d'elle ou de lui reconnaîtriez-vous les yeux fermés ?",
      couple: "Comment ça commence ?",
    },
  };
  return (
    byTone[step]?.[tone] ||
    byTone[step]?.couple ||
    {
      destinataire: "À qui offrez-vous ce conte ?",
      occasion: "Pour quelle occasion ?",
      duree: "Depuis combien de temps ?",
      lieu: "Où l'histoire a-t-elle commencé ?",
      "lieu-detail": "Comment, exactement ?",
      histoire: "Comment ça commence ?",
      "histoire-detail": "Qu'est-ce qui vous a frappé ?",
      rire: "De quoi riez-vous encore ?",
      "rire-detail": "Qui était dans la scène ?",
      present: "Qu'est-ce qui vous définit aujourd'hui ?",
      "present-detail": "Un geste, une habitude",
      sentiment: "Que doit-on ressentir à la fin ?",
      photo: "Une photo, si vous voulez",
      "prenom-destinataire": "Le prénom à l'écran",
      "apparence-1": "Traits de la personne à l'écran",
      "prenom-acheteur": "Votre prénom",
      "apparence-2": "Vos traits, si vous êtes dans le film",
      autres: "Qui d'autre doit apparaître ?",
      ambiance: "Quelle ambiance ?",
      essentiel: "Un détail à ne pas oublier",
      chanson: "Une chanson ?",
      figures: "Les figures",
      livre: "Un livre ?",
      email: "Votre e-mail",
    }[step] ||
    ""
  );
}
