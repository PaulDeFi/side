/** Style v4 (Paul, 12/12/2026) : oral, 120–140 mots, cartes titre/dédicace, balises v3 rares. */

export const NARRATION_WORD_TARGET = 130;
export const NARRATION_WORD_MIN = 120;
export const NARRATION_WORD_MAX = 140;
export const VOICE_TAG_MIN = 4;
export const VOICE_TAG_MAX = 7;
export const SENTENCE_WORD_CAP = 22;

export const BANNED_CARD_WORDS = [
  "magique",
  "merveilleux",
  "inoubliable",
  "éternel",
  "eternel",
  "précieux",
  "precieux",
  "féerique",
  "feerique",
] as const;

export const BANNED_CARD_PHRASES = [
  "pour toujours",
  "plus beau que tout",
  "les deux amoureux",
  "goût d'un chocolat chaud",
  "gout d'un chocolat chaud",
  "tissé d'étoiles",
  "tisse d'etoiles",
] as const;

const TAG_RE = /\[[^\]]+\]/g;

export function stripVoiceTags(text: string): string {
  return text.replace(TAG_RE, " ").replace(/\s+/g, " ").trim();
}

export function voiceTagsIn(text: string): string[] {
  return [...text.matchAll(TAG_RE)].map((m) => m[0]);
}

export function spokenWordCount(text: string): number {
  return stripVoiceTags(text).split(/\s+/).filter(Boolean).length;
}

export function dedicationCardText(recipient: string, buyer: string): string {
  const x = recipient.trim() || "toi";
  const y = buyer.trim() || "nous";
  return `Pour ${x}. Avec amour, ${y}. Joyeux Noël`;
}

export function styleRulesBlock(): string {
  return [
    "Tu écris la voix off d'un court film de Noël offert à UNE personne (le destinataire). Le narrateur est un proche chaleureux qui raconte leur histoire au coin du feu, À L'ORAL, pas un auteur qui écrit.",
    "",
    "STRUCTURE (40 à 55 s de voix, 120 à 140 mots, 8 à 10 lignes parlées, chaque ligne = 1 à 2 plans)",
    "1. Carte titre muette (5–6 s, narration: \"\") : prénoms à l'écran, pas de voix.",
    "2. Ouverture parlée : « Il était une fois » + un lieu réel et précis (celui du formulaire), dans la 1re phrase.",
    "3. Les prénoms arrivent dans les 2 premières lignes parlées, puis on dit « il / elle » ou un seul prénom. Jamais « les deux amoureux ».",
    "4. 4 à 5 moments, un fait réel du formulaire par moment (rencontre, anecdote ratée/drôle, lieu, rituel, animal, expression à eux).",
    "5. UNE blague tendre sur un petit défaut de l'un des deux, jamais moqueuse.",
    "6. UN moment de magie douce et concret (la neige qui tombe pile au bon moment, une boule à neige qui fait neiger dehors). Pas de fée, pas de sorcier.",
    "7. Fin adressée directement au destinataire (prénom…), qui rappelle le rituel ou la blague, puis « Joyeux Noël ».",
    "8. Carte finale muette (narration: \"\") : texte à l'écran exactement « Pour X. Avec amour, Y. Joyeux Noël ». Le champ endCard reprend cette phrase.",
    "Les secondes au-delà de la voix (reprise musicale 15–25 s) restent sans parole. Ne gonfle pas le texte si l'offre dure 120 ou 180 s.",
    "",
    "STYLE ORAL (obligatoire)",
    "- Phrases courtes. Beaucoup de phrases de 3 à 8 mots. Une seule phrase longue par film, maximum (jamais plus de 22 mots sauf une).",
    "- Contractions parlées : « y'avait », « il l'enlève jamais », « t'es », « plus osé bouger » (ne…pas sans le ne). Quelques « bon. », « et là… », « je dis ça, je dis rien ».",
    "- Au moins un aparté ou une chute drôle avec une pause (« … » ou point), au moins 2 adresses directes (« vous savez quoi ? », « Maeva… »).",
    "- Détails concrets et petits : un objet, un geste, un nombre en lettres (« douze selfies »), un lieu. Interdit : métaphores abstraites (« le goût d'un chocolat chaud », « tissé d'étoiles »).",
    "- Pas de liste de trois éléments. Pas de phrases symétriques (« X fait A, Y fait B »). Pas deux phrases de suite qui ont le même rythme.",
    "- Pas d'adjectifs de carte de vœux : magique, merveilleux, inoubliable, éternel, précieux, féerique, pour toujours, plus beau que tout.",
    "- Ne jamais inventer un fait « sérieux » (décès, maladie, enfant, ex, travail). Si le formulaire est pauvre, reste sur le visuel (lieu, météo, objets) et sur de petits gestes plausibles et légers.",
    "- Si un détail n'est pas dans le formulaire, il doit être anodin et plausible. Ne jamais l'affirmer comme un souvenir précis qui pourrait être faux (« le jour de votre mariage »). Liste-le dans inventedDetails.",
    "- Chiffres, âges, années en toutes lettres. Pas de parenthèses, pas d'émoji, pas de point-virgule.",
    "",
    "BALISES VOIX (ElevenLabs v3), 4 à 7 par film, jamais deux de suite : [warmly] au début et à la fin, [softly] ou [whispers] pour la magie, [laughs softly] ou [chuckles] après la chute drôle, [playfully] pour une réplique rapportée. Pas de balise dans chaque phrase. Les balises vont DANS narration, pas dans un champ à part.",
  ].join("\n");
}

export function styleFewShots(): string {
  return [
    "EXEMPLES (mauvais → bon). Imite le rythme de la colonne de droite.",
    "À éviter : Il était une fois, un soir de décembre, une fête foraine qui brillait plus fort que toutes les étoiles du ciel.",
    "À écrire : Il était une fois un marché de Noël, la nuit, et une grande roue qui clignotait de partout.",
    "À éviter : Et au milieu des lumières, deux amoureux qui se tenaient la main : Paul et Maeva.",
    "À écrire : Et là-dedans, y'avait Paul… et Maeva. Paul, avec son bonnet. Il l'enlève jamais.",
    "À éviter : Au stand de jeux, il avait promis le grand ours en peluche. Il a gagné… le petit renne. Maeva l'a adoré quand même.",
    "À écrire : Il visait le gros ours. Il a gagné un petit renne. Elle l'a plus lâché de la soirée.",
    "À éviter : Les biscuits ? À moitié brûlés. Mais la farine sur le nez de Paul, ça, c'était parfaitement réussi.",
    "À écrire : Les biscuits, à la maison ? Rustiques. Mais la farine sur le nez de Paul… parfaite.",
    "À éviter : Maeva… avec toi, chaque hiver a le goût d'un chocolat chaud.",
    "À écrire : Maeva… Paul le dira jamais comme ça, mais son plus beau Noël, c'est celui-là. Parce que t'es dedans.",
    "Rythme du concurrent à viser (faits concrets, chute qui rappelle) : « Théo lui marcha sur le pied, s'excusa trois fois… » ; « Depuis, on dit faire un Théo. » ; « Avec toi, chaque jour est un dimanche. »",
    "Modèle oral retenu (extrait) : « [warmly] Il était une fois un marché de Noël, la nuit, et une grande roue qui clignotait de partout. Et là-dedans, y'avait Paul… et Maeva. [chuckles] Paul, avec son bonnet. Il l'enlève jamais. »",
  ].join("\n");
}
