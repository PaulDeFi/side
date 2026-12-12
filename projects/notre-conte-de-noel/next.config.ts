import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
const scriptEval = isDev ? " 'unsafe-eval'" : "";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${scriptEval} 'wasm-unsafe-eval' https://challenges.cloudflare.com https://js.stripe.com https://connect.facebook.net`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.facebook.com https://*.facebook.com https://*.fbcdn.net https://*.supabase.co",
  "font-src 'self'",
  "media-src 'self' blob: data: https://*.supabase.co",
  "connect-src 'self' https://challenges.cloudflare.com https://api.stripe.com https://www.facebook.com https://graph.facebook.com https://connect.facebook.net https://*.supabase.co",
  "frame-src https://challenges.cloudflare.com https://js.stripe.com https://hooks.stripe.com https://www.facebook.com",
  "frame-ancestors 'none'",
  "worker-src 'self' blob:",
  "base-uri 'self'",
  "form-action 'self' https://checkout.stripe.com",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const showAllRecipients =
  process.env.NEXT_PUBLIC_SHOW_ALL_RECIPIENTS === "1" ||
  process.env.NEXT_PUBLIC_SHOW_ALL_RECIPIENTS === "true";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // CI e2e uses `next dev`. The default bottom-left issues badge sits on the
  // cookie banner and intercepts Playwright clicks until the test times out.
  devIndicators: process.env.CI ? false : { position: "top-right" },
  serverExternalPackages: ["ffmpeg-static"],
  outputFileTracingIncludes: {
    "/*": ["./fonts/**/*"],
  },
  outputFileTracingExcludes: {
    "/*": ["**/ffmpeg-static/**"],
  },
  transpilePackages: ["heic2any", "@mediapipe/tasks-vision"],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    if (showAllRecipients) return [];
    return [
      { source: "/offrir-a-enfants", destination: "/offrir-a-couple", permanent: true },
      { source: "/offrir-a-maman", destination: "/offrir-a-couple", permanent: true },
      { source: "/offrir-a-grands-parents", destination: "/offrir-a-couple", permanent: true },
    ];
  },
};

export default nextConfig;
