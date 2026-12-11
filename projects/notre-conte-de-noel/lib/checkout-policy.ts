export type CheckoutMode = "stripe" | "mock" | "unavailable";

export function checkoutMode(env: NodeJS.ProcessEnv = process.env): CheckoutMode {
  if (env.STRIPE_SECRET_KEY) return "stripe";
  if (env.NODE_ENV === "production") return "unavailable";
  return "mock";
}
