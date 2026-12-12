import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

/** Onest ExtraBold (OFL), la police de titre du site. Absente de l'image Vercel. */
export const POSTER_FONT_PATH = fileURLToPath(new URL("../fonts/Onest-ExtraBold.ttf", import.meta.url));

export function posterFontLoaded(): boolean {
  return existsSync(POSTER_FONT_PATH);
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
  if (!posterFontLoaded()) {
    throw new Error("Police Onest introuvable (fonts/Onest-ExtraBold.ttf).");
  }
  const alphaAttr = alpha < 1 ? ` alpha="${Math.round(alpha * 100)}%"` : "";
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}"${alphaAttr}>${pangoEscape(text)}</span>`,
      font: "Onest",
      fontfile: POSTER_FONT_PATH,
      rgba: true,
      dpi,
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { buffer: data, width: info.width ?? 0, height: info.height ?? 0 };
}
