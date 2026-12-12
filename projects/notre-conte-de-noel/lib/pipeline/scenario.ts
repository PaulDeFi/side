import type { Draft } from "../funnel.ts";
import { titleFromDraft } from "../funnel.ts";
import type { Order, Scenario } from "../orders.ts";
import { DURATIONS } from "../pricing.ts";
import { allowPaidPipeline, PROVIDERS } from "./providers.ts";
import {
  BANNED_CARD_PHRASES,
  BANNED_CARD_WORDS,
  NARRATION_WORD_MAX,
  NARRATION_WORD_MIN,
  NARRATION_WORD_TARGET,
  SENTENCE_WORD_CAP,
  VOICE_TAG_MAX,
  VOICE_TAG_MIN,
  dedicationCardText,
  spokenWordCount,
  stripVoiceTags,
  styleFewShots,
  styleRulesBlock,
  voiceTagsIn,
} from "./script-style.ts";

/** Mots par seconde de voix off française (référence débit, pas le budget total). */
export const WORDS_PER_SECOND = 2.5;

export const STRUCTURE_SLOTS = ["hook", "names", "personal", "humour", "peak", "ending"] as const;
export type StructureSlot = (typeof STRUCTURE_SLOTS)[number];

/** Part du film où la voix parle : le reste est titre, reprise musicale, carte. */
export const SPEECH_SHARE = 0.6;

/** Budget de mots parlé : 120–140, quelle que soit la durée de l'offre (le surplus est musique). */
export function wordBudget(_seconds?: number): number {
  return NARRATION_WORD_TARGET;
}

export function wordWindow(_seconds?: number): [number, number] {
  return [NARRATION_WORD_MIN, NARRATION_WORD_MAX];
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
    styleRulesBlock(),
    "",
    "Film privé, français. Tutoiement si le lien le justifie. Si l'enfant est destinataire : dire « l'enfant », jamais « iel ». Aucune marque, aucun personnage protégé.",
    `Ambiance : ${mood}`,
    "",
    "PRÉNOMS",
    "- Graphie EXACTE fournie. Jamais « le héros », « l'enfant » comme nom.",
    "- phoneticAliases : pour chaque prénom difficile à lire, une graphie phonétique française (ex. {\"Maëlys\": \"Maé-lisse\"}).",
    "",
    styleFewShots(),
  ].join("\n");
}

export function structureSlotGuide(): string {
  return [
    "PLANS VISUELS (un plan = une image ; champ slot = le rôle)",
    "- Premier plan : slot hook, planType hook, narration vide = carte titre (prénoms à l'écran, 5–6 s).",
    "- Plans parlants : world / humour / peak / emotion / ending. 8 à 10 lignes parlées au total.",
    "- Dernier plan : slot dedication, narration vide = carte « Pour X. Avec amour, Y. Joyeux Noël ».",
    "- 2 ou 3 plans sans parole au milieu (beauté, reprise) sont bienvenus.",
    "Case vide dans les faits = ne pas inventer le souvenir. inventedDetails seulement pour des gestes anodins.",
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
  const card = dedicationCardText(order.draft.recipientFirstName, order.draft.buyerFirstName);
  return [
    toneBrief(order.draft),
    "",
    structureSlotGuide(),
    "",
    `BUDGET DE MOTS : ${budget} mots de narration parlée (entre ${minWords} et ${maxWords}), hors balises [warmly]. Le film dure ${seconds} s ; au-delà de ~50 s de voix, c'est de la musique. Débit de référence ${WORDS_PER_SECOND} mots/s.`,
    `PLANS : entre ${minPlans} et ${maxPlans} plans, durationS entre 3,5 et 8 secondes, somme des durationS = ${seconds}. Pour un plan parlé, narration ≤ floor((durationS − 1) × ${WORDS_PER_SECOND}) mots (hors balises).`,
    `Carte finale à l'écran (endCard et visual du dernier plan) : « ${card} ».`,
    "",
    "FAITS DU CLIENT (n'invente jamais un fait personnel : souvenir, lieu réel, métier, date, objet, deuil, maladie). Chaque fait fourni doit apparaître au moins une fois. Le décor visuel est libre, tant qu'il sert ces faits.",
    factLines,
    "",
    'Réponds en JSON strict : { title, synopsis, phoneticNames: [prénoms], phoneticAliases: { prénom: graphie phonétique }, inventedDetails: [string], endCard, chapters: [{ slot, planType, durationS, heading, narration, visual }] }.',
    `slot ∈ ${BEATS.join("|")} ; planType ∈ ${PLAN_TYPES.join("|")} ; visual = consigne de plan EN ANGLAIS (cadrage, action, lumière), sauf les deux cartes (texte FR à l'écran). Pas de marque.`,
    `Titre suggéré d'après les prénoms : ${titleFromDraft(order.draft)}.`,
  ].join("\n");
}

export function validateScenario(scenario: Scenario, draft: Draft, seconds: number): string[] {
  const errs: string[] = [];
  const words = (t: string) => spokenWordCount(t);
  const chapters = scenario.chapters;
  const spoken = chapters.filter((c) => trim(c.narration));
  const [minPlans, maxPlans] = planRange(seconds);
  if (chapters.length < minPlans || chapters.length > maxPlans) {
    errs.push(`${chapters.length} plans, attendu ${minPlans}-${maxPlans}`);
  }
  const total = spoken.reduce((n, c) => n + words(c.narration), 0);
  const [minWords, maxWords] = wordWindow(seconds);
  if (total < minWords || total > maxWords) errs.push(`narration ${total} mots, attendu ${minWords}-${maxWords}`);
  const sumDur = chapters.reduce((n, c) => n + (c.durationS ?? 0), 0);
  if (Math.abs(sumDur - seconds) > 3) errs.push(`somme des durationS ${sumDur.toFixed(1)} s, attendu ${seconds} s`);
  if (chapters.length) {
    if (trim(chapters[0].narration)) errs.push("carte titre : le premier plan doit être muet");
    const last = chapters[chapters.length - 1];
    if (trim(last.narration)) errs.push("carte finale : le dernier plan doit être muet");
    const card = dedicationCardText(draft.recipientFirstName, draft.buyerFirstName);
    const cardBlob = `${last.visual} ${scenario.endCard || ""}`;
    if (!/Pour .+\. Avec amour/i.test(cardBlob)) errs.push(`carte finale absente (attendu « ${card} »)`);
  }
  if (spoken[0] && !/^il était une fois/i.test(stripVoiceTags(spoken[0].narration))) {
    errs.push("ouverture : la première ligne parlée doit commencer par « Il était une fois »");
  }
  const opening = spoken.slice(0, 2).map((c) => c.narration).join(" ");
  const hero = trim(draft.recipientFirstName);
  const buyer = trim(draft.buyerFirstName);
  if (hero && !opening.includes(hero)) errs.push(`prénom ${hero} absent des 2 premières lignes parlées`);
  if (buyer && !opening.includes(buyer)) errs.push(`prénom ${buyer} absent des 2 premières lignes parlées`);
  const lastSpoken = spoken[spoken.length - 1]?.narration || "";
  if (hero && !lastSpoken.includes(hero)) errs.push(`chute : le dernier texte parlé doit adresser ${hero}`);
  if (!/Joyeux Noël/i.test(lastSpoken)) errs.push("pas de chute « Joyeux Noël » dans la dernière ligne parlée");

  const allSpoken = spoken.map((c) => c.narration).join(" ");
  const tags = voiceTagsIn(allSpoken);
  if (tags.length < VOICE_TAG_MIN || tags.length > VOICE_TAG_MAX) {
    errs.push(`balises voix ${tags.length}, attendu ${VOICE_TAG_MIN}-${VOICE_TAG_MAX}`);
  }
  if (/\]\s*\[/.test(allSpoken)) errs.push("deux balises voix de suite");
  const bannedHit = [...BANNED_CARD_WORDS, ...BANNED_CARD_PHRASES].find((w) =>
    stripVoiceTags(allSpoken).toLowerCase().includes(w),
  );
  if (bannedHit) errs.push(`formule de carte de vœux interdite : ${bannedHit}`);

  let longSentences = 0;
  for (const c of spoken) {
    const d = c.durationS ?? 0;
    const cap = Math.floor((Math.max(d, 3.5) - 1) * WORDS_PER_SECOND);
    if (words(c.narration) > cap) errs.push(`plan ${c.heading}: ${words(c.narration)} mots > ${cap}`);
    for (const sentence of stripVoiceTags(c.narration).split(/[.!?…]+/)) {
      if (spokenWordCount(sentence) > SENTENCE_WORD_CAP) longSentences += 1;
    }
    if (/[0-9()\u{1F300}-\u{1FAFF}]/u.test(stripVoiceTags(c.narration))) {
      errs.push(`plan ${c.heading}: chiffre, parenthèse ou émoji`);
    }
    if (/\b(iel|le héros)\b/i.test(c.narration)) errs.push(`plan ${c.heading}: formule interdite`);
  }
  if (longSentences > 1) errs.push(`${longSentences} phrases de plus de ${SENTENCE_WORD_CAP} mots (une seule autorisée)`);
  for (const c of chapters) {
    const d = c.durationS ?? 0;
    if (d && (d < 3.5 || d > 8.5)) errs.push(`plan ${c.heading}: durationS ${d} hors 3,5-8,5`);
  }
  const momentFacts = funnelFacts(draft).filter((f) => f.slot === "personal" || f.slot === "humour" || f.slot === "peak");
  const spokenPlain = stripVoiceTags(allSpoken).toLowerCase();
  const usedFacts = momentFacts.filter((f) => {
    const tokens = f.value.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
    return tokens.length > 0 && tokens.some((t) => spokenPlain.includes(t.replace(/[.,;:!?]/g, "")));
  });
  const needed = Math.min(4, momentFacts.length);
  if (usedFacts.length < needed) errs.push(`moins de ${needed} moments tirés des réponses (4 à 5 attendus)`);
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
    inventedDetails: parsed.inventedDetails || undefined,
    endCard: parsed.endCard || undefined,
    generatedAt: new Date().toISOString(),
    model,
  };
}

/** Alias demandé par le brief : même fonction que buildScenario. */
export const buildLlmScenario = buildScenario;
