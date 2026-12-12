"use client";

import { useState } from "react";
import { ILLUSTRATION_MANIFEST } from "@/lib/illustration-manifest";
import type { FunnelStep } from "@/lib/funnel";

export function FunnelIllustration({ step }: { step: FunnelStep }) {
  const item = ILLUSTRATION_MANIFEST.funnel[step];
  const [broken, setBroken] = useState(false);
  if (!item?.src || broken) return null;
  return (
    <div className="mb-5 overflow-hidden rounded-[32px] bg-muted" data-testid="funnel-illustration">
      <img
        src={item.src}
        alt={item.alt}
        className="aspect-[4/3] w-full object-cover"
        onError={() => setBroken(true)}
      />
    </div>
  );
}
