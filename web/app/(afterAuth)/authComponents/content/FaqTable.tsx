"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Settings, SquarePen } from "lucide-react";

interface Faq {
  id: number;
  question: string;
  categorie: string;
  ordre: number;
}

const FAQS: Faq[] = [
  {
    id: 1,
    question: "Qu'est-ce qu'AlloMonRep et à qui s'adresse la plateforme ?",
    categorie: "Général",
    ordre: 1,
  },
  {
    id: 2,
    question: "Comment devenir répétiteur sur AlloMonRep ?",
    categorie: "Répétiteurs",
    ordre: 2,
  },
  {
    id: 3,
    question:
      "Pourquoi dois-je passer un test avant de proposer mes services ?",
    categorie: "Répétiteurs",
    ordre: 3,
  },
  {
    id: 4,
    question: "Comment se déroule le test d'évaluation des répétiteurs ?",
    categorie: "Répétiteurs",
    ordre: 4,
  },
  {
    id: 5,
    question: "Que se passe-t-il si je réussis le test ?",
    categorie: "Répétiteurs",
    ordre: 5,
  },
  {
    id: 6,
    question: "Puis-je repasser le test si je ne suis pas admis ?",
    categorie: "Répétiteurs",
    ordre: 6,
  },
  {
    id: 7,
    question: "Comment créer et publier un service de répétition ?",
    categorie: "Services",
    ordre: 7,
  },
  {
    id: 8,
    question: "Comment un parent trouve-t-il le répétiteur le plus proche ?",
    categorie: "Parents",
    ordre: 8,
  },
  {
    id: 9,
    question: "Comment choisir le meilleur répétiteur pour mon enfant ?",
    categorie: "Parents",
    ordre: 9,
  },
  {
    id: 10,
    question: "Les cours peuvent-ils se dérouler à domicile ou en ligne ?",
    categorie: "Cours",
    ordre: 10,
  },
  {
    id: 11,
    question: "Comment réserver un cours avec un répétiteur ?",
    categorie: "Réservation",
    ordre: 11,
  },
  {
    id: 12,
    question: "Quels moyens de paiement sont disponibles sur AlloMonRep ?",
    categorie: "Paiements",
    ordre: 12,
  },
  {
    id: 13,
    question:
      "Puis-je changer de répétiteur si celui-ci ne répond pas à mes attentes ?",
    categorie: "Parents",
    ordre: 13,
  },
  {
    id: 14,
    question:
      "Comment sont protégées les données des parents et des répétiteurs ?",
    categorie: "Sécurité",
    ordre: 14,
  },
  {
    id: 15,
    question: "Comment contacter l'équipe AlloMonRep en cas de besoin ?",
    categorie: "Support",
    ordre: 15,
  },
];

const PAGE_SIZE = 9;

function FaqActions() {
  return (
    <div className="flex items-center justify-end gap-1.5">
      <button
        type="button"
        aria-label="Modifier la FAQ"
        className="flex size-6 items-center justify-center cursor-pointer rounded-[6px] border border-[#9333ea]/25
        text-[#9333ea] outline-none transition-colors hover:bg-[#9333ea]/5 focus-visible:ring-2 focus-visible:ring-[#9333ea]/30"
      >
        <SquarePen className="size-3" strokeWidth={2} />
      </button>
      <button
        type="button"
        aria-label="Paramètres de la FAQ"
        className="flex size-6 items-center cursor-pointer justify-center rounded-[6px] border border-neutral-200
        text-neutral-500 outline-none transition-colors hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-neutral-300"
      >
        <Settings className="size-3" strokeWidth={2} />
      </button>
    </div>
  );
}

export default function FaqTable() {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(FAQS.length / PAGE_SIZE));

  const pageFaqs = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return FAQS.slice(start, start + PAGE_SIZE);
  }, [page]);

  function goTo(p: number) {
    setPage(Math.min(Math.max(p, 1), totalPages));
  }

  return (
    <div className="rounded-[10px] border border-neutral-100 bg-white p-4 shadow-sm md:p-5">
      <h2 className="mb-3 font-heading font-bold text-[13px] text-neutral-900 md:mb-4 md:text-[14px]">
        Liste des Questions Fréquentes (FAQs)
      </h2>

      {/* Vue tableau — à partir de md (768px) */}
      <table className="hidden w-full border-collapse md:table">
        <thead>
          <tr className="border-b border-neutral-200">
            <th className="w-10 py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.4px] text-neutral-400">
              #
            </th>
            <th className="py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.4px] text-neutral-400">
              Question
            </th>
            <th className="w-32 py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.4px] text-neutral-400">
              Catégorie
            </th>
            <th className="w-16 py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.4px] text-neutral-400">
              Ordre
            </th>
            <th className="w-20 py-1.5 text-right text-[10px] font-semibold uppercase tracking-[0.4px] text-neutral-400">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {pageFaqs.map((faq) => (
            <tr
              key={faq.id}
              className="border-b border-neutral-200 last:border-b-0 transition-colors hover:bg-neutral-50/60"
            >
              <td className="py-1.5 text-[12px] text-neutral-400">{faq.id}</td>
              <td className="py-1.5 pr-4 text-[12px] font-medium text-neutral-800">
                {faq.question}
              </td>
              <td className="py-1.5 text-[12px] text-neutral-500">
                {faq.categorie}
              </td>
              <td className="py-1.5 text-[12px] text-neutral-500">
                {faq.ordre}
              </td>
              <td className="py-1.5">
                <FaqActions />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Vue carte compacte — en dessous de md */}
      <ul className="flex flex-col divide-y divide-neutral-200 md:hidden">
        {pageFaqs.map((faq) => (
          <li
            key={faq.id}
            className="flex flex-col gap-1.5 py-2.5 first:pt-0 last:pb-0"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-[12px] font-medium leading-snug text-neutral-800">
                {faq.question}
              </p>
              <FaqActions />
            </div>
            <div className="flex items-center gap-2 text-[10px] text-neutral-400">
              <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-neutral-500">
                {faq.categorie}
              </span>
              <span>Ordre {faq.ordre}</span>
            </div>
          </li>
        ))}
      </ul>

      {/* Pagination — 5 lignes par page */}
      {totalPages > 1 ? (
        <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3 md:mt-4 md:pt-4">
          <p className="text-[10px] text-neutral-400 md:text-[11px]">
            Page {page} sur {totalPages}
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Page précédente"
              onClick={() => goTo(page - 1)}
              disabled={page === 1}
              className="flex size-6 items-center justify-center cursor-pointer rounded-[6px] border border-neutral-200
              text-neutral-500 outline-none transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:text-neutral-400
              focus-visible:ring-2 focus-visible:ring-neutral-300"
            >
              <ChevronLeft className="size-3.5" strokeWidth={2} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => goTo(p)}
                aria-current={p === page ? "page" : undefined}
                className={`flex size-6 items-center justify-center cursor-pointer rounded-[6px] text-[11px] font-medium outline-none
                transition-colors focus-visible:ring-2 focus-visible:ring-[#9333ea]/30 ${
                  p === page
                    ? "bg-[#9333ea] text-white"
                    : "text-neutral-500 hover:bg-neutral-50"
                }`}
              >
                {p}
              </button>
            ))}

            <button
              type="button"
              aria-label="Page suivante"
              onClick={() => goTo(page + 1)}
              disabled={page === totalPages}
              className="flex size-6 items-center justify-center cursor-pointer rounded-[6px] border border-neutral-200
              text-neutral-500 outline-none transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:text-neutral-400
              focus-visible:ring-2 focus-visible:ring-neutral-300"
            >
              <ChevronRight className="size-3.5" strokeWidth={2} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
