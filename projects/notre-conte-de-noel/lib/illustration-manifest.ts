import type { FunnelStep } from "./funnel.ts";

export type IllustrationSlot = { src: string; alt: string; width?: number; height?: number };

export const ILLUSTRATION_MANIFEST: {
  source: string;
  carousel: ({ id: string } & IllustrationSlot)[];
  funnel: Partial<Record<FunnelStep, IllustrationSlot>>;
} = {
  source: "docs/funnel-images",
  carousel: [
    { id: "01-couple-cafe", src: "/funnel/home/carousel-01-couple-cafe.webp", alt: "Un couple partage un chocolat chaud dans un café" },
    { id: "02-diner-famille", src: "/funnel/home/carousel-02-diner-famille.webp", alt: "Un dîner de Noël en famille" },
    { id: "03-chien-dragon", src: "/funnel/home/carousel-03-chien-dragon.webp", alt: "Un chiot et un petit dragon devenus amis" },
    { id: "04-feu-de-camp", src: "/funnel/home/carousel-04-feu-de-camp.webp", alt: "Un feu de camp et une guitare sous les étoiles" },
    { id: "05-baiser-neige", src: "/funnel/home/carousel-05-baiser-neige.webp", alt: "Un baiser dans une rue enneigée" },
    { id: "06-enfants-animaux", src: "/funnel/home/carousel-06-enfants-animaux.webp", alt: "Des enfants qui dansent avec des animaux magiques" },
    { id: "07-plage-coucher", src: "/funnel/home/carousel-07-plage-coucher.webp", alt: "Un couple au coucher du soleil sur la plage" },
    { id: "08-grands-parents-fenetre", src: "/funnel/home/carousel-08-grands-parents-fenetre.webp", alt: "Des grands-parents à la fenêtre d'un chalet" },
    { id: "09-chiots-cheminee", src: "/funnel/home/carousel-09-chiots-cheminee.webp", alt: "Des chiots près de la cheminée" },
    { id: "10-grands-parents-luge", src: "/funnel/home/carousel-10-grands-parents-luge.webp", alt: "Un grand-père tire ses petits-enfants en luge" },
    { id: "11-parents-marche", src: "/funnel/home/carousel-11-parents-marche.webp", alt: "Des parents au marché de Noël" },
    { id: "12-sapin-famille", src: "/funnel/home/carousel-12-sapin-famille.webp", alt: "Une famille qui pose l'étoile sur le sapin" },
  ],
  funnel: {
    chanson: { src: "/funnel/chanson/oui.webp", alt: "Un couple qui chante près du piano", width: 512, height: 512 },
    livre: { src: "/funnel/livre/oui.webp", alt: "Des enfants qui lisent un livre de conte illustré", width: 512, height: 512 },
  },
};
