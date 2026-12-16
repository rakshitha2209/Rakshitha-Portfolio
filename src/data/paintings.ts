/**
 * Your paintings. Drop the image files into /public/paintings/ and update the
 * fields below. width/height are the image's real pixel size (used to reserve
 * space and avoid layout shift).
 *
 * Each painting sits on the back of a flip card. `cover` is the on-theme image
 * shown on the front before a visitor turns the card over.
 * `title` and `year` are optional: without a title the card shows "No. 01" etc.
 */
export type Painting = {
  src: string;
  cover: string;
  medium: string;
  alt: string;
  width: number;
  height: number;
  title?: string;
  year?: string;
};

export const paintings: Painting[] = [
  {
    src: '/paintings/painting-1.jpeg',
    cover: '/paintings/painting-1.jpg',
    medium: 'Acrylic on canvas',
    alt: 'A deity with a serene blue face and closed eyes, wearing a tall, ornate gold crown set with a ruby and a white tilak on the forehead, with large gold ear ornaments, framed by garlands of white, red and yellow flowers against a violet sky.',
    width: 1200,
    height: 1600,
  },
  {
    src: '/paintings/painting-2.jpeg',
    cover: '/paintings/painting-2.jpg',
    medium: 'Acrylic on canvas',
    alt: 'A serene, blue-faced figure with eyes closed and long dark hair streaked with red, a third eye and three lines across the forehead, a red earring with a tassel and a string of rudraksha beads, against a fiery orange and red background.',
    width: 963,
    height: 1283,
  },
  {
    src: '/paintings/painting-3.jpeg',
    cover: '/paintings/painting-3.jpg',
    medium: 'Acrylic on canvas',
    alt: 'A blue figure wearing a peacock-feather crown reclines peacefully on the coils of a great serpent, under a canopy of hooded serpent heads, with a ringed sun and orange clouds above and rippling water below.',
    width: 830,
    height: 1280,
  },
];

/** "Painting 1" when there's no title */
export const paintingName = (p: Painting, i: number) => p.title ?? `Painting ${i + 1}`;
/** "Acrylic on canvas · 2025", or just the medium when there's no year */
export const paintingMeta = (p: Painting) => [p.medium, p.year].filter(Boolean).join(' · ');
