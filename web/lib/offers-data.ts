export type OfferLevel =
  | "Collège (6ème à 3ème)"
  | "Lycée (2nde à Terminale)"
  | "Université / Supérieur";

export type OfferBadge = "recommended" | "new";

export interface Offer {
  id: number;
  name: string;
  verified: boolean;
  badge: OfferBadge;
  subjects: string[];
  level: OfferLevel;
  location: string;
  description: string;
  price: string;
  image: string;
  profileImage: string;
  rating: number;
  reviewCount: number;
}

export const OFFER_SUBJECTS = [
  "Mathématiques",
  "Français",
  "Anglais",
  "Physique-Chimie",
  "SVT",
  "Philosophie",
];

export const OFFER_LEVELS: OfferLevel[] = [
  "Collège (6ème à 3ème)",
  "Lycée (2nde à Terminale)",
  "Université / Supérieur",
];

export const OFFER_BADGES: { value: OfferBadge; label: string }[] = [
  { value: "recommended", label: "Recommandé" },
  { value: "new", label: "Nouveauté" },
];

export const MOCK_OFFERS: Offer[] = [
  {
    id: 1,
    name: "Emmanuel SOSSOU",
    verified: true,
    badge: "recommended",
    subjects: ["Mathématiques", "Physique-Chimie"],
    level: "Lycée (2nde à Terminale)",
    location: "Cotonou Centre",
    description:
      "Recherche un répétiteur pour consolider les bases en algèbre, fonctions et probabilités avant les devoirs.",
    price: "3500F/heure",
    image: "/images/teacher4.jpg",
    profileImage: "/images/hero/tutor.jpg",
    rating: 5,
    reviewCount: 135,
  },
  {
    id: 2,
    name: "Amina DIALLO",
    verified: true,
    badge: "new",
    subjects: ["Mathématiques", "Français"],
    level: "Lycée (2nde à Terminale)",
    location: "Abomey-Calavi",
    description:
      "Besoin d'un accompagnement en mathématiques et en rédaction pour préparer les évaluations du trimestre.",
    price: "4000F/heure",
    image: "/images/teacher2.jpg",
    profileImage: "/images/profil.jpg",
    rating: 4.8,
    reviewCount: 42,
  },
  {
    id: 3,
    name: "Kossi MENSAH",
    verified: false,
    badge: "recommended",
    subjects: ["Mathématiques", "SVT"],
    level: "Lycée (2nde à Terminale)",
    location: "Porto-Novo",
    description:
      "Recherche un suivi régulier en sciences avec des exercices corrigés et une méthode de travail claire.",
    price: "5000F/heure",
    image: "/images/teacher1.png",
    profileImage: "/images/avatar.png",
    rating: 4.9,
    reviewCount: 88,
  },
  {
    id: 4,
    name: "Ruth ADJAHO",
    verified: true,
    badge: "new",
    subjects: ["Mathématiques", "Philosophie"],
    level: "Lycée (2nde à Terminale)",
    location: "Parakou",
    description:
      "Recherche un répétiteur patient pour travailler la logique, la méthodologie et les dissertations.",
    price: "3200F/heure",
    image: "/images/blog_4.jpg",
    profileImage: "/images/profil.jpg",
    rating: 4.7,
    reviewCount: 31,
  },
  {
    id: 5,
    name: "Gisèle TCHA",
    verified: true,
    badge: "recommended",
    subjects: ["Mathématiques", "Anglais"],
    level: "Lycée (2nde à Terminale)",
    location: "Cotonou",
    description:
      "Besoin de revoir les bases en calcul, géométrie et résolution de problèmes avec un rythme adapté.",
    price: "3800F/heure",
    image: "/images/blog_5.jpg",
    profileImage: "/images/hero/tutor.jpg",
    rating: 5,
    reviewCount: 76,
  },
  {
    id: 6,
    name: "Micheline KOUASSI",
    verified: false,
    badge: "new",
    subjects: ["Mathématiques", "Physique-Chimie"],
    level: "Lycée (2nde à Terminale)",
    location: "Lokossa",
    description:
      "Besoin d'un suivi sérieux en équations, statistiques et physique avec exercices pratiques chaque semaine.",
    price: "4700F/heure",
    image: "/images/teacher3.png",
    profileImage: "/images/avatar.png",
    rating: 4.6,
    reviewCount: 19,
  },
  {
    id: 7,
    name: "Aristide FASSI",
    verified: true,
    badge: "new",
    subjects: ["Anglais"],
    level: "Université / Supérieur",
    location: "Godomey",
    description:
      "Recherche un répétiteur pour améliorer la conversation, la grammaire et la préparation aux tests.",
    price: "3600F/heure",
    image: "/images/blog_6.jpg",
    profileImage: "/images/profil.jpg",
    rating: 4.9,
    reviewCount: 57,
  },
  {
    id: 8,
    name: "Serge BOCO",
    verified: false,
    badge: "recommended",
    subjects: ["Philosophie"],
    level: "Lycée (2nde à Terminale)",
    location: "Ouidah",
    description:
      "Recherche un accompagnement pour structurer les idées et mieux traiter les sujets de philosophie.",
    price: "4500F/heure",
    image: "/images/blog_7.jpg",
    profileImage: "/images/hero/tutor.jpg",
    rating: 4.8,
    reviewCount: 64,
  },
  {
    id: 9,
    name: "Claire ADANDE",
    verified: false,
    badge: "new",
    subjects: ["Français"],
    level: "Collège (6ème à 3ème)",
    location: "Calavi",
    description:
      "Besoin d'un soutien en lecture, orthographe et rédaction pour progresser avec confiance.",
    price: "3000F/heure",
    image: "/images/blog_8.jpg",
    profileImage: "/images/avatar.png",
    rating: 4.5,
    reviewCount: 12,
  },
  {
    id: 10,
    name: "Patrick HOUNDE",
    verified: true,
    badge: "recommended",
    subjects: ["Mathématiques", "SVT"],
    level: "Université / Supérieur",
    location: "Cotonou",
    description:
      "Recherche un répétiteur pour un programme intensif avec objectifs précis et suivi hebdomadaire.",
    price: "5500F/heure",
    image: "/images/blog_9.jpg",
    profileImage: "/images/profil.jpg",
    rating: 5,
    reviewCount: 103,
  },
  {
    id: 11,
    name: "Nadia TOSSOU",
    verified: false,
    badge: "new",
    subjects: ["Anglais", "Français"],
    level: "Lycée (2nde à Terminale)",
    location: "Akpakpa",
    description:
      "Recherche un accompagnement pour préparer les examens et améliorer la compréhension de texte.",
    price: "3900F/heure",
    image: "/images/hero/tutor.jpg",
    profileImage: "/images/hero/tutor.jpg",
    rating: 4.7,
    reviewCount: 28,
  },
  {
    id: 12,
    name: "Yannick AVLESSI",
    verified: true,
    badge: "recommended",
    subjects: ["Physique-Chimie"],
    level: "Collège (6ème à 3ème)",
    location: "Porto-Novo",
    description:
      "Besoin d'un répétiteur pour reprendre les notions difficiles et préparer les interrogations.",
    price: "4200F/heure",
    image: "/images/hero/img3.jpg",
    profileImage: "/images/profil.jpg",
    rating: 4.9,
    reviewCount: 46,
  },
  {
    id: 13,
    name: "Odile GBAGUIDI",
    verified: true,
    badge: "new",
    subjects: ["SVT", "Français"],
    level: "Collège (6ème à 3ème)",
    location: "Bohicon",
    description:
      "Recherche une répétitrice pour aider mon enfant à mémoriser les cours et mieux organiser ses révisions.",
    price: "3300F/heure",
    image: "/images/hero/img1.jpg",
    profileImage: "/images/avatar.png",
    rating: 4.6,
    reviewCount: 22,
  },
  {
    id: 14,
    name: "Marc ADJOVI",
    verified: false,
    badge: "recommended",
    subjects: ["Anglais", "Philosophie"],
    level: "Université / Supérieur",
    location: "Cotonou Akpakpa",
    description:
      "Besoin d'un coach pour travailler l'expression orale en anglais et la présentation d'exposés.",
    price: "6000F/heure",
    image: "/images/hero/img2.jpg",
    profileImage: "/images/profil.jpg",
    rating: 4.8,
    reviewCount: 74,
  },
  {
    id: 15,
    name: "Carine ZINSOU",
    verified: true,
    badge: "new",
    subjects: ["Physique-Chimie", "Mathématiques"],
    level: "Lycée (2nde à Terminale)",
    location: "Ouidah",
    description:
      "Recherche un accompagnement intensif avant le BAC avec correction d'anciens sujets et rappels de cours.",
    price: "5200F/heure",
    image: "/images/hero/img4.jpg",
    profileImage: "/images/hero/tutor.jpg",
    rating: 5,
    reviewCount: 91,
  },
];
