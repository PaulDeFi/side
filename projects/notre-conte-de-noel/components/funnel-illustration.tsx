"use client";

import { useState } from "react";
import { NaturalFitImg } from "@/components/natural-fit-img";
import { ILLUSTRATION_MANIFEST } from "@/lib/illustration-manifest";
import type { FunnelStep } from "@/lib/funnel";

export function FunnelIllustration({ step }: { step: FunnelStep }) {
  const item = ILLUSTRATION_MANIFEST.funnel[step];
  const [broken, setBroken] = useState(false);
  if (!item?.src || broken) return null;
  const width = item.width ?? 512;
  const height = item.height ?? 512;
  return (
    <div className="mb-5 overflow-hidden rounded-[32px] bg-muted" data-testid="funnel-illustration">
      <NaturalFitImg
        src={item.src}
        alt={item.alt}
        width={width}
        height={height}
        maxCssPx={width}
        sizes={`(min-width: 768px) ${width}px, 100vw`}
        className="mx-auto block object-contain"
        testId="funnel-illustration-img"
        onError={() => setBroken(true)}
        key={item.src}
      />
    </div>
  );
}
