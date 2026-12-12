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
