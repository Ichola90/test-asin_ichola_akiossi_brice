import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type PageItem = number | "ellipsis-debut" | "ellipsis-fin";

const MAX_PAGES_SANS_ELLIPSE = 7;

const plage = (debut: number, fin: number) =>
  Array.from({ length: fin - debut + 1 }, (_, i) => debut + i);

/**
 * Liste des éléments à afficher. Toujours 7 éléments maximum, pour que la
 * barre garde la même largeur d'une page à l'autre (pas de saut visuel).
 *   1 2 3 4 5 … 12   |   1 … 4 5 6 … 12   |   1 … 8 9 10 11 12
 */
function getPageItems(page: number, pageCount: number): PageItem[] {
  if (pageCount <= MAX_PAGES_SANS_ELLIPSE) return plage(1, pageCount);

  if (page <= 4) return [...plage(1, 5), "ellipsis-fin", pageCount];
  if (page >= pageCount - 3)
    return [1, "ellipsis-debut", ...plage(pageCount - 4, pageCount)];

  return [
    1,
    "ellipsis-debut",
    page - 1,
    page,
    page + 1,
    "ellipsis-fin",
    pageCount,
  ];
}

const BOUTON_BASE =
  "inline-flex size-[38px] items-center justify-center rounded-full border font-sans text-[13px] font-medium tracking-[-0.25px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#006b3f] focus-visible:ring-offset-2";

interface PaginationProps {
  page: number;
  pageCount: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  page,
  pageCount,
  totalItems,
  pageSize,
  onPageChange,
}: PaginationProps) {
  if (pageCount <= 1) return null;

  const premier = (page - 1) * pageSize + 1;
  const dernier = Math.min(page * pageSize, totalItems);

  return (
    <div className="mt-12 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
      <p className="font-sans text-[13px] tracking-[-0.25px] text-[#5b6b73]">
        {premier}–{dernier} sur {totalItems} démarches
      </p>

      <nav aria-label="Pagination" className="flex items-center gap-[6px]">
        <button
          type="button"
          aria-label="Page précédente"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
          className={cn(
            BOUTON_BASE,
            "border-[#dcebe3] bg-white text-[#1b2a33] hover:bg-[#eef6f1] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white",
          )}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>

        {/* Petits écrans : indicateur compact, la liste de pages ne tiendrait pas */}
        <span className="min-w-[88px] text-center font-sans text-[13px] tracking-[-0.25px] text-[#1b2a33] sm:hidden">
          Page {page} sur {pageCount}
        </span>

        <ul className="hidden items-center gap-[6px] sm:flex">
          {getPageItems(page, pageCount).map((item) =>
            typeof item === "number" ? (
              <li key={item}>
                <button
                  type="button"
                  aria-label={`Page ${item}`}
                  aria-current={item === page ? "page" : undefined}
                  onClick={() => onPageChange(item)}
                  className={cn(
                    BOUTON_BASE,
                    item === page
                      ? "border-[#006b3f] bg-[#006b3f] text-white"
                      : "border-[#dcebe3] bg-white text-[#1b2a33] hover:bg-[#eef6f1]",
                  )}
                >
                  {item}
                </button>
              </li>
            ) : (
              <li
                key={item}
                aria-hidden="true"
                className="flex size-[38px] items-center justify-center font-sans text-[13px] text-[#7f968b]"
              >
                …
              </li>
            ),
          )}
        </ul>

        <button
          type="button"
          aria-label="Page suivante"
          disabled={page === pageCount}
          onClick={() => onPageChange(page + 1)}
          className={cn(
            BOUTON_BASE,
            "border-[#dcebe3] bg-white text-[#1b2a33] hover:bg-[#eef6f1] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white",
          )}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
