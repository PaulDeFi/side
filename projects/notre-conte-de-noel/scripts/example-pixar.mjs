#!/usr/bin/env node
// Paire d'exemple pour la landing : photo libre de droits -> même couple en 3D style Pixar.
//
//   GEMINI_API_KEY=... node scripts/example-pixar.mjs --photo couple.jpg --id couple-g \
//     --names "Awa et Julien" [--scene "devant un sapin, guirlandes dorées"] [--crop-x 290]
//
// Écrit public/examples/<id>-photo.webp et <id>-pixar.webp (768×1024, comme les autres paires).
// Modèle : Nano Banana Pro (gemini-3-pro-image-preview), le même que le site.

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const a = Object.fromEntries(
  process.argv.slice(2).reduce((acc, v, i, arr) => (v.startsWith("--") ? [...acc, [v.slice(2), arr[i + 1]]] : acc), []),
);
const key = process.env.GEMINI_API_KEY;
const fal = process.env.FAL_KEY;
if (!a.photo || !a.id || !(key || fal)) {
  console.error("Usage : GEMINI_API_KEY=... node scripts/example-pixar.mjs --photo couple.jpg --id couple-g --names \"Awa et Julien\"");
  process.exit(2);
}
const model = process.env.GEMINI_IMAGE_MODEL || "gemini-3-pro-image-preview";
const outDir = path.resolve("public/examples");
const tmp = mkdtempSync(path.join(tmpdir(), "pixar-"));

// 1. Photo recadrée en 3:4, 768×1024.
// --crop-x : bord gauche du recadrage 3:4, en pixels de la photo source (sinon centré).
const crop = "scale=768:1024:force_original_aspect_ratio=increase,crop=768:1024";
const firstCrop = a["crop-x"] ? `crop=ih*3/4:ih:${a["crop-x"]}:0,${crop}` : crop;
ffmpeg(["-i", a.photo, "-vf", firstCrop, path.join(tmp, "ref.jpg")]);
ffmpeg(["-i", a.photo, "-vf", firstCrop, "-quality", "82", path.join(outDir, `${a.id}-photo.webp`)]);

// 2. Même cadrage, même tenue, en personnages 3D.
const prompt = [
  "Transforme cette photo en image d'un film d'animation de Noël, animation 3D style Pixar, CGI chaleureux, peau subsurface, éclairage cinéma. Pas d'aquarelle, pas de 2D plat, pas de photoréalisme.",
  "Préserve l'identité de chaque personne : forme du visage, nez, sourcils, barbe ou absence de barbe, cheveux (couleur, texture, coupe), couleur de peau exacte, âge, lunettes si présentes, vêtements. Même pose, même cadrage, même nombre de personnes. Ce sont les mêmes personnes, pas des visages génériques.",
  a.names ? `Personnages : ${a.names}.` : "",
  `Décor : ${a.scene || "intérieur de Noël chaleureux, sapin et guirlandes dorées floues derrière eux"}.`,
  "Format portrait 3:4. Aucun texte, aucune marque déposée.",
].filter(Boolean).join(" ");

const ref = readFileSync(path.join(tmp, "ref.jpg"));
const image = key ? await viaGemini(ref).catch((e) => (fal ? console.warn(`${e.message} : bascule sur fal`) : fail(e.message))) : null;
const png = image || (await viaFal(ref));
const raw = path.join(tmp, "pixar.png");
writeFileSync(raw, png);
ffmpeg(["-i", raw, "-vf", crop, "-quality", "82", path.join(outDir, `${a.id}-pixar.webp`)]);
console.log(`OK : public/examples/${a.id}-photo.webp et ${a.id}-pixar.webp (${image ? model : "fal-ai/nano-banana-pro/edit"})`);

async function viaGemini(ref) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: "image/jpeg", data: ref.toString("base64") } }] }],
      generationConfig: { responseModalities: ["IMAGE", "TEXT"], imageConfig: { aspectRatio: "3:4" } },
    }),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}`);
  const part = (await res.json()).candidates?.[0]?.content?.parts?.find((p) => p.inlineData || p.inline_data);
  if (!part) throw new Error("Gemini n'a pas renvoyé d'image");
  return Buffer.from((part.inlineData || part.inline_data).data, "base64");
}

async function viaFal(ref) {
  if (!fal) fail("Pas de FAL_KEY pour le secours.");
  const res = await fetch("https://fal.run/fal-ai/nano-banana-pro/edit", {
    method: "POST",
    headers: { Authorization: `Key ${fal}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt,
      image_urls: [`data:image/jpeg;base64,${ref.toString("base64")}`],
      aspect_ratio: "3:4",
      num_images: 1,
      output_format: "png",
    }),
  });
  if (!res.ok) fail(`fal ${res.status} : ${(await res.text()).slice(0, 300)}`);
  const url = (await res.json()).images?.[0]?.url;
  if (!url) fail("fal n'a pas renvoyé d'image");
  return Buffer.from(await (await fetch(url)).arrayBuffer());
}

function fail(msg) {
  console.error(msg);
  process.exit(1);
}

function ffmpeg(args) {
  const r = spawnSync("ffmpeg", ["-loglevel", "error", "-y", ...args], { encoding: "utf8" });
  if (r.status !== 0) {
    console.error(r.stderr);
    process.exit(1);
  }
}
