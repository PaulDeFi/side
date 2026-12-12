"use client";

import { funnelCharacters, type Draft, type PortraitRole } from "@/lib/funnel";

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
      <p className="text-sm text-muted-foreground">Attribuez chaque visage à un personnage. Vous pouvez en laisser un de côté.</p>
      {faces.map((face, index) => (
        <article key={face.id} className="rounded-[28px] border border-border bg-card p-3" data-testid={`who-face-${index}`}>
          <img src={face.src} alt="" className="aspect-[3/4] max-h-[42vh] w-full rounded-2xl object-cover object-center" />
          {face.warning ? <p className="mt-2 text-sm text-primary">{face.warning}</p> : null}
          <div className="mt-3 grid gap-2">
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
                  {person.name}
                </button>
              );
            })}
          </div>
        </article>
      ))}
    </fieldset>
  );
}
