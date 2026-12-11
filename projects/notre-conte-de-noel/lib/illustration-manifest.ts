import type { FunnelStep } from "./funnel.ts";

export type IllustrationSlot = { src: string; alt: string };

export const ILLUSTRATION_MANIFEST: {
  source: string;
  carousel: ({ id: string } & IllustrationSlot)[];
  funnel: Partial<Record<FunnelStep, IllustrationSlot>>;
} = {
  source: "assets/funnel-illustrations",
  carousel: [
    { id: "living-room", src: "/illustrations/carousel-living-room.webp", alt: "Une famille regarde son film de Noël sur la télé" },
    { id: "couple", src: "/illustrations/carousel-couple.webp", alt: "Un couple de personnages 3D, soir de Noël" },
    { id: "family", src: "/illustrations/carousel-family.webp", alt: "Une famille marche dans un village enneigé" },
    { id: "kids", src: "/illustrations/carousel-kids.webp", alt: "Deux enfants ouvrent un cadeau magique" },
    { id: "dog", src: "/illustrations/carousel-dog.webp", alt: "Un chien et des enfants près de la cheminée" },
    { id: "grandparents", src: "/illustrations/carousel-grandparents.webp", alt: "Grands-parents et petit-enfant cuisinent" },
    { id: "snow", src: "/illustrations/carousel-snow.webp", alt: "Un chalet de Noël sous la neige" },
    { id: "friends", src: "/illustrations/carousel-friends.webp", alt: "Deux amis sur un balcon, neige et lumières" },
  ],
  funnel: {
    destinataire: { src: "/illustrations/funnel-destinataire.webp", alt: "Pour qui est le film" },
    occasion: { src: "/illustrations/funnel-occasion.webp", alt: "L'occasion du cadeau" },
    univers: { src: "/illustrations/funnel-univers.webp", alt: "L'univers du conte" },
    lieu: { src: "/illustrations/funnel-lieu.webp", alt: "Le lieu de l'histoire" },
    histoire: { src: "/illustrations/funnel-histoire.webp", alt: "Comment tout a commencé" },
    photo: { src: "/illustrations/funnel-photo.webp", alt: "Une photo devient un personnage" },
    figures: { src: "/illustrations/funnel-figures.webp", alt: "Les personnages du film" },
    portraits: { src: "/illustrations/funnel-portraits.webp", alt: "Le portrait du héros" },
    email: { src: "/illustrations/funnel-email.webp", alt: "L'affiche arrive par e-mail" },
  },
};
