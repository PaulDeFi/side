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
    name: "Couple D",
    photo: "/examples/couple-D-photo.webp",
    film: "/examples/couple-D-pixar.webp",
  },
  {
    id: "couple-e",
    name: "Couple E",
    photo: "/examples/couple-E-photo.webp",
    film: "/examples/couple-E-pixar.webp",
  },
  {
    id: "couple-f",
    name: "Couple F",
    photo: "/examples/couple-F-photo.webp",
    film: "/examples/couple-F-pixar.webp",
  },
];
