"use client";

import { useEffect, useState } from "react";
import { CONSENT_STORAGE_KEY } from "@/lib/funnel";
import { marketingAllowed, parseCookieChoice } from "@/lib/consent";

export function MetaPixel() {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    function sync() {
      setAllowed(marketingAllowed(parseCookieChoice(window.localStorage.getItem(CONSENT_STORAGE_KEY))));
    }
    sync();
    window.addEventListener("ncdn-consent", sync);
    return () => window.removeEventListener("ncdn-consent", sync);
  }, []);

  useEffect(() => {
    if (!allowed || !pixelId) return;
    const w = window as Window & { fbq?: (...args: unknown[]) => void };
    if (w.fbq) return;
    const script = document.createElement("script");
    script.innerHTML = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`;
    document.head.appendChild(script);
  }, [allowed, pixelId]);

  return null;
}
