"use client";

import {
  Check,
  ChevronDown,
  Funnel,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { OfferBadge } from "@/lib/offers-data";

/*
 * Seule modification par rapport à la version d'origine : le type des statuts
 * est générique (T). Par défaut T = OfferBadge, donc les usages existants
 * restent valides ; OffersContent peut passer ses propres valeurs de statut.
 */
interface SearchBarProps<T extends string = OfferBadge> {
  searchQuery: string;
  badgeOptions: { value: T; label: string }[];
  selectedBadges: T[];
  filtersVisible: boolean;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onFilterClick: () => void;
  onBadgeToggle: (badge: T) => void;
}

function getBadgeFilterLabel<T extends string>(
  selectedBadges: T[],
  badgeOptions: { value: T; label: string }[],
) {
  if (selectedBadges.length === 0) {
    return "Tous";
  }

  if (selectedBadges.length === 1) {
    return badgeOptions.find((badge) => badge.value === selectedBadges[0])
      ?.label;
  }

  return `${selectedBadges.length} statuts`;
}

export default function SearchBar<T extends string = OfferBadge>({
  searchQuery,
  badgeOptions,
  selectedBadges,
  filtersVisible,
  onSearchChange,
  onSearchSubmit,
  onFilterClick,
  onBadgeToggle,
}: SearchBarProps<T>) {
  return (
    <section className="sticky top-[62px] z-30 w-full border-y border-[#dcebe3] bg-[#f7fbf9] px-4 py-[12px] md:px-8 lg:top-[75px] lg:py-[18px]">
      <div className="mx-auto grid max-w-[1140px] grid-cols-[auto_auto] items-center justify-between gap-x-[10px] gap-y-[14px] lg:flex lg:justify-normal lg:gap-[18px]">
        <button
          type="button"
          aria-pressed={filtersVisible}
          onClick={onFilterClick}
          className="order-2 justify-self-start cursor-pointer inline-flex h-[38px] shrink-0 items-center justify-center gap-[7px] rounded-full bg-[#006b3f] px-[18px] font-sans text-[13px] font-semibold tracking-[-0.25px] text-white max-[350px]:h-[34px] max-[350px]:px-[14px] max-[350px]:text-[11px] lg:order-1 lg:h-[44px] lg:gap-2 lg:px-[22px] lg:text-[14px] lg:tracking-[-0.3px]"
        >
          <SlidersHorizontal className="size-[14px] max-[350px]:size-[12px] lg:size-4" />
          Filtre
        </button>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSearchSubmit();
          }}
          className="order-1 col-span-2 flex h-[42px] min-w-0 items-center gap-[9px] rounded-full border border-[#dcebe3] bg-white pl-[18px] pr-[4px] lg:order-2 lg:h-[44px] lg:flex-1 lg:gap-[12px] lg:pl-[22px] lg:pr-[5px]"
        >
          <Search className="size-[18px] shrink-0 text-[#7f968b] lg:size-5" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Rechercher par démarche, statut, mot clé..."
            className="h-full min-w-0 flex-1 bg-transparent font-sans text-[12px] font-normal tracking-[-0.18px] text-[#1b2a33] outline-none placeholder:text-[#7f968b] max-[350px]:text-[10px] lg:text-[14px] lg:tracking-[-0.25px]"
          />
          <button
            type="submit"
            aria-label="Rechercher"
            className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#006b3f] text-white lg:size-[38px]"
          >
            <Search className="size-[17px] lg:size-5" />
          </button>
        </form>

        <div className="relative order-3 justify-self-end">
          <details className="group">
            <summary className="inline-flex h-[38px] min-w-0 cursor-pointer list-none items-center justify-center gap-[8px] rounded-full border border-[#dcebe3] bg-white px-[17px] font-sans text-[12px] font-normal tracking-[-0.2px] text-[#5b6b73] marker:content-none max-[350px]:h-[34px] max-[350px]:gap-[6px] max-[350px]:px-[12px] max-[350px]:text-[10px] lg:h-[44px] lg:shrink-0 lg:gap-[10px] lg:px-[22px] lg:text-[14px] lg:tracking-[-0.3px] [&::-webkit-details-marker]:hidden">
              <span>Statut :</span>
              <span className="font-medium text-[#1b2a33]">
                {getBadgeFilterLabel(selectedBadges, badgeOptions)}
              </span>
              <Funnel className="size-[14px] shrink-0 text-[#1b2a33] max-[350px]:size-[12px] lg:size-4" />
              <ChevronDown className="hidden size-4 text-[#1b2a33] transition-transform group-open:rotate-180 lg:block" />
            </summary>

            <div className="absolute right-0 top-[38px] z-30 w-[190px] rounded-[14px] border border-[#dcebe3] bg-white p-2 shadow-xl lg:top-[52px]">
              {badgeOptions.map((badge) => {
                const isSelected = selectedBadges.includes(badge.value);

                return (
                  <button
                    key={badge.value}
                    type="button"
                    onClick={() => onBadgeToggle(badge.value)}
                    className="flex w-full cursor-pointer items-center justify-between rounded-[10px] px-3 py-2 font-sans text-[13px] font-medium tracking-[-0.25px] text-[#1b2a33] transition-colors hover:bg-[#eef6f1]"
                  >
                    <span>{badge.label}</span>
                    <span
                      className={cn(
                        "flex size-4 items-center justify-center rounded-full border",
                        isSelected
                          ? "border-[#006b3f] bg-[#006b3f] text-white"
                          : "border-[#cfe3d8] text-transparent",
                      )}
                    >
                      <Check className="size-3" />
                    </span>
                  </button>
                );
              })}
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
