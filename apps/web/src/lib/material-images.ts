export interface MaterialImage {
  src: string;
  alt: string;
}

export const fallbackMaterialImage: MaterialImage = {
  src: "/materials/flax.webp",
  alt: "Natural fibre crop in warm evening light",
};

export const materialImages: Record<string, MaterialImage> = {
  hemp: {
    src: "/materials/hemp.webp",
    alt: "Hemp plants silhouetted against a low evening sun",
  },
  nettle: {
    src: "/materials/nettle.webp",
    alt: "Serrated green nettle leaves viewed from above",
  },
  flax: {
    src: "/materials/flax.webp",
    alt: "Pale blue flax flowers among green stems",
  },
  banana: {
    src: "/materials/banana.webp",
    alt: "Sunlight falling across broad banana leaves",
  },
  cotton: {
    src: "/materials/cotton.webp",
    alt: "A ripe cotton boll opening on the plant",
  },
  wool: {
    src: "/materials/wool.webp",
    alt: "A woolly sheep in soft outdoor light",
  },
};
