export const CHECK_DELAY_MS = 3500;

export type VisibilityFix = {
  readonly title: string;
  readonly detail: string;
};

export type VisibilityReport = {
  readonly host: string;
  readonly score: number;
  readonly grade: "C";
  readonly summary: string;
  readonly fixes: readonly VisibilityFix[];
};

const fixes: readonly VisibilityFix[] = [
  {
    title: "Le produit doit exister en HTML",
    detail:
      "HTML simple, dans la page renvoyée par le serveur. Les modèles ignorent le JavaScript. Si le texte n’arrive qu’après le script, l’IA voit une page vide.",
  },
  {
    title: "Ouvrir robots.txt aux robots des IA",
    detail:
      "GPTBot, ClaudeBot, PerplexityBot et Google-Extended doivent pouvoir lire le site. Un blocage ici empêche la citation.",
  },
  {
    title: "Publier sitemap.xml et un llms.txt",
    detail: "Le sitemap liste les pages. Le llms.txt nomme l’entreprise et pointe les pages utiles.",
  },
  {
    title: "Un titre et un seul H1",
    detail: "Le titre et le H1 disent qui est l’entreprise, dans quelle ville, et ce qu’elle fait.",
  },
  {
    title: "Ajouter un schema Organization",
    detail: "Nom, adresse, téléphone et liens sameAs, dans le HTML, pour que l’entité soit lisible.",
  },
  {
    title: "Une seule entité",
    detail:
      "Un domaine, pas une série de sous-domaines. Répéter le même nom, la même adresse et les mêmes liens partout.",
  },
];

export function visibilityReport(host: string): VisibilityReport {
  return {
    host,
    score: 62,
    grade: "C",
    summary:
      "Base fragile. Ce site est en JavaScript, et l’IA doit voir du HTML. Plusieurs signaux manquent pour être cité.",
    fixes,
  };
}

export function checkerHref(website: string): string {
  return `/check?site=${encodeURIComponent(website)}`;
}

export function readSiteQuery(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" ? raw : "";
}

export function formatCheckVisit(site: string, at: Date): string {
  return `check visit site=${site || "none"} at=${at.toISOString()}`;
}

export function readVisibilityResponse(
  status: number,
  body: unknown,
): { readonly ok: true; readonly report: VisibilityReport } | { readonly ok: false; readonly message: string } {
  if (status !== 200) {
    return { ok: false, message: readError(body) };
  }
  if (!isReport(body)) {
    return { ok: false, message: "Le check n’a pas abouti." };
  }
  return { ok: true, report: body };
}

function readError(body: unknown): string {
  if (typeof body === "object" && body !== null && "error" in body && typeof body.error === "string") {
    return body.error;
  }
  return "Le check n’a pas abouti.";
}

function isReport(body: unknown): body is VisibilityReport {
  if (typeof body !== "object" || body === null) return false;
  if (!("host" in body) || typeof body.host !== "string" || body.host.length > 253) return false;
  if (!/^[a-z0-9.-]+$/.test(body.host)) return false;
  if (!("score" in body) || body.score !== 62) return false;
  if (!("grade" in body) || body.grade !== "C") return false;
  if (!("summary" in body) || typeof body.summary !== "string") return false;
  if (!("fixes" in body) || !Array.isArray(body.fixes)) return false;
  return body.fixes.every(
    (fix) =>
      typeof fix === "object" &&
      fix !== null &&
      "title" in fix &&
      typeof fix.title === "string" &&
      "detail" in fix &&
      typeof fix.detail === "string",
  );
}
