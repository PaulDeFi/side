import type { Order, Scenario } from "../orders.ts";
import { titleFromDraft } from "../funnel.ts";
import { PROVIDERS } from "./providers.ts";

function phonetic(name: string): string {
  return name.trim();
}

export async function buildFallbackScenario(order: Order): Promise<Scenario> {
  if (process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY) {
    try {
      return await buildLlmScenario(order);
    } catch (error) {
      console.error("LLM scenario failed, using fallback", error);
    }
  }
  const draft = order.draft;
  const title = titleFromDraft(draft);
  const who = draft.recipientFirstName || "le héros";
  return {
    title: `${title} — un conte de Noël`,
    synopsis: `${who} traverse une veille de Noël tissée des souvenirs envoyés par ${draft.buyerFirstName || "un proche"}.`,
    chapters: [
      {
        heading: "Les noms au générique",
        narration: `Il était une fois ${title}. Cette histoire n'appartient qu'à vous.`,
        visual: "Affiche du conte, neige lente, titre calligraphié.",
      },
      {
        heading: "Le souvenir",
        narration: draft.originStory || "Le jour où vos chemins se sont croisés.",
        visual: "Scène d'hiver douce, personnages de conte, pas de marque déposée.",
      },
      {
        heading: "Le rire",
        narration: draft.funnyMemory || "Ce détail absurde que vous racontez encore.",
        visual: "Intérieur chaud, lumières de sapin, geste comique léger.",
      },
      {
        heading: "Ce qu'il ne faut pas oublier",
        narration: draft.mustInclude || "Un objet, un lieu, une phrase.",
        visual: "Gros plan de l'objet ou du lieu décrit.",
      },
      {
        heading: "La dédicace",
        narration: draft.letterText || `Pour ${who}, ce réveillon.`,
        visual: "Ciel étoilé, générique : film généré par IA, usage privé.",
      },
    ],
    phoneticNames: [draft.buyerFirstName, draft.recipientFirstName, draft.recipientSecondName]
      .map(phonetic)
      .filter(Boolean),
    generatedAt: new Date().toISOString(),
    model: "fallback-template",
  };
}

async function buildLlmScenario(order: Order): Promise<Scenario> {
  const provider = PROVIDERS.llm;
  const prompt = `Écris un scénario de conte de Noël en français, JSON strict, sans style Disney/Pixar nommé.
Titre court, 4 ou 5 chapitres (heading, narration, visual). Prononciation des prénoms.
Si le destinataire est un enfant, dire « l'enfant », jamais « iel ».
Données : ${JSON.stringify({ draft: order.draft, duration: order.duration })}`;

  if (provider === "openai" && process.env.OPENAI_API_KEY) {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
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
  const res = await fetch("https://api.anthropic.com/v1/messages", {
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
    chapters: parsed.chapters,
    phoneticNames: parsed.phoneticNames || [],
    generatedAt: new Date().toISOString(),
    model,
  };
}
