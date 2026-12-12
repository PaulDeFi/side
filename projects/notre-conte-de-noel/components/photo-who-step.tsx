"use client";

import { NaturalFitImg } from "@/components/natural-fit-img";
import { FACE_CROP_EDGE, FACE_DISPLAY_CSS } from "@/lib/faces";
import { funnelCharacters, funnelTone, type Draft, type PortraitRole } from "@/lib/funnel";

function personLabel(draft: Draft, role: PortraitRole, name: string): string {
  if (funnelTone(draft.recipient) !== "couple") return name;
  if (role === "buyer") return name ? `Vous (${name})` : "Vous";
  if (role === "recipient") return name ? `Votre conjoint(e) (${name})` : "Votre conjoint(e)";
  return name;
}

export function PhotoWhoStep({
  draft,
  onAssign,
}: {
  draft: Draft;
  onAssign: (role: PortraitRole, faceId: string) => void;
}) {
  const characters = funnelCharacters({
    ...draft,
    recipientFirstName: draft.recipientFirstName.trim() || "Le héros",
  });
  const faces = draft.photoFaces || [];

  return (
    <fieldset className="space-y-4">
      <h1 className="font-serif text-[1.85rem] leading-tight sm:text-4xl">Qui est qui ?</h1>
      <p className="text-sm text-muted-foreground">
        Touchez le visage, puis le prénom. Un visage de trop peut rester de côté.
      </p>
      <div className="flex flex-wrap justify-center gap-4" data-testid="who-faces">
        {faces.map((face, index) => (
          <article
            key={face.id}
            className="flex w-[min(100%,11rem)] flex-col items-center rounded-[28px] border border-border bg-card p-3"
            data-testid={`who-face-${index}`}
          >
            <NaturalFitImg
              src={face.src}
              alt=""
              width={FACE_CROP_EDGE}
              height={FACE_CROP_EDGE}
              maxCssPx={FACE_DISPLAY_CSS}
              sizes={`${FACE_DISPLAY_CSS}px`}
              round
              className="rounded-full object-cover object-center"
            />
            {face.warning ? <p className="mt-2 text-center text-sm text-primary">{face.warning}</p> : null}
            <div className="mt-3 grid w-full gap-2">
              {characters.map((person) => {
                const on = draft.photoAssign?.[person.role] === face.id;
                return (
                  <button
                    key={person.role}
                    type="button"
                    data-testid={`who-assign-${person.role}-${index}`}
                    className={`min-h-11 rounded-full border px-4 text-sm ${on ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
                    onClick={() => onAssign(person.role, face.id)}
                  >
                    {personLabel(draft, person.role, person.name)}
                  </button>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </fieldset>
  );
}
