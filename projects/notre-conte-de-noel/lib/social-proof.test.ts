import assert from "node:assert/strict";
import test from "node:test";
import {
  FALLBACK_PROOF,
  averageRating,
  buildSocialProof,
  deliveredFilmLabel,
  testerPhotoUrl,
} from "./social-proof.ts";
import type { Testimonial } from "./testimonials.ts";

function review(partial: Partial<Testimonial> & Pick<Testimonial, "id" | "rating">): Testimonial {
  return {
    firstName: "Léa",
    city: null,
    body: "Nous avons regardé le film toute la famille.",
    photoPath: null,
    consent: false,
    published: true,
    createdAt: "2026-12-11T00:00:00.000Z",
    updatedAt: "2026-12-11T00:00:00.000Z",
    ...partial,
  };
}

test("le compteur de films ne s'affiche qu'à partir de 10, par palier inférieur", () => {
  assert.equal(deliveredFilmLabel(0), null);
  assert.equal(deliveredFilmLabel(9), null);
  assert.equal(deliveredFilmLabel(10), "Plus de 10 films réalisés");
  assert.equal(deliveredFilmLabel(49), "Plus de 10 films réalisés");
  assert.equal(deliveredFilmLabel(50), "Plus de 50 films réalisés");
  assert.equal(deliveredFilmLabel(99), "Plus de 50 films réalisés");
  assert.equal(deliveredFilmLabel(100), "Plus de 100 films réalisés");
  assert.equal(deliveredFilmLabel(249), "Plus de 100 films réalisés");
  assert.equal(deliveredFilmLabel(250), "Plus de 250 films réalisés");
  assert.equal(deliveredFilmLabel(500), "Plus de 500 films réalisés");
  assert.equal(deliveredFilmLabel(999), "Plus de 500 films réalisés");
  assert.equal(deliveredFilmLabel(1000), "Plus de 1000 films réalisés");
  assert.equal(deliveredFilmLabel(2500), "Plus de 1000 films réalisés");
});

test("la note n'apparaît qu'à partir de 3 avis publiés", () => {
  assert.equal(averageRating([review({ id: "1", rating: 5 }), review({ id: "2", rating: 4 })]), null);
  assert.equal(
    averageRating([review({ id: "1", rating: 5 }), review({ id: "2", rating: 5 }), review({ id: "3", rating: 4 })]),
    4.7,
  );
});

test("un avatar n'existe que si photo + consentement + publié", () => {
  assert.equal(testerPhotoUrl(review({ id: "1", rating: 5, photoPath: "a.jpg", consent: false })), null);
  assert.equal(testerPhotoUrl(review({ id: "1", rating: 5, photoPath: "a.jpg", consent: true, published: false })), null);
  assert.equal(testerPhotoUrl(review({ id: "1", rating: 5, consent: true })), null);
  assert.equal(
    testerPhotoUrl(review({ id: "1", rating: 5, photoPath: "testers/a.jpg", consent: true, published: true })),
    "/api/photos?path=testers%2Fa.jpg",
  );
});

test("sans assez d'avis ni de films, le bloc reprend le texte de repli, pas un compteur", () => {
  const proof = buildSocialProof(
    [
      review({ id: "1", rating: 5, published: true }),
      review({ id: "2", rating: 5, published: false }),
    ],
    4,
  );
  assert.equal(proof.deliveredLabel, null);
  assert.equal(proof.fallbackLabel, FALLBACK_PROOF);
  assert.equal(proof.showRating, false);
  assert.equal(proof.reviewCountLabel, null);
  assert.equal(proof.avatars.length, 0);
  assert.equal(proof.quotes.length, 1);
});

test("avec 3 avis publiés, la home affiche note et nombre, jamais un avis non publié", () => {
  const proof = buildSocialProof(
    [
      review({ id: "1", rating: 5, firstName: "Léa", published: true, consent: true, photoPath: "a.jpg" }),
      review({ id: "2", rating: 4, firstName: "Marc", published: true }),
      review({ id: "3", rating: 5, firstName: "Inès", published: true }),
      review({ id: "4", rating: 1, firstName: "Secret", published: false, consent: true, photoPath: "no.jpg" }),
    ],
    12,
  );
  assert.equal(proof.deliveredLabel, "Plus de 10 films réalisés");
  assert.equal(proof.showRating, true);
  assert.equal(proof.averageLabel, "4,7");
  assert.equal(proof.reviewCountLabel, "3 avis clients");
  assert.equal(proof.avatars.length, 1);
  assert.equal(proof.avatars[0]?.firstName, "Léa");
  assert.equal(proof.quotes.length, 3);
  assert.equal(
    proof.quotes.some((item) => item.firstName === "Secret"),
    false,
  );
});
