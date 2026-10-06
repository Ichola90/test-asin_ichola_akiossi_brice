  import { CheckSquare, Square } from "lucide-react";
  import { cn } from "@/lib/utils";

  function FilterOption({
    label,
    checked,
    onToggle,
  }: {
    label: string;
    checked: boolean;
    onToggle: () => void;
  }) {
    const Icon = checked ? CheckSquare : Square;

    return (
      <label className="flex cursor-pointer items-center gap-[10px] font-sans text-[13px] font-normal tracking-[-0.25px] text-[#585858]">
        <input
          type="checkbox"
          checked={checked}
          onChange={onToggle}
          className="sr-only"
        />
        <Icon
          className={`size-[14px] shrink-0 ${
            checked ? "text-black" : "text-[#777777]"
          }`}
          strokeWidth={2.6}
        />
        <span>{label}</span>
      </label>
    );
  }

  /*
  * Seule modification par rapport à la version d'origine : les titres des deux
  * groupes sont des props optionnelles (valeurs par défaut = les anciens titres,
  * donc les usages existants ne changent pas).
  */
  export interface ServiceFilterItem {
  code?: string;
  libelle?: string;
}

interface SidebarFiltersProps {
  subjects: (string | ServiceFilterItem)[];
  levels: string[];
  selectedSubjects: string[];
  selectedLevels: string[];
  onSubjectToggle: (subject: string) => void;
  onLevelToggle: (level: string) => void;
  onReset: () => void;
  mobile?: boolean;
  subjectsTitle?: string;
  levelsTitle?: string;
}

export default function SidebarFilters({
  subjects,
  levels,
  selectedSubjects,
  selectedLevels,
  onSubjectToggle,
  onLevelToggle,
  onReset,
  mobile = false,
  subjectsTitle = "Matières",
  levelsTitle = "Niveau scolaire",
}: SidebarFiltersProps) {
  return (
    <aside
      className={cn(
        "h-fit w-full shrink-0 rounded-[14px] border border-[#dedede] bg-[#fbfbfb] px-[24px] py-[24px]",
        mobile ? "block" : "sticky top-[176px] hidden w-[252px] lg:block",
      )}
    >
      <h2 className="font-sans text-[14px] font-medium leading-none tracking-[-0.35px] text-[#1b1b1b]">
        Filtres de recherche
      </h2>

      <div className="mt-[30px]">
        <h3 className="font-sans text-[14px] font-semibold tracking-[-0.35px] text-[#1b1b1b]">
          {subjectsTitle}
        </h3>
        <div className="mt-[18px] flex flex-col gap-[14px]">
          {subjects.map((item) => {
            const label = typeof item === "string" ? item : (item.libelle ?? item.code ?? "");
            const val = typeof item === "string" ? item : (item.code ?? item.libelle ?? "");
            return (
              <FilterOption
                key={val}
                label={label}
                checked={selectedSubjects.includes(val)}
                onToggle={() => onSubjectToggle(val)}
              />
            );
          })}
        </div>
      </div>

        <div className="my-[26px] h-px w-full bg-[#dedede]" />

        <div>
          <h3 className="font-sans text-[14px] font-semibold tracking-[-0.35px] text-[#1b1b1b]">
            {levelsTitle}
          </h3>
          <div className="mt-[18px] flex flex-col gap-[14px]">
            {levels.map((level) => (
              <FilterOption
                key={level}
                label={level}
                checked={selectedLevels.includes(level)}
                onToggle={() => onLevelToggle(level)}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="mt-[26px] rounded-full border border-[#d9d9d9] px-4 py-2 font-sans text-[12px] font-medium tracking-[-0.25px] text-[#171717] transition-colors hover:bg-neutral-100"
        >
          Réinitialiser
        </button>
      </aside>
    );
  }
