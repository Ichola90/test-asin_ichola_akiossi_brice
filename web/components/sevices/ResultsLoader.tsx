import Image from "next/image";

/*
 * Loader de la zone de résultats, affiché pendant la saisie dans la SearchBar.
 * Même identité visuelle que Preload (anneau vert + icône), mais en ligne et non
 * en plein écran : un overlay fixe masquerait le champ de recherche pendant la
 * frappe.
 */
export default function ResultsLoader({
  label = "Recherche en cours…",
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[366px] flex-col items-center justify-center gap-4"
    >
      <div className="relative flex size-16 items-center justify-center">
        <svg
          className="absolute inset-0 size-16 animate-spin motion-reduce:animate-pulse"
          viewBox="0 0 50 50"
          aria-hidden="true"
        >
          <circle
            cx="25"
            cy="25"
            r="20"
            fill="none"
            stroke="rgb(0 107 63 / 0.15)"
            strokeWidth="4"
          />
          <circle
            cx="25"
            cy="25"
            r="20"
            fill="none"
            stroke="#006b3f"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="31.4 94.2"
          />
        </svg>
        <Image
          src="/icon.svg"
          alt=""
          width={28}
          height={28}
          className="relative"
        />
      </div>

      <p className="font-sans text-[13px] tracking-[-0.25px] text-[#5b6b73]">
        {label}
      </p>
    </div>
  );
}
