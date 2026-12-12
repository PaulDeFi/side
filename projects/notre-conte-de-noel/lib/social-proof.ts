import type { Testimonial } from "./testimonials.ts";

export const MIN_REVIEWS_FOR_RATING = 3;
export const MIN_DELIVERED_FOR_COUNTER = 10;
export const DELIVERED_TIERS = [10, 50, 100, 250, 500, 1000] as const;
export const FALLBACK_PROOF = "Aperçu gratuit · Satisfait ou on refait le film";

export type SocialProof = {
  deliveredCount: number;
  deliveredLabel: string | null;
  fallbackLabel: string;
  publishedCount: number;
  showRating: boolean;
  average: number | null;
  averageLabel: string | null;
  reviewCountLabel: string | null;
  avatars: { id: string; firstName: string; photoUrl: string }[];
  quotes: PublicQuote[];
};

export type PublicQuote = {
  id: string;
  firstName: string;
  city: string | null;
  rating: number;
  body: string;
  photoUrl: string | null;
};

export function deliveredFilmLabel(count: number): string | null {
  if (!Number.isFinite(count) || count < MIN_DELIVERED_FOR_COUNTER) return null;
  let tier: (typeof DELIVERED_TIERS)[number] = 10;
  for (const next of DELIVERED_TIERS) {
    if (count >= next) tier = next;
  }
  return `Plus de ${tier} films réalisés`;
}

export function averageRating(reviews: Pick<Testimonial, "rating">[]): number | null {
  if (reviews.length < MIN_REVIEWS_FOR_RATING) return null;
  const sum = reviews.reduce((acc, item) => acc + item.rating, 0);
  return Math.round((sum / reviews.length) * 10) / 10;
}

export function formatAverage(value: number): string {
  return value.toFixed(1).replace(".", ",");
}

export function testerPhotoUrl(review: Pick<Testimonial, "photoPath" | "consent" | "published">): string | null {
  if (!review.published || !review.consent || !review.photoPath) return null;
  return `/api/photos?path=${encodeURIComponent(review.photoPath)}`;
}

export function buildSocialProof(reviews: Testimonial[], deliveredCount: number): SocialProof {
  const published = reviews.filter((item) => item.published);
  const average = averageRating(published);
  const avatars = published
    .map((item) => {
      const photoUrl = testerPhotoUrl(item);
      if (!photoUrl) return null;
      return { id: item.id, firstName: item.firstName, photoUrl };
    })
    .filter((item): item is { id: string; firstName: string; photoUrl: string } => Boolean(item));

  const quotes: PublicQuote[] = published.map((item) => ({
    id: item.id,
    firstName: item.firstName,
    city: item.city,
    rating: item.rating,
    body: item.body,
    photoUrl: testerPhotoUrl(item),
  }));

  return {
    deliveredCount,
    deliveredLabel: deliveredFilmLabel(deliveredCount),
    fallbackLabel: FALLBACK_PROOF,
    publishedCount: published.length,
    showRating: average !== null,
    average,
    averageLabel: average === null ? null : formatAverage(average),
    reviewCountLabel: average === null ? null : `${published.length} avis clients`,
    avatars,
    quotes,
  };
}
