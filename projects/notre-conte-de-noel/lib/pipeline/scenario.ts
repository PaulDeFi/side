import type { Draft } from "../funnel.ts";
import { titleFromDraft } from "../funnel.ts";
import type { Order, Scenario } from "../orders.ts";
import { DURATIONS } from "../pricing.ts";
import { allowPaidPipeline, PROVIDERS } from "./providers.ts";

/** Mots par seconde de voix off française, à coller à la durée de l'offre. */
export const WORDS_PER_SECOND = 2.5;

export const STRUCTURE_SLOTS = ["hook", "names", "personal", "humour", "peak", "ending"] as const;
export type StructureSlot = (typeof STRUCTURE_SLOTS)[number];

/** Part du film où la voix parle : le reste est musique, respirations, ouverture et fin. ~135 mots pour 90 s. */
export const SPEECH_SHARE = 0.6;

/** Budget de mots de narration : 90 s → 135, 120 s → 180, 180 s → 270. */
export function wordBudget(seconds: number): number {
  return Math.round(seconds * WORDS_PER_SECOND * SPEECH_SHARE);
}

export function wordWindow(seconds: number): [number, number] {
  const budget = wordBudget(seconds);
  return [Math.round(budget * 0.92), Math.round(budget * 1.08)];
}

/** Nombre de plans visé : 5 à 6,5 s par plan (90 s → 14 à 18). */
export function planRange(seconds: number): [number, number] {
  return [Math.round(seconds / 6.5), Math.round(seconds / 5)];
}

export const BEATS = ["hook", "world", "trigger", "stake", "obstacle", "humour", "peak", "emotion", "ending", "dedication"] as const;
export type Beat = (typeof BEATS)[number];

export const PLAN_TYPES = ["hook", "wonder", "action", "humour", "dialogue", "tender", "climax", "outro"] as const;

export type FunnelFact = { slot: StructureSlot | "shared"; label: string; value: string };

function trim(value: string | undefined | null): string {
  return (value || "").trim();
}

/** Uniquement ce que le parcours a écrit. Rien n'est inventé ici. */
export function funnelFacts(draft: Draft): FunnelFact[] {
  const facts: FunnelFact[] = [];
  const push = (slot: FunnelFact["slot"], label: string, value: string) => {
    const v = trim(value);
    if (v) facts.push({ slot, label, value: v });
  };
  push("names", "prénom acheteur", draft.buyerFirstName);
  push("names", "prénom destinataire", draft.recipientFirstName);
  push("names", "deuxième prénom", draft.recipientSecondName);
  push("personal", "lien", draft.relationship);
  push("personal", "années", draft.years);
  push("personal", "univers", draft.universe);
  push("personal", "compagnon", draft.companion);
  push("personal", "lieu", draft.place);
  push("personal", "détail du lieu", draft.placeDetail);
  push("personal", "origine", draft.originStory);
  push("personal", "détail d'origine", draft.originDetail);
  push("personal", "animal", [draft.petKind, draft.petName, draft.petBreed, draft.petCoat].filter(trim).join(" "));
  push("humour", "souvenir drôle", draft.funnyMemory);
  push("humour", "qui", draft.funnyWho);
  push("humour", "détail du rire", draft.funnyDetail);
  push("peak", "cadeau / présent", draft.present);
  push("peak", "détail du présent", draft.presentDetail);
  push("peak", "sentiment", draft.feeling);
  push("peak", "à ne pas oublier", draft.mustInclude);
  push("ending", "dédicace", draft.letterText);
  push("shared", "occasion", draft.occasion);
  return facts;
}

export function toneBrief(draft: Draft): string {
  const mood =
    draft.mood === "drole"
      ? "Drôle et chaleureux, jamais moqueur. Un sourire, pas un sketch."
      : draft.mood === "aventure"
        ? "Petite aventure hivernale, élan, neige, sans thriller."
        : draft.mood === "douce"
          ? "Voix basse, pour s'endormir. Phrases courtes, lumière douce."
          : "Tendre, conte de Noël, sans mièvrerie.";
  return [
    "BRIEF DE TON",
    "Tu es scénariste de courts films d'animation de Noël offerts en cadeau. Tu écris EN FRANÇAIS pour être DIT À VOIX HAUTE par une conteuse chaleureuse et dynamique, jamais pour être lu.",
    "Esprit : un conte moderne dans la veine des grands films d'animation familiaux (sincère, drôle, lumineux), qui fait sourire dans les 10 premières secondes et serrer la gorge dans les 10 dernières. Aucune marque, aucun personnage ni univers protégé. Le Père Noël, les lutins, la neige sont libres.",
    "Film privé, français ; tutoiement seulement si le lien le justifie. Si l'enfant est destinataire : dire « l'enfant », jamais « iel ».",
    `Ambiance : ${mood}`,
    "",
    "ÉCRITURE POUR L'ORAL (règles dures)",
    "- Phrases courtes : 6 à 14 mots, jamais plus de 18. Alterner phrases brèves (2-4 mots) et moyennes.",
    "- Présent de narration ou passé composé à l'oral ; pas de passé simple à rallonge, pas de subjonctif imparfait, pas de « alors que », « tandis que », « lequel », « dont ».",
    "- Une seule idée par phrase. « … » pour le suspens, « — » pour une rupture, « ! » pour l'élan, sans abus.",
    "- Chiffres, âges, années en toutes lettres. Pas de parenthèses, pas d'émoji, pas de point-virgule.",
    "- Au plus 3 onomatopées dans le film (« Ding ! », « Chut… »).",
    "",
    "PRÉNOMS",
    "- Graphie EXACTE fournie. Le héros : 6 à 10 occurrences pour 90 s (proportionnel au-delà), la première dans les 15 premiers mots, jamais deux fois dans la même phrase.",
    "- L'acheteur apparaît 2 fois au plus (dédicace, « celui qui a envoyé la lettre »). Jamais « le héros », « l'enfant » comme nom.",
    "- phoneticAliases : pour chaque prénom difficile à lire, une graphie phonétique française (ex. {\"Maëlys\": \"Maé-lisse\"}).",
  ].join("\n");
}

export function structureSlotGuide(): string {
  return [
    "STRUCTURE (un plan = une image + une ou deux phrases ; champ slot = le rôle du plan)",
    "- hook : accroche ≤ 12 mots, une image ou une phrase qui intrigue. Jamais « Il était une fois X, un enfant qui… ».",
    "- world : qui est le héros, un détail concret du parcours (lieu, objet, habitude).",
    "- trigger : un événement magique qui lance l'aventure, relié au souvenir principal.",
    "- stake : ce que le héros veut réussir, et pour qui c'est important.",
    "- obstacle puis humour : un contretemps ; transformer le souvenir drôle en gag tendre, jamais moqueur.",
    "- peak : le moment de bravoure, la musique monte.",
    "- emotion : ralentir. La phrase la plus sincère du film, tirée du ressenti, du lien et des années.",
    "- ending : écho de l'accroche (même image, sens transformé) puis dernière ligne ≤ 14 mots qui se termine par « Joyeux Noël, {prénom}. » ou une variante naturelle.",
    "- dedication : seulement si une dédicace est fournie : la reprendre fidèlement, allégée pour l'oral (≤ 45 mots).",
    "Case vide dans les faits = slot sauté, jamais comblé par un fait inventé.",
  ].join("\n");
}

export function scenarioPrompt(order: Order): string {
  const seconds = DURATIONS[order.duration].seconds;
  const budget = wordBudget(seconds);
  const [minWords, maxWords] = wordWindow(seconds);
  const [minPlans, maxPlans] = planRange(seconds);
  const facts = funnelFacts(order.draft);
  const factLines =
    facts.map((fact) => `- [${fact.slot}] ${fact.label} : ${fact.value}`).join("\n") ||
    "- (aucune réponse factuelle hors prénoms vides)";
  return [
    toneBrief(order.draft),
    "",
    structureSlotGuide(),
    "",
    `BUDGET DE MOTS : ${budget} mots de narration au total (entre ${minWords} et ${maxWords}), pour ${seconds} secondes. Débit de référence ${WORDS_PER_SECOND} mots/s sur ${Math.round(SPEECH_SHARE * 100)} % du film : le reste est musique et respiration.`,
    `PLANS : entre ${minPlans} et ${maxPlans} plans, durationS entre 3,5 et 8 secondes, somme des durationS = ${seconds}. Pour chaque plan, narration ≤ floor((durationS − 1) × ${WORDS_PER_SECOND}) mots. 2 ou 3 plans sans narration (narration: "") sont recommandés : ouverture, plan de beauté, fin (au moins 5 s sans parole après la dernière phrase).`,
    "",
    "FAITS DU CLIENT (n'invente jamais un fait personnel : souvenir, lieu réel, métier, date, objet, deuil, maladie). Chaque fait fourni doit apparaître au moins une fois, tel quel. Le décor et l'aventure fantastiques sont libres, tant qu'ils servent ces faits.",
    factLines,
    "",
    'Réponds en JSON strict : { title, synopsis, phoneticNames: [prénoms], phoneticAliases: { prénom: graphie phonétique }, chapters: [{ slot, planType, durationS, heading, narration, voiceTag, visual }] }.',
    `slot ∈ ${BEATS.join("|")} ; planType ∈ ${PLAN_TYPES.join("|")} ; voiceTag = une courte indication de jeu en anglais entre crochets (ex. [softly, with a smile], [excited], [whispers, in awe], [tenderly]) ; visual = consigne de plan EN ANGLAIS (cadrage, action, lumière), le personnage désigné seulement par son rôle, sans texte à l'écran, sans marque.`,
    `Titre suggéré d'après les prénoms : ${titleFromDraft(order.draft)}.`,
  ].join("\n");
}

export function validateScenario(scenario: Scenario, draft: Draft, seconds: number): string[] {
  const errs: string[] = [];
  const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;
  const chapters = scenario.chapters;
  const [minPlans, maxPlans] = planRange(seconds);
  if (chapters.length < minPlans || chapters.length > maxPlans) {
    errs.push(`${chapters.length} plans, attendu ${minPlans}-${maxPlans}`);
  }
  const total = chapters.reduce((n, c) => n + words(c.narration), 0);
  const [minWords, maxWords] = wordWindow(seconds);
  if (total < minWords || total > maxWords) errs.push(`narration ${total} mots, attendu ${minWords}-${maxWords}`);
  const sumDur = chapters.reduce((n, c) => n + (c.durationS ?? 0), 0);
  if (Math.abs(sumDur - seconds) > 3) errs.push(`somme des durationS ${sumDur.toFixed(1)} s, attendu ${seconds} s`);
  for (const c of chapters) {
    const d = c.durationS ?? 0;
    if (d < 3.5 || d > 8.5) errs.push(`plan ${c.heading}: durationS ${d} hors 3,5-8,5`);
    const cap = Math.floor((d - 1) * WORDS_PER_SECOND);
    if (words(c.narration) > cap) errs.push(`plan ${c.heading}: ${words(c.narration)} mots > ${cap}`);
    for (const sentence of c.narration.split(/[.!?…]+/)) {
      if (words(sentence) > 18) errs.push(`plan ${c.heading}: phrase de plus de 18 mots`);
    }
    if (/[0-9()\u{1F300}-\u{1FAFF}]/u.test(c.narration)) errs.push(`plan ${c.heading}: chiffre, parenthèse ou émoji`);
    if (/\b(iel|le héros)\b/i.test(c.narration)) errs.push(`plan ${c.heading}: formule interdite`);
  }
  const hero = trim(draft.recipientFirstName);
  if (hero) {
    const n = chapters.map((c) => c.narration).join(" ").split(hero).length - 1;
    const lo = Math.max(3, Math.round(seconds / 18));
    const hi = Math.round(seconds / 9);
    if (n < lo || n > hi) errs.push(`prénom ${hero} ${n} fois, attendu ${lo}-${hi}`);
  }
  if (!chapters.slice(-3).some((c) => /Joyeux Noël/i.test(c.narration))) errs.push("pas de chute « Joyeux Noël, … » dans les 3 derniers plans");
  if (/Ce détail absurde|Un objet, un lieu, une phrase|Chapitre \d/.test(JSON.stringify(scenario))) errs.push("texte de gabarit résiduel");
  return errs;
}

function chapter(
  heading: string,
  narration: string,
  visual: string,
): Scenario["chapters"][number] {
  return { heading, narration, visual };
}

export function fallbackChapters(draft: Draft): Scenario["chapters"] {
  const title = titleFromDraft(draft);
  const who = trim(draft.recipientFirstName) || "vous";
  const buyer = trim(draft.buyerFirstName);
  const chapters: Scenario["chapters"] = [];

  chapters.push(
    chapter(
      "L'accroche",
      `Il était une fois ${title}. Cette histoire n'appartient qu'à vous.`,
      "Neige lente, lumière de réveillon, pas de marque déposée.",
    ),
  );

  const names = [buyer, trim(draft.recipientFirstName), trim(draft.recipientSecondName)].filter(Boolean);
  if (names.length) {
    chapters.push(
      chapter("Les noms", names.join(" et "), "Générique calligraphié, les prénoms seulement."),
    );
  }

  const personal = funnelFacts(draft)
    .filter((fact) => fact.slot === "personal")
    .map((fact) => fact.value);
  if (personal.length) {
    chapters.push(
      chapter("Ce que vous nous avez dit", personal.join(" "), "Scène d'hiver douce, personnages de conte, pas de marque déposée."),
    );
  }

  const humour = funnelFacts(draft)
    .filter((fact) => fact.slot === "humour")
    .map((fact) => fact.value);
  if (humour.length) {
    chapters.push(chapter("Le rire", humour.join(" "), "Intérieur chaud, lumières de sapin, geste comique léger."));
  }

  const peak = funnelFacts(draft)
    .filter((fact) => fact.slot === "peak")
    .map((fact) => fact.value);
  if (peak.length) {
    chapters.push(chapter("Le sommet", peak.join(" "), "Gros plan de l'objet, du lieu ou du geste décrit."));
  }

  const letter = trim(draft.letterText);
  chapters.push(
    chapter(
      "La dédicace",
      letter || `Pour ${who}, ce réveillon.`,
      "Ciel étoilé, générique : film généré par IA, usage privé.",
    ),
  );

  return chapters;
}

export const LLM_SCENARIO_ATTEMPTS = 3;
export const FALLBACK_SCENARIO_MODEL = "fallback-template";

export function isDeliverableScenario(scenario?: Scenario | null): boolean {
  return Boolean(scenario?.chapters?.length && scenario.model !== FALLBACK_SCENARIO_MODEL);
}

export type ScenarioBuild = {
  scenario?: Scenario;
  blockedReason?: string;
  attempts: number;
};

/**
 * Le gabarit de secours n'est jamais livré. Chaque essai LLM est validé (mots, plans, prénom, chute, phrases)
 * et les erreurs sont renvoyées au modèle pour l'essai suivant ; après LLM_SCENARIO_ATTEMPTS, revue manuelle.
 */
export async function buildScenario(
  order: Order,
  opts?: { fetchImpl?: typeof fetch; attempts?: number },
): Promise<ScenarioBuild> {
  const attempts = opts?.attempts ?? LLM_SCENARIO_ATTEMPTS;
  if (!allowPaidPipeline() || (!process.env.ANTHROPIC_API_KEY && !process.env.OPENAI_API_KEY)) {
    return {
      attempts: 0,
      blockedReason: "Scénario LLM indisponible (pas de clé, ou mode mock). Revue manuelle — le gabarit de secours n'est pas livré.",
    };
  }
  const seconds = DURATIONS[order.duration].seconds;
  const base = scenarioPrompt(order);
  let prompt = base;
  let lastError = "";
  for (let i = 1; i <= attempts; i++) {
    try {
      const { text, model } = await callLlm(prompt, opts?.fetchImpl ?? fetch);
      const scenario = parseScenario(text, model);
      const errors = validateScenario(scenario, order.draft, seconds);
      if (errors.length === 0 && isDeliverableScenario(scenario)) return { scenario, attempts: i };
      lastError = errors.join(" ; ") || "JSON scénario incomplet";
    } catch (error) {
      lastError = error instanceof Error ? error.message : "erreur LLM";
      console.error(`[scenario] tentative ${i}/${attempts}`, error);
    }
    prompt = `${base}\n\nTa réponse précédente a été refusée. CORRIGE ces points et renvoie le JSON complet :\n- ${lastError.split(" ; ").join("\n- ")}`;
  }
  return {
    attempts,
    blockedReason: `Scénario LLM refusé après ${attempts} essais (${lastError}). Revue manuelle — le gabarit de secours n'est pas livré.`,
  };
}

/** @deprecated Le gabarit n'est plus attaché à une commande. Gardé pour les tests de faits. */
export async function buildFallbackScenario(order: Order): Promise<Scenario> {
  const built = await buildScenario(order);
  if (built.scenario) return built.scenario;
  throw new Error(built.blockedReason || "Scénario refusé.");
}

async function callLlm(prompt: string, fetchImpl: typeof fetch = fetch): Promise<{ text: string; model: string }> {
  const provider = PROVIDERS.llm;
  if (provider === "openai" && process.env.OPENAI_API_KEY) {
    const res = await fetchImpl("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1",
        temperature: 0.8,
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      }),
    });
    if (!res.ok) throw new Error(`OpenAI ${res.status}`);
    const json = (await res.json()) as { choices: { message: { content: string } }[] };
    return { text: json.choices[0].message.content, model: "openai" };
  }

  if (!process.env.ANTHROPIC_API_KEY) throw new Error("Pas de clé LLM");
  const res = await fetchImpl("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5",
      max_tokens: 4000,
      temperature: 0.8,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}`);
  const json = (await res.json()) as { content: { type: string; text: string }[] };
  return { text: json.content.find((c) => c.type === "text")?.text || "{}", model: "anthropic" };
}

export function parseScenario(text: string, model: string): Scenario {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  const parsed = JSON.parse(text.slice(start, end + 1)) as Partial<Scenario>;
  if (!parsed.title || !parsed.chapters?.length) throw new Error("JSON scénario incomplet");
  return {
    title: parsed.title,
    synopsis: parsed.synopsis || "",
    chapters: parsed.chapters.map(({ heading, narration, visual, slot, planType, durationS, voiceTag }) => ({
      heading: String(heading ?? ""),
      narration: String(narration ?? ""),
      visual: String(visual ?? ""),
      slot,
      planType,
      durationS: Number.isFinite(Number(durationS)) ? Number(durationS) : undefined,
      voiceTag,
    })),
    phoneticNames: parsed.phoneticNames || [],
    phoneticAliases: parsed.phoneticAliases || undefined,
    generatedAt: new Date().toISOString(),
    model,
  };
}
