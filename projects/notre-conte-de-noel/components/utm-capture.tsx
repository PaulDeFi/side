"use client";

import { useEffect } from "react";
import { UTM_STORAGE_KEY } from "@/lib/funnel";
import {
  cookieValue,
  hasUtm,
  mergeUtm,
  parseUtm,
  readStoredAttribution,
  serializeAttrCookie,
} from "@/lib/utm";

export function persistClientAttribution(): void {
  const incoming = parseUtm(window.location.search);
  const existing = readStoredAttribution(
    window.localStorage.getItem(UTM_STORAGE_KEY),
    document.cookie,
  );
  const merged = mergeUtm(
    mergeUtm(existing, incoming),
    {
      fbp: cookieValue(document.cookie, "_fbp"),
      fbc: cookieValue(document.cookie, "_fbc"),
    },
  );
  if (!hasUtm(merged)) return;
  window.localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
  document.cookie = serializeAttrCookie(merged, window.location.protocol === "https:");
}

export function UtmCapture() {
  useEffect(() => {
    persistClientAttribution();
    const t = window.setTimeout(persistClientAttribution, 800);
    return () => window.clearTimeout(t);
  }, []);
  return null;
}
