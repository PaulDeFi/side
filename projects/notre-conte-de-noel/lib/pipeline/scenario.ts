import type { Draft } from "../funnel.ts";
import { titleFromDraft } from "../funnel.ts";
import type { Order, Scenario } from "../orders.ts";
import { DURATIONS } from "../pricing.ts";
import { allowPaidPipeline, PROVIDERS } from "./providers.ts";

/** Mots par seconde de voix off française, à coller à la durée de l'offre. */
export const WORDS_PER_SECOND = 2.5;

export const STRUCTURE_SLOTS = ["hook", "names", "personal", "humour", "peak", "ending"] as const;
export type StructureSlot = (typeof STRUCTURE_SLOTS)[number];

export function wordBudget(seconds: number): number {
  return Math.round(seconds * WORDS_PER_SECOND);
}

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
    "Film privé, français, tutoiement possible si les prénoms le permettent.",
    "Animation 3D style Pixar dans les visuels, jamais le nom d'une marque dans le texte.",
    "Si l'enfant est destinataire : dire « l'enfant », jamais « iel ».",
    `Ambiance : ${mood}`,
  ].join("\n");
}

export function structureSlotGuide(): string {
  return [
    "STRUCTURE (un slot = un chapitre, dans cet ordre)",
    "- hook : une image, pas un résumé. 1–2 phrases.",
    "- names : les prénoms fournis, au générique. Aucun autre nom.",
    "- personal : uniquement les détails du parcours (lieu, origine, années, lien). Case vide = slot sauté.",
    "- humour : uniquement le souvenir drôle écrit. Pas d'anecdote inventée.",
    "- peak : sentiment, cadeau, ou « à ne pas oublier » — seulement s'ils sont remplis.",
    "- ending : dédicace si elle existe, sinon une clôture sans nouveau fait.",
  ].join("\n");
}

export function scenarioPrompt(order: Order): string {
  const seconds = DURATIONS[order.duration].seconds;
  const budget = wordBudget(seconds);
  const facts = funnelFacts(order.draft);
  const factLines =
    facts.map((fact) => `- [${fact.slot}] ${fact.label} : ${fact.value}`).join("\n") ||
    "- (aucune réponse factuelle hors prénoms vides)";
  return [
    toneBrief(order.draft),
    "",
    structureSlotGuide(),
    "",
    `BUDGET DE MOTS : ${budget} mots de narration au total, pour ${seconds} secondes (≈ ${WORDS_PER_SECOND} mots/s).`,
    "Répartir le budget : hook 10 %, names 10 %, personal 25 %, humour 20 %, peak 20 %, ending 15 %. Sauter un slot vide et reporter ses mots sur peak puis ending.",
    "",
    "FAITS AUTORISÉS (parcours uniquement — n'invente jamais un souvenir, un lieu, un métier, une date, un objet)",
    factLines,
    "",
    "Réponds en JSON strict : { title, synopsis, chapters: [{ heading, narration, visual, slot }], phoneticNames }.",
    "4 à 6 chapitres. visual = consigne de plan, sans texte à l'écran.",
    `Titre suggéré d'après les prénoms : ${titleFromDraft(order.draft)}.`,
  ].join("\n");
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

/** Le gabarit de secours n'est jamais livré : retry LLM, puis blocage revue humaine. */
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
  let lastError = "";
  for (let i = 1; i <= attempts; i++) {
    try {
      const scenario = await buildLlmScenario(order, opts?.fetchImpl);
      if (isDeliverableScenario(scenario)) return { scenario, attempts: i };
      lastError = "JSON scénario incomplet";
    } catch (error) {
      lastError = error instanceof Error ? error.message : "erreur LLM";
      console.error(`[scenario] tentative ${i}/${attempts}`, error);
    }
  }
  return {
    attempts,
    blockedReason: `Scénario LLM en échec après ${attempts} essais (${lastError}). Revue manuelle — le gabarit de secours n'est pas livré.`,
  };
}

/** @deprecated Le gabarit n'est plus attaché à une commande. Gardé pour les tests de faits. */
export async function buildFallbackScenario(order: Order): Promise<Scenario> {
  const built = await buildScenario(order);
  if (built.scenario) return built.scenario;
  throw new Error(built.blockedReason || "Scénario refusé.");
}

async function buildLlmScenario(order: Order, fetchImpl: typeof fetch = fetch): Promise<Scenario> {
  const provider = PROVIDERS.llm;
  const prompt = scenarioPrompt(order);

  if (provider === "openai" && process.env.OPENAI_API_KEY) {
    const res = await fetchImpl("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      }),
    });
    if (!res.ok) throw new Error(`OpenAI ${res.status}`);
    const json = (await res.json()) as { choices: { message: { content: string } }[] };
    return parseScenario(json.choices[0].message.content, "openai");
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
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}`);
  const json = (await res.json()) as { content: { type: string; text: string }[] };
  const text = json.content.find((c) => c.type === "text")?.text || "{}";
  return parseScenario(text, "anthropic");
}

function parseScenario(text: string, model: string): Scenario {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  const parsed = JSON.parse(text.slice(start, end + 1)) as Partial<Scenario>;
  if (!parsed.title || !parsed.chapters?.length) throw new Error("JSON scénario incomplet");
  return {
    title: parsed.title,
    synopsis: parsed.synopsis || "",
    chapters: parsed.chapters.map(({ heading, narration, visual }) => ({ heading, narration, visual })),
    phoneticNames: parsed.phoneticNames || [],
    generatedAt: new Date().toISOString(),
    model,
  };
}
