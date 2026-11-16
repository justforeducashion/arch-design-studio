export type Project = {
  number: string;
  category: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  imageSource?: string;
};

export const projects: Project[] = [
  {
    number: "01",
    category: "ARCHITECTURE",
    title: "Institutional Building",
    description: "Illustrative sample of public-facing institutional architecture. Project details pending.",
    image: "/images/projects/institutional-building.png",
    alt: "Modern institutional building with a stone facade and landscaped entrance",
  },
  {
    number: "02",
    category: "ARCHITECTURE",
    title: "Residential Architecture",
    description: "Illustrative sample of contemporary residential design. Project details pending.",
    image: "/images/projects/residential-architecture.jpg",
    alt: "Contemporary apartment building with repeating balconies and windows",
    imageSource: "https://unsplash.com/photos/modern-apartment-building-exterior-with-numerous-windows-and-balconies-lC2Atn-fmow",
  },
  {
    number: "03",
    category: "CIVIL ENGINEERING",
    title: "Civil Engineering",
    description: "Illustrative sample showing structural engineering during construction. Project details pending.",
    image: "/images/projects/civil-engineering.png",
    alt: "Concrete structural frame under construction with a tower crane",
  },
  {
    number: "04",
    category: "PUBLIC WORKS",
    title: "Road Infrastructure",
    description: "Illustrative sample of a completed road and bridge corridor. Project details pending.",
    image: "/images/projects/road-infrastructure.png",
    alt: "New asphalt road running beside a concrete flyover and greenery",
  },
  {
    number: "05",
    category: "WATER INFRASTRUCTURE",
    title: "Water Infrastructure",
    description: "Illustrative sample of a municipal water treatment facility. Project details pending.",
    image: "/images/projects/water-infrastructure.jpg",
    alt: "Aerial view of two circular water treatment tanks",
    imageSource: "https://unsplash.com/photos/an-aerial-view-of-two-large-black-tanks-dbePDzNQFec",
  },
  {
    number: "06",
    category: "ARCHITECTURE",
    title: "Commercial Building",
    description: "Illustrative sample of contemporary commercial architecture. Project details pending.",
    image: "/images/projects/commercial-building.png",
    alt: "Contemporary glass and pale-stone commercial building",
  },
];
