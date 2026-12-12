/** Salutation e-mail : jamais « Bonjour , » si le prénom est vide. */
export function helloLine(name: string | undefined | null): string {
  const n = (name || "").trim();
  return n ? `Bonjour ${n},` : "Bonjour,";
}
