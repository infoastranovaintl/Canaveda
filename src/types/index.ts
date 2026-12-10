export type Category = "Textiles" | "Materials" | "Food" | "Finished Products";

export type Product = {
  slug: string;
  name: string;
  category: Category;
  short: string;
  description: string;
  image: string;
  features: string[];
  applications: string[];
  relatedTech: string[];
};

export type Technology = {
  slug: string;
  name: string;
  short: string;
  description: string;
  image: string;
  icon: string;
  features: string[];
  applications: string[];
  relatedProducts: string[];
  researchContext: string;
};

export type Fiber = {
  slug: string;
  name: string;
  short: string;
  description: string;
  image: string;
};

export type Application = {
  slug: string;
  name: string;
  description: string;
  image: string;
  materials: string[];
  relatedTech: string[];
  uses: string[];
};

export type Article = {
  slug: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  image: string;
  content: string[];
};
