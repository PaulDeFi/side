/** Trois paires photo → personnage, comme chez Joshua. Les 3 couples de Paul iront ici. */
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
  { id: "soon", name: "Bientôt" },
];
