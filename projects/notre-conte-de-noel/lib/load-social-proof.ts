import { countDeliveredFilms } from "./orders.ts";
import { buildSocialProof, type SocialProof } from "./social-proof.ts";
import { listPublishedTestimonials } from "./testimonials.ts";

export async function loadSocialProof(): Promise<SocialProof> {
  try {
    const [reviews, delivered] = await Promise.all([listPublishedTestimonials(), countDeliveredFilms()]);
    return buildSocialProof(reviews, delivered);
  } catch (error) {
    console.error("[social-proof] load", error);
    return buildSocialProof([], 0);
  }
}
