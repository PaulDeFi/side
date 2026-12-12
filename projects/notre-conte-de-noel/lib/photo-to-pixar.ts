/** Paires photo → personnage publiées. Seulement celles qui existent. */
export type PhotoPixarPair = {
  id: string;
  name: string;
  photo?: string;
  film?: string;
};

export const PHOTO_TO_PIXAR_PAIRS: PhotoPixarPair[] = [
  {
    id: "lea",
    name: "Léa",
    photo: "/examples/example-lea-photo.jpg",
    film: "/examples/example-lea-3d.jpg",
  },
  {
    id: "paul",
    name: "Paul",
    photo: "/examples/example-paul-photo.jpg",
    film: "/examples/example-paul-3d.jpg",
  },
  {
    id: "couple-d",
    name: "Camille et Hugo",
    photo: "/examples/couple-D-photo.webp",
    film: "/examples/couple-D-pixar.webp",
  },
  {
    id: "couple-e",
    name: "Sylvie et Bernard",
    photo: "/examples/couple-E-photo.webp",
    film: "/examples/couple-E-pixar.webp",
  },
  {
    id: "couple-chloe-maxime",
    name: "Chloé et Maxime",
    photo: "/examples/couple-chloe-maxime-photo.webp",
    film: "/examples/couple-chloe-maxime-pixar.webp",
  },
  {
    id: "couple-maya-kevin",
    name: "Maya et Kévin, avec Lina",
    photo: "/examples/couple-maya-kevin-photo.webp",
    film: "/examples/couple-maya-kevin-pixar.webp",
  },
  {
    id: "couple-clara-louis",
    name: "Clara et Louis, avec Biscuit",
    photo: "/examples/couple-clara-louis-photo.webp",
    film: "/examples/couple-clara-louis-pixar.webp",
  },
];
