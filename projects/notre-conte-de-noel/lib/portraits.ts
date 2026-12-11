import type { Draft, PortraitRole } from "./funnel.ts";

export function applyPortrait(
  portraits: Draft["portraits"],
  role: PortraitRole,
  src: string,
): Draft["portraits"] {
  return { ...portraits, [role]: src };
}
