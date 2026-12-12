import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

/** Onest ExtraBold (OFL), la police de titre du site. Absente de l'image Vercel. */
export const POSTER_FONT_PATH = fileURLToPath(new URL("../fonts/Onest-ExtraBold.ttf", import.meta.url));

/** Next bundle `import.meta.url` vers `.next/server/…` : le TTF n'est plus à côté. */
export function resolvePosterFont(): string {
  const fromCwd = path.join(process.cwd(), "fonts", "Onest-ExtraBold.ttf");
  if (existsSync(fromCwd)) return fromCwd;
  return POSTER_FONT_PATH;
}

export function posterFontLoaded(): boolean {
  return existsSync(resolvePosterFont());
}

function pangoEscape(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export async function renderPosterText(
  text: string,
  dpi: number,
  color: string,
  alpha = 1,
): Promise<{ buffer: Buffer; width: number; height: number }> {
  const fontfile = resolvePosterFont();
  if (!existsSync(fontfile)) {
    throw new Error(`Police Onest introuvable (${fontfile}).`);
  }
  const alphaAttr = alpha < 1 ? ` alpha="${Math.round(alpha * 100)}%"` : "";
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}"${alphaAttr}>${pangoEscape(text)}</span>`,
      font: "Onest",
      fontfile,
      rgba: true,
      dpi,
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { buffer: data, width: info.width ?? 0, height: info.height ?? 0 };
}
