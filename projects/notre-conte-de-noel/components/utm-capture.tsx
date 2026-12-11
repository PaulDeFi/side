"use client";

import { useEffect } from "react";
import { UTM_STORAGE_KEY } from "@/lib/funnel";
import { hasUtm, parseUtm } from "@/lib/utm";

export function UtmCapture() {
  useEffect(() => {
    const incoming = parseUtm(window.location.search);
    if (!hasUtm(incoming)) return;
    window.localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(incoming));
  }, []);
  return null;
}
