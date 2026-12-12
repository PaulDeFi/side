/**
 * Interrupteurs produit. Désactivés pour le lancement couple.
 * Remettre à true (ou NEXT_PUBLIC_*=1) sans supprimer le code.
 */

function envOn(name: string): boolean {
  return process.env[name] === "1" || process.env[name] === "true";
}

/** Upsell livre PDF, chanson, pack « Le conte complet », et le bloc Options. */
export function showUpsells(): boolean {
  return envOn("NEXT_PUBLIC_SHOW_UPSELLS");
}

/** Tous les destinataires. Sinon mari / femme seulement. */
export function showAllRecipients(): boolean {
  return envOn("NEXT_PUBLIC_SHOW_ALL_RECIPIENTS");
}

export const COUPLE_LAUNCH_RECIPIENTS = ["mari", "femme"] as const;

/** Alias URL couple (landing /offrir-a-couple). */
export const COUPLE_LAUNCH_ALIASES = ["partenaire"] as const;

export function isLaunchCoupleRecipient(id: string | undefined | null): boolean {
  if (!id) return false;
  return (
    (COUPLE_LAUNCH_RECIPIENTS as readonly string[]).includes(id) ||
    (COUPLE_LAUNCH_ALIASES as readonly string[]).includes(id)
  );
}

/** Destinataires hors couple : 308 vers le parcours couple tant que le flag est off. */
export const HIDDEN_RECIPIENT_QUERY = [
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

export function shouldHideNonCoupleFlow(): boolean {
  return !showAllRecipients();
}

export function shouldRedirectRecipient(id: string | undefined | null): boolean {
  if (!shouldHideNonCoupleFlow() || !id) return false;
  return !isLaunchCoupleRecipient(id);
}
