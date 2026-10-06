"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import Reveal from "@/components/animation/Reveal";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Envoie l'erreur à ton outil de monitoring (Sentry, LogRocket, etc.)
    console.error(error);
  }, [error]);

  return (
    <Reveal delay={100} className="w-full">
      <section className="flex min-h-screen w-full flex-col items-center justify-center bg-neutral-50 px-4 md:px-6">
        {/* Illustration */}
        <div className="relative flex items-center justify-center">
          <div
            aria-hidden
            className="absolute left-1/2 top-1/2 size-[160px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fbe4f2] sm:size-[220px]"
          />

          <div className="relative z-10 flex size-[110px] rotate-[-2deg] items-center justify-center rounded-full border-[8px] border-brand-purple bg-white sm:size-[150px] sm:border-[12px]">
            <span className="font-heading text-[60px] font-black leading-none text-brand-purple sm:text-[80px]">
              !
            </span>
          </div>
        </div>

        {/* Titre + description */}
        <div className="mt-[32px] flex max-w-[480px] flex-col items-center text-center">
          <h1 className="font-heading font-sans text-[24px] font-bold tracking-[-0.3px] text-[#171717] sm:text-[28px]">
            Oups ! Une erreur est survenue
          </h1>
          <p className="mt-[10px] font-sans font-normal text-[11px] md:text-[20px] leading-[1.45] tracking-[-0.1px] text-[#525252]">
            Quelque chose s’est mal passé de notre côté. Vous pouvez réessayer
            ou revenir à l’accueil.
          </p>

          {error?.digest && (
            <p className="mt-[8px] font-mono text-[11px] text-neutral-400">
              Réf. erreur : {error.digest}
            </p>
          )}
        </div>

        {/* CTA */}
        <div className="mt-[28px] flex flex-col items-center gap-3 sm:flex-row">
          <button
            onClick={() => reset()}
            className="flex h-[44px] cursor-pointer items-center justify-center gap-2 rounded-[50px] border border-brand-purple bg-white pb-1 pl-5 pr-5 pt-1 text-[14px] font-semibold tracking-[-0.2px] text-brand-purple transition hover:bg-brand-purple/5 sm:h-[46px] sm:text-[15px]"
          >
            Réessayer
            <RotateCcw className="size-3.5" />
          </button>

          <Link
            href="/"
            className="flex h-[44px] cursor-pointer items-center justify-center gap-2 rounded-[50px] bg-brand-purple pb-1 pl-5 pr-2 pt-1 text-[14px] font-semibold tracking-[-0.2px] text-white transition hover:bg-brand-purple/90 sm:h-[46px] sm:text-[15px]"
          >
            Retour à l'accueil
            <span className="flex size-[26px] shrink-0 items-center justify-center rounded-full bg-white">
              <ArrowRight className="size-2.5 text-brand-purple" />
            </span>
          </Link>
        </div>
      </section>
    </Reveal>
  );
}
