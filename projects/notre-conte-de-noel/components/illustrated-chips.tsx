"use client";

import { useEffect, useRef, useState } from "react";
import { chipId, funnelImageIfPresent, isPlainChipStep, isTextOnlyChip } from "@/lib/chip-id";
import { splitChips, type FunnelTone } from "@/lib/funnel";

const TILE_IDLE =
  "min-h-11 overflow-hidden rounded-[24px] border border-border bg-card p-2 text-left active:scale-[0.99]";
const TILE_ON =
  "min-h-11 overflow-hidden rounded-[24px] border-2 border-primary bg-card p-2 text-left text-foreground";
const TEXT_IDLE =
  "min-h-11 rounded-full border border-primary/35 bg-muted px-4 py-2 text-left text-sm font-medium text-foreground";
const TEXT_ON =
  "min-h-11 rounded-full border-2 border-primary bg-primary px-4 py-2 text-left text-sm font-medium text-primary-foreground";

function customTestId(step: string): string {
  if (step === "lieu-detail") return "input-lieu-detail";
  if (step === "histoire-detail") return "input-histoire-detail";
  if (step === "rire-detail") return "input-rire-detail";
  if (step === "rire-what") return "input-rire-what";
  if (step === "present-detail") return "input-present-detail";
  if (step === "essentiel") return "input-essentiel";
  return "input-custom";
}

export function IllustratedChips({
  step,
  options,
  value,
  onPick,
  autre = false,
  onAutre,
  multiple = false,
  plus = false,
  imageStep,
  tone = null,
  context = null,
  plain = false,
}: {
  step: string;
  options: string[];
  value: string;
  onPick: (label: string) => void;
  autre?: boolean;
  onAutre?: (text: string) => void;
  multiple?: boolean;
  plus?: boolean;
  imageStep?: string;
  tone?: FunnelTone | null;
  context?: string | null;
  plain?: boolean;
}) {
  const [broken, setBroken] = useState<Record<string, true>>({});
  const autreInput = useRef<HTMLInputElement | null>(null);
  const selected = multiple ? splitChips(value) : value ? [value] : [];
  const known = new Set(options);
  const custom = selected.find((item) => item !== "Autre" && !known.has(item));
  const autreSelected = Boolean(autre && (selected.includes("Autre") || custom));
  const labels = autre ? [...options, "Autre"] : options;
  const forcePlain = plain || isPlainChipStep(imageStep || step);

  function srcFor(label: string, id: string): string | null {
    if (forcePlain || broken[id] || isTextOnlyChip(id, label)) return null;
    return funnelImageIfPresent(imageStep || step, id, { label, tone, context });
  }

  const tiles = labels.filter((label) => Boolean(srcFor(label, chipId(label))));
  const texts = labels.filter((label) => !srcFor(label, chipId(label)));

  function chosen(label: string): boolean {
    if (label === "Autre") return autreSelected;
    return selected.includes(label);
  }

  function pick(label: string) {
    if (label === "Autre") {
      onAutre?.(autreSelected ? "" : custom || "Autre");
      return;
    }
    onPick(label);
  }

  useEffect(() => {
    if (!autreSelected) return;
    autreInput.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    window.setTimeout(() => {
      document.querySelector("[data-testid='funnel-next']")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, 50);
  }, [autreSelected]);

  function textButton(label: string) {
    const id = chipId(label);
    const on = chosen(label);
    return (
      <button
        key={`${id}-${label}`}
        type="button"
        data-testid={`chip-${label}`}
        data-option={id}
        data-chip="text"
        className={on ? TEXT_ON : TEXT_IDLE}
        onClick={() => pick(label)}
      >
        {label}
      </button>
    );
  }

  function tileButton(label: string) {
    const id = chipId(label);
    const src = srcFor(label, id);
    const on = chosen(label);
    if (!src) return null;
    return (
      <button
        key={`${id}-${label}`}
        type="button"
        data-testid={`chip-${label}`}
        data-option={id}
        className={on ? TILE_ON : TILE_IDLE}
        onClick={() => pick(label)}
      >
        <span className="relative block aspect-[4/3] overflow-hidden rounded-[20px] bg-muted">
          <img
            src={src}
            alt=""
            className="h-full w-full object-cover"
            data-testid={`chip-img-${id}`}
            onError={() => setBroken((prev) => ({ ...prev, [id]: true }))}
          />
          {plus ? (
            <span
              className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-primary text-lg font-extrabold text-primary-foreground"
              aria-hidden
            >
              +
            </span>
          ) : null}
        </span>
        <span className="mt-2 block px-0.5 text-left text-sm font-medium leading-snug">{label}</span>
      </button>
    );
  }

  return (
    <>
      <div data-testid={`chips-${step}`}>
        {tiles.length ? (
          <div className="mt-6 grid grid-cols-2 gap-3">{tiles.map((label) => tileButton(label))}</div>
        ) : null}
        {texts.length ? (
          <div className={`flex flex-wrap gap-2 ${tiles.length ? "mt-3" : "mt-6"}`}>{texts.map((label) => textButton(label))}</div>
        ) : null}
      </div>
      {autre && autreSelected ? (
        <input
          ref={autreInput}
          data-testid={customTestId(step)}
          className="mt-4 min-h-11 w-full rounded-2xl border border-border bg-card px-4 py-2 text-base"
          value={custom || ""}
          placeholder="En quelques mots, si vous voulez"
          onChange={(e) => onAutre?.(e.target.value.trim() ? e.target.value : "Autre")}
        />
      ) : null}
    </>
  );
}
