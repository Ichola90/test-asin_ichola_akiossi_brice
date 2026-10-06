"use client";

import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Settings,
  SquarePen,
  Star,
} from "lucide-react";

interface Temoignage {
  id: number;
  auteur: string;
  role: "Parent" | "Répétiteur";
  note: number;
  message: string;
  statut: "Publié" | "En attente";
}

const TEMOIGNAGES: Temoignage[] = [
  {
    id: 1,
    auteur: "Fatima Assogba",
    role: "Parent",
    note: 5,
    message: "Mon fils a fait d'énormes progrès en mathématiques en 2 mois.",
    statut: "Publié",
  },
  {
    id: 2,
    auteur: "Rodrigue Houngbédji",
    role: "Répétiteur",
    note: 4,
    message: "Plateforme simple pour gérer mes séances et mes paiements.",
    statut: "Publié",
  },
  {
    id: 3,
    auteur: "Chimène Dossou",
    role: "Parent",
    note: 5,
    message: "Le suivi des heures par la plateforme rassure vraiment.",
    statut: "En attente",
  },
  {
    id: 4,
    auteur: "Marius Adjovi",
    role: "Parent",
    note: 3,
    message: "Bonne expérience globale, quelques répétiteurs indisponibles.",
    statut: "Publié",
  },
  {
    id: 5,
    auteur: "Sandrine Aguemon",
    role: "Répétiteur",
    note: 5,
    message:
      "Le processus de vérification m'a mis en confiance avec les parents.",
    statut: "En attente",
  },
  {
    id: 6,
    auteur: "Bertin Koudogbo",
    role: "Parent",
    note: 4,
    message: "Facile de changer de répétiteur quand ça ne collait pas.",
    statut: "Publié",
  },
];

const PAGE_SIZE = 5;

function StatutBadge({ statut }: { statut: Temoignage["statut"] }) {
  const isPublie = statut === "Publié";
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
        isPublie
          ? "bg-emerald-50 text-emerald-600"
          : "bg-amber-50 text-amber-600"
      }`}
    >
      {statut}
    </span>
  );
}

function NoteStars({ note }: { note: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`size-3 ${i < note ? "fill-[#9333ea] text-[#9333ea]" : "fill-neutral-200 text-neutral-200"}`}
        />
      ))}
    </div>
  );
}

function TemoignageActions() {
  return (
    <div className="flex items-center justify-end gap-1.5">
      <button
        type="button"
        aria-label="Modifier le témoignage"
        className="flex size-6 items-center justify-center cursor-pointer rounded-[6px] border border-[#9333ea]/25
        text-[#9333ea] outline-none transition-colors hover:bg-[#9333ea]/5 focus-visible:ring-2 focus-visible:ring-[#9333ea]/30"
      >
        <SquarePen className="size-3" strokeWidth={2} />
      </button>
      <button
        type="button"
        aria-label="Paramètres du témoignage"
        className="flex size-6 items-center justify-center cursor-pointer rounded-[6px] border border-neutral-200
        text-neutral-500 outline-none transition-colors hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-neutral-300"
      >
        <Settings className="size-3" strokeWidth={2} />
      </button>
    </div>
  );
}

export default function TemoignagesTable() {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(TEMOIGNAGES.length / PAGE_SIZE));

  const pageTemoignages = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return TEMOIGNAGES.slice(start, start + PAGE_SIZE);
  }, [page]);

  function goTo(p: number) {
    setPage(Math.min(Math.max(p, 1), totalPages));
  }

  return (
    <div className="rounded-[10px] border border-neutral-100 bg-white p-4 shadow-sm md:p-5">
      <h2 className="mb-3 font-heading font-bold text-[13px] text-neutral-900 md:mb-4 md:text-[14px]">
        Liste des Témoignages
      </h2>

      {/* Vue tableau — à partir de md (768px) */}
      <table className="hidden w-full border-collapse md:table">
        <thead>
          <tr className="border-b border-neutral-200">
            <th className="w-10 py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.4px] text-neutral-400">
              #
            </th>
            <th className="py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.4px] text-neutral-400">
              Auteur
            </th>
            <th className="w-24 py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.4px] text-neutral-400">
              Rôle
            </th>
            <th className="w-20 py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.4px] text-neutral-400">
              Note
            </th>
            <th className="w-24 py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.4px] text-neutral-400">
              Statut
            </th>
            <th className="w-20 py-1.5 text-right text-[10px] font-semibold uppercase tracking-[0.4px] text-neutral-400">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {pageTemoignages.map((t) => (
            <tr
              key={t.id}
              className="border-b border-neutral-200 last:border-b-0 transition-colors hover:bg-neutral-50/60"
            >
              <td className="py-1.5 text-[12px] text-neutral-400">{t.id}</td>
              <td className="py-1.5 pr-4">
                <p className="text-[12px] font-medium text-neutral-800">
                  {t.auteur}
                </p>
                <p className="truncate text-[11px] text-neutral-400">
                  {t.message}
                </p>
              </td>
              <td className="py-1.5 text-[12px] text-neutral-500">{t.role}</td>
              <td className="py-1.5">
                <NoteStars note={t.note} />
              </td>
              <td className="py-1.5">
                <StatutBadge statut={t.statut} />
              </td>
              <td className="py-1.5">
                <TemoignageActions />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Vue carte compacte — en dessous de md */}
      <ul className="flex flex-col divide-y divide-neutral-200 md:hidden">
        {pageTemoignages.map((t) => (
          <li
            key={t.id}
            className="flex flex-col gap-1.5 py-2.5 first:pt-0 last:pb-0"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-neutral-800">
                  {t.auteur}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-neutral-500">
                  {t.message}
                </p>
              </div>
              <TemoignageActions />
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] text-neutral-500">
                {t.role}
              </span>
              <NoteStars note={t.note} />
              <StatutBadge statut={t.statut} />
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
