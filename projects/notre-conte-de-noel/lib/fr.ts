/** Élision française : « de Inès » → « d'Inès ». */

const VOWEL = /^[aeiouyàâäéèêëïîôùûüœæ]/i;

/** Prénoms / mots en h aspiré : on garde « de Hugo ». */
const ASPIRATED_H = new Set([
  "hugo",
  "hector",
  "hans",
  "harriet",
  "harry",
  "herbert",
]);

export function startsWithElision(name: string): boolean {
  const trimmed = name.trim();
  if (!trimmed) return false;
  const nfd = trimmed.normalize("NFD").replace(/\p{M}/gu, "");
  if (VOWEL.test(nfd)) return true;
  if (!/^h/i.test(nfd)) return false;
  const first = nfd.split(/[\s'-]/)[0]?.toLowerCase() ?? "";
  return !ASPIRATED_H.has(first);
}

/** « de » ou « d' » devant un nom. */
export function de(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "de";
  return startsWithElision(trimmed) ? `d'${trimmed}` : `de ${trimmed}`;
}
