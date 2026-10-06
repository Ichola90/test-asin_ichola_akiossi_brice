"use client";

import { useState } from "react";
import {
  Compass,
  Type,
  Flag,
  Atom,
  Leaf,
  Map,
  type LucideIcon,
} from "lucide-react";
import ToggleSwitch from "../ui/ToggleSwitch";

interface Subject {
  id: number;
  nom: string;
  niveaux: number;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
}

const SUBJECTS: Subject[] = [
  {
    id: 1,
    nom: "Mathématiques",
    niveaux: 12,
    icon: Compass,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-500",
  },
  {
    id: 2,
    nom: "Français",
    niveaux: 8,
    icon: Type,
    iconBg: "bg-purple-50",
    iconColor: "text-purple-500",
  },
  {
    id: 3,
    nom: "Anglais",
    niveaux: 10,
    icon: Flag,
    iconBg: "bg-rose-50",
    iconColor: "text-rose-500",
  },
  {
    id: 4,
    nom: "Physique-Chimie",
    niveaux: 6,
    icon: Atom,
    iconBg: "bg-orange-50",
    iconColor: "text-orange-500",
  },
  {
    id: 5,
    nom: "SVT",
    niveaux: 6,
    icon: Leaf,
    iconBg: "bg-teal-50",
    iconColor: "text-teal-500",
  },
  {
    id: 6,
    nom: "Histoire-Géo",
    niveaux: 6,
    icon: Map,
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-500",
  },
];

export default function MatieresNiveauxCard() {
  const [enabled, setEnabled] = useState<Record<number, boolean>>(
    Object.fromEntries(SUBJECTS.map((s) => [s.id, true])),
  );

  return (
    <div className="h-fit rounded-[10px] border border-neutral-100 bg-white p-5 shadow-sm">
      <h2 className="font-heading font-bold text-[14px] text-neutral-900">
        Matières &amp; Niveaux
      </h2>
      <p className="mt-1 text-[11px] text-neutral-400">
        Aperçu de la configuration des matières
      </p>

      {/* Frames Figma : w-352 h-63, radius 8px, padding 12px, gap 12px, border #E5E5E5 */}
      <ul className="mt-4 flex flex-col gap-3">
        {SUBJECTS.map(({ id, nom, niveaux, icon: Icon, iconBg, iconColor }) => (
          <li
            key={id}
            className=" flex h-[63px] w-full items-center gap-3 rounded-[8px] border border-[#e5e5e5]
            p-3 transition-colors hover:bg-neutral-50"
          >
            <div
              className={`flex size-8 shrink-0 items-center justify-center rounded-[8px] ${iconBg} ${iconColor}`}
            >
              <Icon className="size-4" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-semibold text-neutral-800">
                {nom}
              </p>
              <p className="truncate text-[10px] text-neutral-400">
                {niveaux} niveaux
              </p>
            </div>
            <ToggleSwitch
              checked={enabled[id]}
              onChange={(value) =>
                setEnabled((prev) => ({ ...prev, [id]: value }))
              }
              label={`Activer ${nom}`}
            />
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="mt-4 cursor-pointer w-full rounded-full bg-[#9333ea]/10 py-2 text-[12px] font-semibold text-[#9333ea]
        outline-none transition-colors hover:bg-[#9333ea]/15 focus-visible:ring-2 focus-visible:ring-[#9333ea]/30"
      >
        Gérer les matières
      </button>
    </div>
  );
}
