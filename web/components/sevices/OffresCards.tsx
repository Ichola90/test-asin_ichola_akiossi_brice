import { CalendarClock, Check, Circle } from "lucide-react";

import { Button } from "@/components/ui/button";

/* -------------------------------------------------------------------------- */
/*  Types — calqués sur la base : types_demande, services, types_piece,      */
/*  types_demande_pieces (colonne `obligatoire`).                             */
/* -------------------------------------------------------------------------- */

export interface PieceRequise {
  code: string;
  libelle: string;
  obligatoire: boolean;
}

export interface TypeDemande {
  id: number;
  code: string;
  libelle: string;
  description: string;
  service: { code: string; libelle: string };
  delai_jours: number;
  /** numeric(12,2) : Laravel/Postgres le renvoie souvent sous forme de string */
  frais: number | string;
  actif: boolean;
  pieces: PieceRequise[];
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const MAX_PIECES_VISIBLES = 3;

function formatFrais(frais: number | string): string {
  const montant = Number(frais);
  if (!Number.isFinite(montant) || montant === 0) return "Gratuit";
  return `${new Intl.NumberFormat("fr-FR").format(montant)} FCFA`;
}

function formatDelai(jours: number): string {
  return `${jours} ${jours > 1 ? "jours" : "jour"}`;
}

/* -------------------------------------------------------------------------- */
/*  Carte : coque, bordures, typographie et bouton repris de la card d'origine */
/* -------------------------------------------------------------------------- */

export interface OffresProps {
  offre: TypeDemande;
  onRespond?: (offre: TypeDemande) => void;
}

export default function OffresCards({ offre, onRespond }: OffresProps) {
  const { libelle, description, service, delai_jours, frais, actif, pieces } =
    offre;

  const obligatoires = pieces.filter((p) => p.obligatoire).length;
  const visibles = pieces.slice(0, MAX_PIECES_VISIBLES);
  const restantes = pieces.length - visibles.length;
  const gratuit = Number(frais) === 0;

  return (
    <article
      className="flex min-h-[366px] w-full flex-col rounded-[18px] border border-[#d6d6d6] bg-[#fbfbfb] p-[9px]"
      aria-disabled={!actif}
    >
      <div className="flex flex-1 flex-col px-[2px] pb-[2px] pt-[12px]">
        {/* Service + délai */}
        <div className="mt-[12px] flex items-center justify-between gap-2">
          <p className="truncate font-sans text-[12px] font-medium leading-none tracking-[-0.25px] text-[#727272]">
            {service.libelle}
          </p>
          <span className="flex shrink-0 items-center gap-[4px] font-sans text-[11px] leading-none tracking-[-0.2px] text-[#626262]">
            <CalendarClock className="size-[12px]" aria-hidden="true" />
            {formatDelai(delai_jours)}
          </span>
        </div>

        {/* Titre + description */}
        <h3
          className={`mt-[18px] font-sans text-[15px] font-semibold leading-[1.25] tracking-[-0.35px] ${
            actif ? "text-[#151515]" : "text-[#7a7a7a]"
          }`}
        >
          {libelle}
        </h3>
        <p className="mt-[8px] line-clamp-3 max-w-[230px] font-sans text-[12px] font-normal leading-[1.45] tracking-[-0.25px] text-[#5c5c5c]">
          {description}
        </p>

        {/* Pièces à fournir (types_demande_pieces) */}
        <section className="mt-[16px]" aria-label="Pièces à fournir">
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="font-sans text-[11px] font-normal leading-none tracking-[-0.2px] text-[#626262]">
              Pièces à fournir
            </h4>
            <span className="font-sans text-[11px] leading-none tracking-[-0.2px] text-[#8a8a8a]">
              {obligatoires} obligatoire{obligatoires > 1 ? "s" : ""}
            </span>
          </div>

          <ul className="mt-[9px] flex flex-col gap-[6px]">
            {visibles.map((piece) => (
              <li key={piece.code} className="flex items-center gap-[8px]">
                {piece.obligatoire ? (
                  <span className="flex size-[14px] shrink-0 items-center justify-center rounded-full bg-[#008751]">
                    <Check
                      className="size-[9px] text-white"
                      strokeWidth={3}
                      aria-hidden="true"
                    />
                  </span>
                ) : (
                  <Circle
                    className="size-[14px] shrink-0 text-[#b5b5b5]"
                    strokeWidth={1.5}
                    strokeDasharray="3 3"
                    aria-hidden="true"
                  />
                )}
                <span className="truncate font-sans text-[12px] tracking-[-0.25px] text-[#5c5c5c]">
                  {piece.libelle}
                </span>
                <span className="sr-only">
                  {piece.obligatoire ? "(obligatoire)" : "(facultative)"}
                </span>
              </li>
            ))}
            {restantes > 0 && (
              <li className="pl-[22px] font-sans text-[11px] tracking-[-0.2px] text-[#8a8a8a]">
                + {restantes} autre{restantes > 1 ? "s" : ""} pièce
                {restantes > 1 ? "s" : ""}
              </li>
            )}
          </ul>
        </section>

        {/* Pied : frais juste sous les pièces, bouton pleine largeur */}
        <div className="pt-[16px]">
          <div className="flex flex-col">
            <span className="font-sans text-[11px] font-normal leading-none tracking-[-0.2px] text-[#626262]">
              Frais
            </span>
            <span
              className={`mt-[5px] font-sans text-[14px] font-bold leading-none tracking-[-0.35px] ${
                gratuit ? "text-[#008751]" : "text-[#151515]"
              }`}
            >
              {formatFrais(frais)}
            </span>
          </div>
        </div>

        {/* Bouton ancré en bas : même position sur toutes les cards */}
        <div className="mt-auto pt-[14px]">
          <Button
            variant="outline"
            size="sm"
            disabled={!actif}
            onClick={() => onRespond?.(offre)}
            className="h-[38px] w-full gap-[7px] cursor-pointer !rounded-[14px] pl-[16px] font-sans text-[13px] font-semibold tracking-[-0.25px] transition-colors hover:border-[#008751] hover:bg-[#008751] hover:text-white"
          >
            {actif ? "Demander" : "Indisponible"}
          </Button>
        </div>
      </div>
    </article>
  );
}
