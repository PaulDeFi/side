"use client";

import { useState } from "react";
import { chipId, chipImageSrc } from "@/lib/chip-id";

const IDLE =
  "min-h-11 overflow-hidden rounded-[24px] border border-border bg-card p-2 text-left active:scale-[0.99]";
const ON =
  "min-h-11 overflow-hidden rounded-[24px] border-2 border-primary bg-card p-2 text-left text-foreground";

function customTestId(step: string): string {
  if (step === "lieu-detail") return "input-lieu-detail";
  if (step === "histoire-detail") return "input-histoire-detail";
  if (step === "rire-detail") return "input-rire-detail";
  if (step === "present-detail") return "input-present-detail";
  return "input-custom";
}

export function IllustratedChips({
  step,
  options,
  value,
  onPick,
  autre = false,
  onAutre,
}: {
  step: string;
  options: string[];
  value: string;
  onPick: (label: string) => void;
  autre?: boolean;
  onAutre?: (text: string) => void;
}) {
  const [broken, setBroken] = useState<Record<string, true>>({});
  const autreSelected = Boolean(autre && value && !options.includes(value));
  const labels = autre ? [...options, "Autre"] : options;

  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-3" data-testid={`chips-${step}`}>
        {labels.map((label) => {
          const id = chipId(label);
          const selected = label === "Autre" ? autreSelected : value === label;
          const src = chipImageSrc(step, id);
          return (
            <button
              key={`${id}-${label}`}
              type="button"
              data-testid={`chip-${label}`}
              data-option={id}
              className={selected ? ON : IDLE}
              onClick={() => {
                if (label === "Autre") {
                  onAutre?.(autreSelected ? value : "Autre");
                  return;
                }
                onPick(label);
              }}
            >
              <span className="relative block aspect-[4/3] overflow-hidden rounded-[20px] bg-muted">
                {!broken[src] ? (
                  <img
                    src={src}
                    alt=""
                    className="h-full w-full object-cover"
                    data-testid={`chip-img-${id}`}
                    onError={() => setBroken((prev) => ({ ...prev, [src]: true }))}
                  />
                ) : (
                  <span
                    data-testid={`chip-fallback-${id}`}
                    className="flex h-full w-full items-end justify-start p-3 font-serif text-3xl text-primary/40"
                    aria-hidden
                  >
                    {label.slice(0, 1)}
                  </span>
                )}
              </span>
              <span className="mt-2 block px-0.5 text-left text-sm font-medium leading-snug">{label}</span>
            </button>
          );
        })}
      </div>
      {autre && autreSelected ? (
        <input
          data-testid={customTestId(step)}
          className="mt-4 min-h-11 w-full rounded-2xl border border-border bg-card px-4 py-2 text-base"
          value={value === "Autre" ? "" : value}
          placeholder="En quelques mots, si vous voulez"
          onChange={(e) => onAutre?.(e.target.value.trim() ? e.target.value : "Autre")}
        />
      ) : null}
    </>
  );
}
