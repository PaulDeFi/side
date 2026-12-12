import { de } from "./fr.ts";
import type { Draft } from "./funnel.ts";
import { titleFromDraft } from "./funnel.ts";

export type StoryPreview = {
  opening: string;
  chapters: string[];
  model: string;
};

export function templateStoryPreview(draft: Draft): StoryPreview {
  const who = draft.recipientFirstName.trim() || "le héros";
  const place = draft.place.trim() || "la maison";
  const laugh = draft.funnyMemory.trim() || "ce détail absurde";
  const must = draft.mustInclude.trim() && draft.mustInclude !== "surprise" ? draft.mustInclude : "ce qu'il ne faut pas oublier";
  const companion = draft.companion.trim() && draft.companion !== "Aucun" ? draft.companion : "";
  const universe = draft.universe.trim() && draft.universe !== "Surprise" ? draft.universe : "";
  const opening = companion
    ? `Il était une fois ${who}, ${companion.toLowerCase()} sous le bras, et une veille de Noël qui n'appartient qu'à vous.`
    : `Il était une fois ${who}, un réveillon, et une histoire que personne d'autre ne raconte comme vous.`;
  const chapters = [
    universe ? `Le monde ${de(universe.toLowerCase())}` : `Le premier soir ${de(titleFromDraft(draft))}`,
    `Là-bas, ${place.toLowerCase()}`,
    laugh.charAt(0).toUpperCase() + laugh.slice(1),
    draft.present.trim() || "Ce qui vous définit aujourd'hui",
    must.charAt(0).toUpperCase() + must.slice(1),
    "La dernière phrase avant d'éteindre",
  ].slice(0, 6);
  while (chapters.length < 6) chapters.push(`Chapitre ${chapters.length + 1}`);
  return { opening, chapters, model: "fallback-template" };
}

export async function generateStoryPreview(draft: Draft): Promise<StoryPreview> {
  const fallback = templateStoryPreview(draft);
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return fallback;
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-haiku-4-5-20251001",
        max_tokens: 600,
        messages: [
          {
            role: "user",
            content: `Écris en français un début de conte de Noël (1 ou 2 phrases, commence par « Il était une fois ») et exactement 6 titres de chapitres, JSON strict : {"opening":"...","chapters":["..."]}.
Pas de marque déposée. Données : ${JSON.stringify({
              destinataire: draft.recipient,
              prenoms: [draft.recipientFirstName, draft.recipientSecondName, draft.buyerFirstName],
              lieu: draft.place,
              histoire: draft.originStory,
              rire: draft.funnyMemory,
              essentiel: draft.mustInclude,
              univers: draft.universe,
              doudou: draft.companion,
              animal: draft.petName,
            })}`,
          },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Anthropic ${res.status}`);
    const json = (await res.json()) as { content?: { text?: string }[] };
    const text = json.content?.[0]?.text || "";
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start < 0 || end <= start) throw new Error("JSON chapitres manquant");
    const parsed = JSON.parse(text.slice(start, end + 1)) as { opening?: string; chapters?: string[] };
    const chapters = (parsed.chapters || []).map((c) => String(c).trim()).filter(Boolean).slice(0, 6);
    while (chapters.length < 6) chapters.push(fallback.chapters[chapters.length]);
    const opening = String(parsed.opening || fallback.opening).trim();
    if (!opening.toLowerCase().startsWith("il était une fois")) {
      return { opening: fallback.opening, chapters, model: "claude-normalized" };
    }
    return { opening, chapters, model: "claude" };
  } catch (error) {
    console.error("[chapters] fallback gabarit", error);
    return fallback;
  }
}
