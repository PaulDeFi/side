/** Espace insécable avant ? ! : ; (typographie française). Évite le « ? » orphelin sur iPhone. */
export function nbspFr(value: string): string {
  return value
    .replace(/ ([?!:;])/g, "\u00a0$1")
    .replace(/([^\s\u00a0:/])([?!])(?=\s|$)/g, "$1\u00a0$2");
}
