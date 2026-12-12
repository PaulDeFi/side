/** Espace insécable avant ? ! : ; (typographie française). */
export function nbspFr(value: string): string {
  return value.replace(/ ([?!:;])/g, "\u00a0$1");
}
