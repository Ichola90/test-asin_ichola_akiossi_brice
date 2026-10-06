export const parentUser = {
  name: "Koffi AGOSSOU",
  space: "Espace Parent",
  greetingName: "Koffi AGOSSOU",
  avatar: "/images/avatar.png",
};

export const parentStats = [
  {
    id: "active-requests",
    label: "Demandes actives",
    mobileLabel: "Demandes",
    value: "3",
    mobileValue: "3 actives",
    tone: "purple",
  },
  {
    id: "courses",
    label: "Cours en cours",
    mobileLabel: "Cours",
    value: "2 matières",
    mobileValue: "2 matières",
    tone: "green",
  },
  {
    id: "completed",
    label: "Séances terminées",
    value: "14",
    tone: "blue",
  },
];

export const plannedSessions = [
  {
    id: 1,
    title: "Mathématiques • Lionel (3ème)",
    teacher: "Grâce A.",
    date: "Mercredi 15 Janvier à 16:00 (1h30)",
    mobileDate: "Mer. 15 Janv. à 16:00 (1h30)",
    status: "Planifié",
    avatar: "/images/profil.jpg",
  },
  {
    id: 2,
    title: "Physique-Chimie • Lionel (3ème)",
    teacher: "Brice A.",
    date: "Samedi 18 Janvier à 10:00 (2h00)",
    mobileDate: "Mer. 15 Janv. à 16:00 (1h30)",
    status: "Confirmé",
    avatar: "/images/hero/tutor.jpg",
  },
];

export const notifications = [
  {
    id: 1,
    label: "Nouvelle assignation",
    time: "À l'instant",
    text: "Grâce A. a été assignée pour les cours de Mathématiques de Lionel.",
    action: "Voir le profil du répétiteur",
    tone: "purple",
  },
  {
    id: 2,
    label: "Validation requise",
    time: "Il y a 2h",
    text: "La séance de Physique du 10 Janvier avec Brice A. attend votre confirmation de présence.",
    action: "Confirmer maintenant",
    tone: "green",
  },
];

export const payments = [
  {
    id: 1,
    date: "02 Janvier 2026",
    label: "Recharge forfait 10 heures - Mathématiques",
    shortLabel: "Recharge forfait 10h",
    amount: "350,00 F",
    mobileAmount: "350,00 €",
  },
  {
    id: 2,
    date: "18 Décembre 2025",
    label: "Recharge forfait 8 heures - Physique",
    shortLabel: "Recharge forfait 8h",
    amount: "280,00 F",
    mobileAmount: "280,00 €",
  },
];

export type ParentRequestStatus = "pending" | "accepted";

export const parentRequests = [
  {
    id: 1,
    status: "pending" as ParentRequestStatus,
    title: "Soutien régulier en Français • Lionel (3ème)",
    mobileTitle: "Soutien Français • Lionel...",
    dateLabel: "Créé le 12 Janvier 2026",
    badge: "En attente d'attribution",
    mobileBadge: "En attente",
    details: [
      {
        label: "Fréquence souhaitée",
        mobileLabel: "Fréquence",
        value: "1h30 par semaine",
        mobileValue: "1h30 / semaine",
      },
      {
        label: "Disponibilités",
        mobileLabel: "Disponibilité",
        value: "Mercredi après-midi / Samedi matin",
        mobileValue: "Mercredi / Samedi",
      },
    ],
    description:
      "Lionel a besoin de renforcer sa méthodologie de rédaction pour l'épreuve du brevet des collèges à la fin de l'année scolaire.",
    mobileDescription:
      "Lionel a besoin de renforcer sa méthodologie de rédaction pour l'épreuve du brevet des collèges.",
  },
  {
    id: 2,
    status: "accepted" as ParentRequestStatus,
    title: "Cours Intensifs d'Anglais • Lionel (3ème)",
    mobileTitle: "Anglais Intensif • Lionel (3...",
    dateLabel: "Attribué le 05 Janvier 2026",
    badge: "Demande acceptée",
    mobileBadge: "Acceptée",
    details: [
      {
        label: "Répétiteur assigné",
        mobileLabel: "Répétiteur",
        value: "Yves A. (Certifié LEP)",
        mobileValue: "Yves A. (Certifié LEP)",
      },
      {
        label: "Planification",
        mobileLabel: "Planification",
        value: "Mardi à 18h00",
        mobileValue: "Mardi à 18h00",
      },
    ],
    description: "",
    mobileDescription: "",
  },
  {
    id: 3,
    status: "accepted" as ParentRequestStatus,
    title: "Remise à niveau en Mathématiques • Lionel (3ème)",
    mobileTitle: "Mathématiques • Lionel...",
    dateLabel: "Créé le 08 Janvier 2026",
    badge: "Demande acceptée",
    mobileBadge: "Acceptée",
    details: [
      {
        label: "Fréquence souhaitée",
        mobileLabel: "Fréquence",
        value: "2h par semaine",
        mobileValue: "2h / semaine",
      },
      {
        label: "Disponibilités",
        mobileLabel: "Disponibilité",
        value: "Lundi soir / Jeudi soir",
        mobileValue: "Lundi / Jeudi",
      },
    ],
    description:
      "Besoin d'un accompagnement progressif en calcul littéral, équations et géométrie.",
    mobileDescription:
      "Besoin d'un accompagnement progressif en calcul littéral et géométrie.",
  },
];

export const attendancePendingSession = {
  subject: "Mathématiques • Lionel (3ème)",
  teacher: "Grâce A.",
  desktopDate: "Mercredi 15 Janvier 2026 à 16:00",
  mobileDate: "Mercredi 15 Janv.",
  duration: "1h30",
  timeRange: "16:00 - 17:30",
  avatar: "/images/profil.jpg",
};

export const attendanceHistory = [
  {
    id: 1,
    date: "10 Janvier 2026",
    mobileDate: "10 Janv.",
    teacher: "Grâce A.",
    subject: "Mathématiques",
    mobileSubject: "Physique-Chimie • Lionel",
    duration: "1h30",
    status: "Validée",
    comment: "Excellent travail sur la géométrie.",
  },
  {
    id: 2,
    date: "08 Janvier 2026",
    mobileDate: "05 Janv.",
    teacher: "Brice A.",
    subject: "Physique-Chimie",
    mobileSubject: "Français • Lionel",
    duration: "2h00",
    status: "Validée",
    comment: "Lionel a bien progressé sur les calculs de force.",
  },
  {
    id: 3,
    date: "20 Décembre 2025",
    mobileDate: "20 Déc.",
    teacher: "Grâce A.",
    subject: "Mathématiques",
    mobileSubject: "Mathématiques • Lionel",
    duration: "1h30",
    status: "Expirée",
    comment: "Validation automatique après 72h.",
  },
];

export const parentSubscriptions = [
  {
    id: 1,
    teacher: "Yves A. (Certifié LEP)",
    desktopTeacher: "Grâce A.",
    subject: "Anglais Intensif • Lionel",
    desktopSubject: "Mathématiques • Lionel",
    avatar: "/images/profil.jpg",
    status: "Actif",
    hourlyRate: "35,00 € / heure",
    desktopHourlyRate: "12 000 F / heure",
    monthlyVolume: "10 heures / mois",
    monthlyTotal: "350,00 €",
    desktopMonthlyTotal: "120 000 F",
  },
  {
    id: 2,
    teacher: "Grâce A.",
    desktopTeacher: "Brice A.",
    subject: "Mathématiques • Lionel",
    desktopSubject: "Physique-Chimie • Lionel",
    avatar: "/images/hero/tutor.jpg",
    status: "Actif",
    hourlyRate: "25,00 € / heure",
    desktopHourlyRate: "14 000 F / heure",
    monthlyVolume: "4 heures / mois",
    desktopMonthlyVolume: "8 heures / mois",
    monthlyTotal: "100,00 €",
    desktopMonthlyTotal: "112 000 F",
  },
];

export const parentProfile = {
  firstName: "Koffi",
  lastName: "AGOSSOU",
  email: "koffi.agossou@example.com",
  role: "Parent d'élève",
  phone: "+225 07 08 09 10 11",
  address: "Cocody, Riviera 3, Abidjan, Côte d'Ivoire",
  paymentCard: "Visa se terminant par •••• 4242",
  paymentExpiry: "Expire le 12 / 2028",
};
