"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Settings, SquarePen } from "lucide-react";

interface SectionLegale {
  id: number;
  titre: string;
  ordre: number;
}

const SECTIONS: SectionLegale[] = [
  { id: 1, titre: "Objet et champ d'application", ordre: 1 },
  { id: 2, titre: "Définitions", ordre: 2 },
  { id: 3, titre: "Inscription et compte utilisateur", ordre: 3 },
  { id: 4, titre: "Obligations des parents et tuteurs", ordre: 4 },
  { id: 5, titre: "Obligations des répétiteurs", ordre: 5 },
  { id: 6, titre: "Validation des heures et paiements", ordre: 6 },
  { id: 7, titre: "Résiliation du compte", ordre: 7 },
  { id: 8, titre: "Litiges et réclamations", ordre: 8 },
];

const PAGE_SIZE = 5;

function SectionActions() {
  return (
    <div className="flex items-center justify-end gap-1.5">
      <button
        type="button"
        aria-label="Modifier la section"
        className="flex size-6 items-center justify-center cursor-pointer rounded-[6px] border border-[#9333ea]/25
        text-[#9333ea] outline-none transition-colors hover:bg-[#9333ea]/5 focus-visible:ring-2 focus-visible:ring-[#9333ea]/30"
      >
        <SquarePen className="size-3" strokeWidth={2} />
      </button>
      <button
        type="button"
        aria-label="Paramètres de la section"
        className="flex size-6 items-center justify-center cursor-pointer rounded-[6px] border border-neutral-200
        text-neutral-500 outline-none transition-colors hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-neutral-300"
      >
        <Settings className="size-3" strokeWidth={2} />
      </button>
    </div>
  );
}

export default function SectionsPageLegaleTable() {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(SECTIONS.length / PAGE_SIZE));

  const pageSections = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return SECTIONS.slice(start, start + PAGE_SIZE);
  }, [page]);

  function goTo(p: number) {
    setPage(Math.min(Math.max(p, 1), totalPages));
  }

  return (
    <div className="rounded-[10px] border border-neutral-100 bg-white p-4 shadow-sm md:p-5">
      <h2 className="mb-3 font-heading font-bold text-[13px] text-neutral-900 md:mb-4 md:text-[14px]">
        Sections de la Page Légale
      </h2>

      {/* Vue tableau — à partir de md (768px) */}
      <table className="hidden w-full border-collapse md:table">
        <thead>
          <tr className="border-b border-neutral-200">
            <th className="w-10 py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.4px] text-neutral-400">
              #
            </th>
            <th className="py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.4px] text-neutral-400">
              Titre de la section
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
          {pageSections.map((s) => (
            <tr
              key={s.id}
              className="border-b border-neutral-200 last:border-b-0 transition-colors hover:bg-neutral-50/60"
            >
              <td className="py-1.5 text-[12px] text-neutral-400">{s.id}</td>
              <td className="py-1.5 pr-4 text-[12px] font-medium text-neutral-800">
                {s.titre}
              </td>
              <td className="py-1.5 text-[12px] text-neutral-500">{s.ordre}</td>
              <td className="py-1.5">
                <SectionActions />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Vue carte compacte — en dessous de md */}
      <ul className="flex flex-col divide-y divide-neutral-200 md:hidden">
        {pageSections.map((s) => (
          <li
            key={s.id}
            className="flex flex-col gap-1.5 py-2.5 first:pt-0 last:pb-0"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-[12px] font-medium leading-snug text-neutral-800">
                {s.titre}
              </p>
              <SectionActions />
            </div>
            <span className="text-[10px] text-neutral-400">
              Ordre {s.ordre}
            </span>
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
