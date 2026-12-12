/** Identifiant stable pour /funnel/<étape>/<option>.webp (branche assets/funnel-illustrations). */

const LABEL_IDS: Record<string, string> = {
  "Mon mari": "mari",
  "Ma femme": "femme",
  "Un enfant": "enfants",
  "Un petit-enfant": "petit-enfant",
  "Ma meilleure amie": "meilleure-amie",
  "Mon meilleur ami": "meilleur-ami",
  "Mes parents": "parents",
  "Un couple d'amis": "couple-amis",
  "Les grands-parents": "grands-parents",
  Maman: "maman",
  Papa: "papa",
  "Quelqu'un d'autre": "autre",
  Noël: "noel",
  "Pour le dire": "amour",
  "Un anniversaire": "anniversaire",
  "Nos années à deux": "couple",
  "Un mariage": "mariage",
  "Juste comme ça": "comme-ca",
  Tendre: "romantique",
  Drôle: "drole",
  Aventure: "aventure",
  "Douce pour s'endormir": "douce",
  Autre: "autre",
  "Personne d'autre": "personne-dautre",
  "Taches de rousseur": "taches-de-rousseur",
  "Dans la même équipe": "meme-equipe",
  "Dès le premier jour": "premier-jour",
  "Dans des services différents": "services-differents",
  "À une soirée d'entreprise": "soiree-entreprise",
  "On se croisait sans arrêt": "on-se-croisait",
  "Un coup de pouce du destin": "coup-de-pouce",
  "Nos chemins se sont recroisés": "chemins-recroises",
  "Un message égaré": "message-egare",
  "Son rire": "son-rire",
  "Son regard": "son-regard",
  "Un imprévu": "imprevu",
  "Nous deux": "nous-deux",
  "Les enfants": "les-enfants",
  "Toute la famille": "toute-la-famille",
  "Des amis": "des-amis",
  "Notre animal": "notre-animal",
  "Les invités du réveillon": "invites-reveillon",
  "Un plat brûlé": "plat-brule",
  "Un verre renversé": "verre-renverse",
  "En retard ou au mauvais endroit": "en-retard",
  "Un cadeau raté": "cadeau-rate",
  "Soirées jeux": "soirees-jeux",
  "Nos vieilles histoires": "vieilles-histoires",
  "Nos blagues à nous": "nos-blagues",
  "Les enfants ou les animaux": "enfants-animaux",
  "Le café du matin": "cafe-du-matin",
  "La promenade du dimanche": "promenade-dimanche",
  "Cuisiner ensemble": "cuisiner-ensemble",
  Surprise: "surprise",
  "Aimé(e)": "aime",
  "Fier / fière": "fier",
  "Ému(e)": "emu",
};

export function slugChip(label: string): string {
  return label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/gi, "oe")
    .replace(/æ/gi, "ae")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function chipId(label: string): string {
  return LABEL_IDS[label] ?? slugChip(label);
}

export function chipImageSrc(step: string, optionId: string): string {
  return `/funnel/${step}/${optionId}.webp`;
}
