import { COUPLE_LAUNCH_RECIPIENTS, showAllRecipients, showUpsells } from "./flags.ts";
import { nbspFr } from "./nbsp.ts";

export const RECIPIENT_CHOICES = [
  "mari",
  "femme",
  "enfants",
  "petit-enfant",
  "meilleure-amie",
  "meilleur-ami",
  "parents",
  "couple-amis",
  "grands-parents",
  "maman",
  "papa",
  "autre",
] as const;

/** Alias d'URL conservés (landing couple / ami). */
export const RECIPIENT_ALIASES = ["partenaire", "ami"] as const;

export const RECIPIENTS = [...RECIPIENT_CHOICES, ...RECIPIENT_ALIASES] as const;

export type RecipientId = (typeof RECIPIENTS)[number];

export function visibleRecipients(): RecipientId[] {
  if (showAllRecipients()) return [...RECIPIENT_CHOICES];
  return [...COUPLE_LAUNCH_RECIPIENTS];
}

export const RECIPIENT_LABELS: Record<RecipientId, string> = {
  mari: "Mon mari",
  femme: "Ma femme",
  enfants: "Un enfant",
  "petit-enfant": "Un petit-enfant",
  "meilleure-amie": "Ma meilleure amie",
  "meilleur-ami": "Mon meilleur ami",
  parents: "Mes parents",
  "couple-amis": "Un couple d'amis",
  "grands-parents": "Les grands-parents",
  maman: "Maman",
  papa: "Papa",
  autre: "Quelqu'un d'autre",
  partenaire: "Mon / ma partenaire",
  ami: "Un(e) ami(e)",
};

export const OCCASIONS = [
  "Noel",
  "Amour",
  "Anniversaire",
  "Couple",
  "Mariage",
  "Comme-ca",
] as const;

export type OccasionId = (typeof OCCASIONS)[number];

export const OCCASION_LABELS: Record<OccasionId, string> = {
  Noel: "Noël",
  Amour: "Pour le dire",
  Anniversaire: "Un anniversaire",
  Couple: "Nos années à deux",
  Mariage: "Un mariage",
  "Comme-ca": "Juste comme ça",
};

const COUPLE_ONLY_OCCASIONS: OccasionId[] = ["Amour", "Couple", "Mariage"];

export const MOODS = ["romantique", "drole", "aventure", "douce"] as const;
export type MoodId = (typeof MOODS)[number];

export const MOOD_LABELS: Record<MoodId, string> = {
  romantique: "Tendre",
  drole: "Drôle",
  aventure: "Aventure",
  douce: "Douce pour s'endormir",
};

export const HAIR_CHIPS = [
  "Blonds",
  "Bruns",
  "Châtains",
  "Roux",
  "Gris",
  "Blancs",
  "Noirs",
  "Bouclés",
  "Raides",
  "Courts",
  "Longs",
  "Rasés",
];

export const EYES_CHIPS = ["Marron", "Verts", "Bleus", "Noisette", "Gris"];

export const EXTRA_TRAIT_CHIPS = [
  "Lunettes",
  "Barbe",
  "Moustache",
  "Taches de rousseur",
  "Grande silhouette",
  "Petite silhouette",
];

export const PET_KIND_CHIPS = ["Personne d'autre", "Chien", "Chat", "Lapin", "Cheval", "Oiseau", "Autre"];

export const DOG_BREED_CHIPS = ["Labrador", "Golden", "Berger", "Caniche", "Bouledogue", "Je ne sais plus"];
export const CAT_BREED_CHIPS = ["Européen", "Siamois", "Roux", "Persan", "Je ne sais plus"];
export const PET_BREED_CHIPS = [...DOG_BREED_CHIPS.filter((b) => b !== "Je ne sais plus"), ...CAT_BREED_CHIPS];

export const RIRE_WHO_CHIPS = [
  "Nous deux",
  "Les enfants",
  "Les grands-parents",
  "Toute la famille",
  "Des amis",
  "Notre animal",
  "Les invités du réveillon",
];

/** Couple : pas d'enfants / grands-parents / toute la famille. */
export const RIRE_WHO_COUPLE_CHIPS = [
  "Nous deux",
  "Des amis",
  "Notre animal",
  "Les invités du réveillon",
];

export const RIRE_WHAT_CHIPS = [
  "Un plat brûlé",
  "Un verre renversé",
  "En retard ou au mauvais endroit",
  "Je ne sais plus",
];

export const LIEU_DETAIL_WORK = [
  "Dans la même équipe",
  "Dès le premier jour",
  "Dans des services différents",
  "À une soirée d'entreprise",
];

export const HISTOIRE_DETAIL_CHIPS = [
  "On se croisait sans arrêt",
  "Un coup de pouce du destin",
  "Nos chemins se sont recroisés",
  "Un message égaré",
  "Son rire",
  "Son regard",
  "Un imprévu",
];

export const PRESENT_DETAIL_CHIPS = [
  "Soirées jeux",
  "Nos vieilles histoires",
  "Nos blagues à nous",
  "Les enfants ou les animaux",
  "Le café du matin",
  "La promenade du dimanche",
  "Cuisiner ensemble",
];

export function splitChips(value: string): string[] {
  return value
    .split(" · ")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function toggleChip(value: string, label: string): string {
  const items = splitChips(value);
  const next = items.includes(label) ? items.filter((item) => item !== label) : [...items, label];
  return next.join(" · ");
}

export function petBreedsFor(kind: string): string[] {
  if (kind === "Chien") return DOG_BREED_CHIPS;
  if (kind === "Chat") return CAT_BREED_CHIPS;
  return PET_BREED_CHIPS;
}

export function noOtherCast(kind: string): boolean {
  return kind === "Personne d'autre";
}

export const PET_COAT_CHIPS = ["Noir", "Blanc", "Brun", "Roux", "Gris", "Tacheté", "Tricolore", "Long poil", "Poil ras"];

/** Ordre calqué sur le concurrent (funnel.md), slugs à nous. */
export const FUNNEL_STEPS = [
  "destinataire",
  "occasion",
  "duree",
  "univers",
  "doudou",
  "lieu",
  "lieu-detail",
  "histoire",
  "histoire-detail",
  "rire",
  "rire-detail",
  "rire-what",
  "present",
  "present-detail",
  "sentiment",
  "prenom-destinataire",
  "prenom-acheteur",
  "photo",
  "photo-qui",
  "apparence-1",
  "apparence-2",
  "autres",
  "ambiance",
  "essentiel",
  "chanson",
  "figures",
  "livre",
  "portraits",
  "email",
] as const;

export type FunnelStep = (typeof FUNNEL_STEPS)[number];

export type Appearance = {
  hair: string;
  eyes: string;
  extra: string;
};

export type PortraitRole = "recipient" | "buyer" | "pet";

export type PhotoFace = {
  id: string;
  src: string;
  warning?: string;
};

export type Draft = {
  recipient: RecipientId | null;
  occasion: string;
  durationLabel: string;
  universe: string;
  companion: string;
  place: string;
  placeDetail: string;
  originStory: string;
  originDetail: string;
  funnyMemory: string;
  funnyWho: string;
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
  petBreed: string;
  petCoat: string;
  extraCast: string;
  extraKids: number;
  appearance: Appearance;
  appearanceBuyer: Appearance;
  skipAppearance: boolean;
  hasPhoto: boolean;
  photoPath: string;
  photos: Partial<Record<PortraitRole, string>>;
  photoFaces: PhotoFace[];
  photoAssign: Partial<Record<PortraitRole, string>>;
  photoConsent: boolean;
  childGuardianConsent: boolean;
  extras: {
    song: boolean;
    book: boolean;
    letter: boolean;
    extraPerson: boolean;
    express: boolean;
  };
  portraits: Partial<Record<PortraitRole, string>>;
  email: string;
  emailConfirm: string;
  previewOptIn: boolean;
  reminderOptIn: boolean;
  letterText: string;
  short: boolean;
  voucherCode: string;
};

const EMPTY_APPEARANCE: Appearance = { hair: "", eyes: "", extra: "" };

export const EMPTY_DRAFT: Draft = {
  recipient: null,
  occasion: "",
  durationLabel: "",
  universe: "",
  companion: "",
  place: "",
  placeDetail: "",
  originStory: "",
  originDetail: "",
  funnyMemory: "",
  funnyWho: "",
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
  petBreed: "",
  petCoat: "",
  extraCast: "",
  extraKids: 0,
  appearance: { ...EMPTY_APPEARANCE },
  appearanceBuyer: { ...EMPTY_APPEARANCE },
  skipAppearance: false,
  hasPhoto: false,
  photoPath: "",
  photos: {},
  photoFaces: [],
  photoAssign: {},
  photoConsent: false,
  childGuardianConsent: false,
  extras: {
    song: false,
    book: false,
    letter: false,
    extraPerson: false,
    express: false,
  },
  portraits: {},
  email: "",
  emailConfirm: "",
  previewOptIn: false,
  reminderOptIn: false,
  letterText: "",
  short: false,
  voucherCode: "",
};

export function isChildRecipient(recipient: RecipientId | null): boolean {
  return recipient === "enfants" || recipient === "petit-enfant";
}

export function isCoupleLike(recipient: RecipientId | null): boolean {
  return (
    recipient === "partenaire" ||
    recipient === "couple-amis" ||
    recipient === "mari" ||
    recipient === "femme"
  );
}

export function isFamilyElder(recipient: RecipientId | null): boolean {
  return recipient === "grands-parents";
}

export function isParentRecipient(recipient: RecipientId | null): boolean {
  return recipient === "maman" || recipient === "papa" || recipient === "parents";
}

export function isFriendRecipient(recipient: RecipientId | null): boolean {
  return recipient === "ami" || recipient === "meilleure-amie" || recipient === "meilleur-ami";
}

export function needsSecondName(recipient: RecipientId | null): boolean {
  return (
    recipient === "partenaire" ||
    recipient === "grands-parents" ||
    recipient === "parents" ||
    recipient === "couple-amis" ||
    recipient === "mari" ||
    recipient === "femme"
  );
}

export type FunnelTone = "couple" | "enfant" | "grands-parents" | "parent" | "ami" | "autre";

export function funnelTone(recipient: RecipientId | null): FunnelTone {
  if (isChildRecipient(recipient)) return "enfant";
  if (isFamilyElder(recipient)) return "grands-parents";
  if (isParentRecipient(recipient)) return "parent";
  if (isCoupleLike(recipient)) return "couple";
  if (isFriendRecipient(recipient)) return "ami";
  return "autre";
}

export function occasionsFor(recipient: RecipientId | null): OccasionId[] {
  if (isCoupleLike(recipient) || recipient === "autre") return [...OCCASIONS];
  return OCCASIONS.filter((id) => !COUPLE_ONLY_OCCASIONS.includes(id));
}

const SHORT_SKIP = new Set<FunnelStep>([
  "duree",
  "univers",
  "doudou",
  "lieu",
  "lieu-detail",
  "histoire-detail",
  "rire",
  "rire-detail",
  "rire-what",
  "present",
  "present-detail",
  "apparence-1",
  "apparence-2",
  "autres",
  "chanson",
  "figures",
  "livre",
  "portraits",
]);

/** Visages détectés ou photo enregistrée : le chemin photo-qui, pas les deux apparences. */
export function hasFacePhotos(draft: Draft): boolean {
  return Boolean(
    (draft.photoFaces && draft.photoFaces.length > 0) ||
      draft.photoPath ||
      Object.values(draft.photos || {}).some(Boolean),
  );
}

function shouldSkip(step: FunnelStep, draft: Draft): boolean {
  if (step === "figures") return true;
  if (!showUpsells() && (step === "chanson" || step === "livre")) return true;
  if (draft.short && SHORT_SKIP.has(step)) return true;
  if ((step === "univers" || step === "doudou") && !isChildRecipient(draft.recipient)) return true;
  if ((step === "prenom-acheteur" || step === "apparence-2") && isChildRecipient(draft.recipient)) {
    return true;
  }
  if (step === "prenom-acheteur" && isCoupleLike(draft.recipient)) return true;
  if (
    (step === "apparence-1" || step === "apparence-2") &&
    (draft.skipAppearance || draft.hasPhoto || hasFacePhotos(draft))
  ) {
    return true;
  }
  if (step === "lieu-detail" && !draft.place) return true;
  if (step === "histoire-detail" && !draft.originStory) return true;
  if (step === "photo-qui" && !hasFacePhotos(draft)) return true;
  return false;
}

export const SHORT_STEPS: FunnelStep[] = [
  "destinataire",
  "email",
  "occasion",
  "histoire",
  "prenom-destinataire",
  "prenom-acheteur",
  "photo",
  "photo-qui",
  "essentiel",
];

export const SHORT_FUNNEL_MIN = 6;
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

/**
 * Total figé dès le destinataire (skips court / univers / acheteur).
 * Tant que photo-qui n'est pas résolu, on compte le chemin apparence (plus long).
 * Une fois les visages attribués, on lâche 1 (photo-qui à la place des deux apparences)
 * et le dernier pas est N sur N. Sans photo, le total ne bouge pas.
 */
function photoQuiResolved(draft: Draft): boolean {
  return (draft.hasPhoto || hasFacePhotos(draft)) && photoQuiState(draft) === "ok";
}

function progressSkip(step: FunnelStep, draft: Draft): boolean {
  if (step === "figures") return true;
  if (!showUpsells() && (step === "chanson" || step === "livre")) return true;
  if (draft.short && SHORT_SKIP.has(step)) return true;
  if ((step === "univers" || step === "doudou") && !isChildRecipient(draft.recipient)) return true;
  if ((step === "prenom-acheteur" || step === "apparence-2") && isChildRecipient(draft.recipient)) {
    return true;
  }
  if (step === "prenom-acheteur" && isCoupleLike(draft.recipient)) return true;
  if (photoQuiResolved(draft)) {
    return step === "apparence-1" || step === "apparence-2";
  }
  return step === "photo-qui";
}

export function progressPool(draft: Draft): FunnelStep[] {
  return stepPool(draft).filter((step) => !progressSkip(step, draft));
}

/** Compteur : parcours couple dès l'écran destinataire (flag off), + présence photo. */
function progressDraft(draft: Draft): Draft {
  if (draft.recipient) return draft;
  if (!showAllRecipients()) return { ...draft, recipient: "mari" };
  return draft;
}

export function stepIndex(current: FunnelStep, draft: Draft): { current: number; total: number } {
  const counted = progressDraft(draft);
  const shown = visibleSteps(counted);
  const total = Math.max(1, progressPool(counted).length, shown.length);
  const idx = shown.indexOf(current);
  if (idx >= 0) return { current: idx + 1, total };
  const all = stepPool(counted);
  const at = all.indexOf(current);
  const before = all.slice(0, Math.max(0, at)).filter((s) => shown.includes(s)).length;
  return { current: Math.min(total, before + 1), total };
}

export const FIRST_NAME_MAX = 24;

export function foldName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/['’]/g, "")
    .trim()
    .toLowerCase();
}

export function sameFirstName(a: string, b: string): boolean {
  const left = foldName(a);
  const right = foldName(b);
  return Boolean(left && right && left === right);
}

export function photoNeedsMoreFaces(draft: Draft): boolean {
  const named = {
    ...draft,
    recipientFirstName: draft.recipientFirstName.trim() || "Le héros",
  };
  const people = funnelCharacters(named).filter((person) => person.role !== "pet");
  const n = draft.photoFaces?.length ?? 0;
  return n > 0 && n < people.length;
}

export function unassignedCharacters(draft: Draft): { role: PortraitRole; name: string }[] {
  const named = {
    ...draft,
    recipientFirstName: draft.recipientFirstName.trim() || "Le héros",
  };
  return funnelCharacters(named).filter((person) => !draft.photoAssign?.[person.role]);
}

export function photoQuiState(draft: Draft): "ok" | "empty" | "partial" {
  const named = {
    ...draft,
    recipientFirstName: draft.recipientFirstName.trim() || "Le héros",
  };
  const people = funnelCharacters(named);
  if (!people.length) return "ok";
  const missing = people.filter((person) => !draft.photoAssign?.[person.role]);
  if (missing.length === 0) return "ok";
  if (missing.length === people.length) return "empty";
  return "partial";
}

export function photoConsentError(draft: Draft): string | null {
  const photo = !draft.photoConsent;
  const guardian = isChildRecipient(draft.recipient) && !draft.childGuardianConsent;
  if (photo && guardian) {
    return "Cochez le consentement photo (droit à l'image) et le consentement du tuteur.";
  }
  if (guardian) return "Cochez le consentement du tuteur avant d'envoyer une photo.";
  if (photo) return "Cochez le consentement photo (droit à l'image) avant d'envoyer une photo.";
  return null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim().toLowerCase());
}

function need(value: string, message: string): string | null {
  return value.trim() ? null : message;
}

function appearanceFilled(value: Appearance): boolean {
  return Boolean(value.hair.trim() || value.eyes.trim());
}

export function validateStep(step: FunnelStep, draft: Draft): string | null {
  switch (step) {
    case "destinataire":
      return draft.recipient ? null : "Choisissez à qui s'adresse le film.";
    case "occasion":
      return need(draft.occasion, "Choisissez l'occasion.");
    case "duree":
      return need(
        draft.durationLabel,
        funnelTone(draft.recipient) === "enfant" ? "Indiquez l'âge de l'enfant." : "Choisissez une durée, même vague.",
      );
    case "univers":
      return need(draft.universe, "Choisissez un univers, ou « surprise ».");
    case "doudou":
      return need(draft.companion, "Un doudou, un compagnon, ou « aucun ».");
    case "lieu":
      return need(draft.place, "Un lieu, même vague, suffit.");
    case "lieu-detail":
      return need(draft.placeDetail, "Choisissez un lieu, ou « Autre ».");
    case "histoire":
      return need(draft.originStory, "Racontez au moins une phrase.");
    case "histoire-detail":
      return need(draft.originDetail, "Choisissez un détail, ou « Autre ».");
    case "rire":
      return need(draft.funnyMemory, "Un souvenir suffit, même tout petit.");
    case "rire-detail":
      return need(draft.funnyWho, "Choisissez qui était là.");
    case "present":
      return need(draft.present, "Une phrase sur aujourd'hui.");
    case "present-detail":
      return need(draft.presentDetail, "Choisissez un geste, ou « Autre ».");
    case "sentiment":
      return need(draft.feeling, "Choisissez ce qui doit rester à la fin.");
    case "photo": {
      const has =
        draft.hasPhoto || Boolean(draft.photoPath) || Boolean(draft.photoFaces && draft.photoFaces.length);
      if (!has) return null;
      return photoConsentError(draft);
    }
    case "prenom-destinataire": {
      if (isCoupleLike(draft.recipient)) {
        if (!draft.buyerFirstName.trim()) return "Indiquez votre prénom.";
        const other = need(draft.recipientFirstName, "Indiquez le prénom de votre conjoint(e).");
        if (other) return other;
      } else {
        const named = need(draft.recipientFirstName, "Indiquez le prénom à l'écran.");
        if (named) return named;
      }
      if (
        draft.buyerFirstName.trim().length > FIRST_NAME_MAX ||
        draft.recipientFirstName.trim().length > FIRST_NAME_MAX
      ) {
        return `${FIRST_NAME_MAX} caractères maximum.`;
      }
      if (isCoupleLike(draft.recipient) && sameFirstName(draft.buyerFirstName, draft.recipientFirstName)) {
        return "Deux prénoms identiques. Distinguez-les.";
      }
      return null;
    }
    case "apparence-1":
      return appearanceFilled(draft.appearance) ? null : "Un trait, ou revenez à la photo.";
    case "prenom-acheteur":
      return need(draft.buyerFirstName, "Indiquez votre prénom.");
    case "rire-what":
      return need(draft.funnyDetail, "Choisissez ce qui s'est passé, ou « Autre ».");
    case "apparence-2":
      return appearanceFilled(draft.appearanceBuyer) ? null : "Un trait, ou passez.";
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
    case "portraits":
      return null;
    case "photo-qui": {
      if (photoNeedsMoreFaces(draft)) {
        return "Cette photo ne montre pas assez de visages. Changez de photo, ou continuez sans.";
      }
      if (photoQuiState(draft) !== "partial") return null;
      const names = unassignedCharacters(draft).map((person) => person.name);
      return `Attribuez un visage à chaque personne (${names.join(", ")}).`;
    }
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
  return "Votre film";
}

export function applyCharacterPhoto(
  draft: Pick<Draft, "photos" | "photoPath" | "hasPhoto">,
  role: PortraitRole,
  path: string,
): Pick<Draft, "photos" | "photoPath" | "hasPhoto"> {
  const photos = { ...draft.photos };
  if (path) photos[role] = path;
  else delete photos[role];
  const photoPath = photos.recipient || photos.buyer || photos.pet || "";
  return { photos, photoPath, hasPhoto: Object.values(photos).some(Boolean) };
}

export function funnelCharacters(draft: Draft): { role: PortraitRole; name: string }[] {
  const list: { role: PortraitRole; name: string }[] = [];
  const recipient = draft.recipientFirstName.trim() || "Le héros";
  list.push({ role: "recipient", name: recipient });
  if (!isChildRecipient(draft.recipient)) {
    const buyer = draft.buyerFirstName.trim();
    if (buyer) list.push({ role: "buyer", name: buyer });
  } else if (draft.recipientSecondName.trim()) {
    list.push({ role: "buyer", name: draft.recipientSecondName.trim() });
  }
  if (draft.petName.trim()) list.push({ role: "pet", name: draft.petName.trim() });
  return list;
}

export const DRAFT_STORAGE_KEY = "ncdn-draft";
export const UTM_STORAGE_KEY = "ncdn-utm";
export const CONSENT_STORAGE_KEY = "ncdn-consent";

const DEFAULT_CHIPS: Partial<Record<FunnelStep, string[]>> = {
  duree: ["Moins d'un an", "1 à 5 ans", "5 à 15 ans", "15 à 30 ans", "Plus de 30 ans"],
  lieu: ["Au travail", "En soirée", "En ligne", "En voyage", "Dans le quartier", "À l'école"],
  "lieu-detail": LIEU_DETAIL_WORK,
  histoire: ["Un regard", "Une aide inattendue", "Un malentendu", "Une fête"],
  "histoire-detail": HISTOIRE_DETAIL_CHIPS,
  rire: ["Quelqu'un de trop nerveux", "Un cadeau raté", "Un voyage de travers", "Une recette"],
  "rire-detail": RIRE_WHO_CHIPS,
  present: ["On se soutient", "On se taquine", "On construit", "On se retrouve"],
  "present-detail": PRESENT_DETAIL_CHIPS,
  sentiment: ["Aimé(e)", "Fier(e)", "Ému(e)", "En sécurité"],
  essentiel: ["Un lieu", "Un objet", "Un animal", "Une phrase", "Surprise"],
  univers: ["Forêt", "Maison magique", "Étoiles", "Animaux", "Neige", "Surprise"],
  doudou: ["Doudou", "Chien", "Chat", "Peluche", "Aucun"],
};

const TONE_CHIPS: Record<FunnelTone, Partial<Record<FunnelStep, string[]>>> = {
  couple: {},
  ami: {
    lieu: ["En soirée", "À l'école", "En voyage", "Dans le quartier", "En ligne"],
    histoire: ["Une blague", "Un voyage", "Une aide inattendue", "Une fête"],
    present: ["On se taquine", "On se soutient", "On se retrouve", "On part ensemble"],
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
    univers: ["Forêt sous la neige", "Chambre aux lumières", "Animaux de Noël", "Étoiles", "Surprise"],
    doudou: ["Doudou", "Peluche", "Chien", "Chat", "Aucun"],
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

export function chipsForLieuDetail(place: string, recipient: RecipientId | null): string[] {
  const p = place.toLowerCase();
  if (isChildRecipient(recipient)) {
    if (p.includes("école")) return ["La classe", "La cour", "Le portail", "La cantine"];
    if (p.includes("grand")) return ["Le jardin", "La table du 24", "Le fauteuil", "La cuisine"];
    if (p.includes("jardin")) return ["Le bac à sable", "Le sapin", "La cabane", "La pelouse"];
    return ["La cuisine", "La chambre", "Sous le sapin", "Le salon"];
  }
  if (funnelTone(recipient) === "grands-parents") {
    if (p.includes("jardin")) return ["Le potager", "Le banc", "Le cerisier", "La cabane"];
    if (p.includes("marché")) return ["Le stand de fruits", "La rôtisserie", "Le banc", "Le sapin de la place"];
    return ["Le fauteuil", "Le jardin", "La table du 24", "La cuisine"];
  }
  if (p.includes("soirée")) return ["Au bar", "Sur la piste", "Par un ami", "Dès cette soirée"];
  if (p.includes("ligne")) return ["Un message", "Un ami commun", "Un groupe", "Un profil"];
  if (p.includes("voyage") || p.includes("train")) return ["Dans le train", "À l'hôtel", "Dans une gare", "Une randonnée"];
  if (p.includes("quartier")) return ["Au café du coin", "Au marché", "Dans la rue", "Chez des voisins"];
  if (p.includes("école")) return ["En classe", "Dans la cour", "Un projet", "Un ami commun"];
  if (p.includes("maison") || p.includes("cuisine")) return ["La cuisine", "Le salon", "Le marché du 24", "À table"];
  return LIEU_DETAIL_WORK;
}

export function chipsFor(step: FunnelStep, recipient: RecipientId | null, ctx: { place?: string } = {}): string[] {
  if (step === "lieu-detail") return chipsForLieuDetail(ctx.place || "", recipient);
  if (step === "histoire-detail") {
    if (isChildRecipient(recipient)) {
      return ["Son rire", "Son regard", "Le doudou", "Les lumières", "Un imprévu"];
    }
    return HISTOIRE_DETAIL_CHIPS;
  }
  if (step === "rire-detail") {
    if (isCoupleLike(recipient) || !showAllRecipients()) return RIRE_WHO_COUPLE_CHIPS;
    return RIRE_WHO_CHIPS;
  }
  if (step === "rire-what") return RIRE_WHAT_CHIPS;
  if (step === "present-detail") {
    if (isChildRecipient(recipient)) {
      return ["Les pyjamas", "Le doudou", "Le goûter", "L'histoire du soir", "Soirées jeux"];
    }
    return PRESENT_DETAIL_CHIPS;
  }
  const tone = funnelTone(recipient);
  return TONE_CHIPS[tone][step] ?? DEFAULT_CHIPS[step] ?? [];
}

/** Étapes où « Autre » ouvre un petit champ optionnel. */
export const STEPS_WITH_AUTRE = new Set<FunnelStep>([
  "lieu",
  "lieu-detail",
  "histoire",
  "histoire-detail",
  "rire",
  "rire-what",
  "present",
  "present-detail",
  "essentiel",
]);

export function moodsFor(recipient: RecipientId | null): MoodId[] {
  if (isChildRecipient(recipient)) return [...MOODS];
  return MOODS.filter((id) => id !== "douce");
}

/** @deprecated utiliser chipsFor — conservé pour les imports existants */
export const CHIPS = DEFAULT_CHIPS;

export function placeDetailPlaceholder(recipient: RecipientId | null): string {
  const tone = funnelTone(recipient);
  if (tone === "enfant") return "La cuisine, la chambre, sous le sapin…";
  if (tone === "grands-parents") return "Le fauteuil, le jardin, la table du 24…";
  if (tone === "parent") return "La cuisine, le salon, le marché du 24…";
  if (tone === "ami") return "Un café, une fête, l'école…";
  return "Un open space, un train, un mariage…";
}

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
    "lieu-detail": {
      enfant: "Où, plus précisément ?",
      "grands-parents": "Quel coin de la maison ?",
      parent: "Où, exactement ?",
      ami: "Où, exactement ?",
      couple: "Comment, exactement ?",
      autre: "Comment, exactement ?",
    },
    histoire: {
      enfant: "Comment l'enfant appelle-t-il le 24 décembre ?",
      "grands-parents": "Quel objet de la maison doit apparaître ?",
      parent: "Quel geste d'elle ou de lui reconnaîtriez-vous les yeux fermés ?",
      couple: "Comment ça commence ?",
    },
    univers: {
      enfant: "Dans quel univers se passe le film ?",
    },
    doudou: {
      enfant: "Un doudou ou un compagnon ?",
    },
    portraits: {
      couple: "Voici vos personnages",
      enfant: "Voici le personnage",
    },
    "prenom-destinataire": {
      couple: "Vos prénoms",
    },
  };
  const text =
    byTone[step]?.[tone] ||
    byTone[step]?.couple ||
    {
      destinataire: "À qui offrez-vous ce film ?",
      occasion: "Pour quelle occasion ?",
      duree: "Depuis combien de temps ?",
      univers: "Dans quel univers se passe le film ?",
      doudou: "Un doudou ou un compagnon ?",
      lieu: "Où l'histoire a-t-elle commencé ?",
      "lieu-detail": "Comment, exactement ?",
      histoire: "Comment ça commence ?",
      "histoire-detail": "Qu'est-ce qui vous a frappé ?",
      rire: "De quoi riez-vous encore ?",
      "rire-detail": "Qui était là ?",
      "rire-what": "Que s'est-il passé ?",
      present: "Qu'est-ce qui vous définit aujourd'hui ?",
      "present-detail": "Quel geste ou quelle habitude vous ressemble ?",
      sentiment: "Que doit-on ressentir à la fin ?",
      photo: "Une photo, si vous voulez",
      "photo-qui": "Qui est qui ?",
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
      portraits: "Voici vos personnages",
      email: "Votre e-mail",
    }[step] ||
    "";
  return nbspFr(text);
}
