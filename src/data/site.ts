import { Product, Technology, Fiber, Application, Article } from "@/types";

export const site = {
  name: "CANAVEDA",
  tagline: "Inspired by Nature, Made for Life.",
  description:
    "Canaveda is a natural-fiber research and development company creating next-generation materials, textiles, food ingredients and finished products from hemp and regenerative natural fibers including nettle, banana and linen.",
  shortDescription:
    "Natural Fiber Research & Development company building proprietary materials, textiles, food ingredients and finished products from regenerative fibers.",
  email: "contact@canaveda.com",
  address: "Address available upon request",
  phone: "",
  socials: {
    linkedin: "https://www.linkedin.com/",
    instagram: "https://www.instagram.com/",
    youtube: "https://www.youtube.com/",
  },
};

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Natural Fibers", href: "/natural-fibers" },
  { label: "Technology & IP", href: "/technology" },
  { label: "Products", href: "/products" },
  { label: "Applications", href: "/applications" },
  { label: "R&D Lab", href: "/rd-lab" },
  { label: "Commercialization", href: "/commercialization" },
  { label: "Partnerships", href: "/partnerships" },
  { label: "News", href: "/news" },
  { label: "Contact", href: "/contact" },
];

export const fibers: Fiber[] = [
  {
    slug: "hemp",
    name: "Hemp",
    short: "Primary R&D platform for advanced textiles, biomaterials, composites and food ingredients.",
    description:
      "Hemp is Canaveda's primary research and development platform. Its versatility supports advanced textiles, biomaterials, composites and food ingredients, enabling a wide range of natural-fiber solutions designed for performance and responsible sourcing.",
    image: "https://images.unsplash.com/photo-1603909223429-69bb7101f420?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "nettle",
    name: "Nettle",
    short: "High-strength natural fibers for yarns, textiles and technical applications.",
    description:
      "Nettle is explored for its naturally strong bast fibers, offering promising potential for yarns, textiles and selected technical applications. Canaveda studies nettle as part of a diversified natural-fiber platform.",
    image: "https://images.unsplash.com/photo-1446292532430-3e76f6ab6444?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "banana",
    name: "Banana",
    short: "Banana-based fibers and blends for textiles, nonwovens and composite materials.",
    description:
      "Banana fiber presents an opportunity to valorize agricultural by-products into useful material inputs. Canaveda develops banana-based fibers and blends for textiles, nonwovens and composite material concepts.",
    image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "linen",
    name: "Linen",
    short: "Linen-based fiber blends and applications for refined, durable natural textiles.",
    description:
      "Linen, derived from flax, brings breathability, durability and a refined hand feel. Canaveda explores linen-based blends and applications to expand the performance and aesthetic range of natural-fiber materials.",
    image: "https://images.unsplash.com/photo-1528459061998-56fd57ad86e3?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "other-natural-fibers",
    name: "Other Natural Fibers",
    short: "Expanding through fiber blending, material engineering and application-specific development.",
    description:
      "Beyond its core platforms, Canaveda investigates other regenerative natural fibers. Through blending, material engineering and application-specific development, the platform remains adaptable to new opportunities and partner needs.",
    image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80",
  },
];
