"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
  import Reveal from "@/components/animation/Reveal";

export default function NotFoundSection() {
  return (
    <>
      {/* <Navbar /> */}
      <Reveal delay={100} className="w-full ">
        <section className="flex min-h-screen w-full flex-col items-center justify-center bg-neutral-50 px-4 md:px-6">
          {/* Illustration "404" */}
          <div className="flex items-center">
            <div className="relative flex items-center">
              {/* Halo */}
              <div
                aria-hidden
                className="absolute left-1/2 top-1/2 size-[120px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fbe4f2] sm:size-[210px]"
              />

              {/* Premier 4 — Switzer Black 900 */}
              <span className="relative z-10 font-heading text-[150px] font-black leading-none tracking-[-5%] text-brand-purple sm:text-[180px]">
                4
              </span>

              {/* 0 */}
              <span
                aria-hidden
                className="relative z-10 ml-[8px] size-[90px] shrink-0 rotate-[-2deg] rounded-full border-[8px] border-brand-purple bg-white sm:ml-[16px] sm:size-[150px] sm:border-[12px]"
              />
            </div>

            {/* Dernier 4 — Switzer Black 900 */}
            <span className="relative z-10 ml-[10px] inline-block rotate-[-8deg] font-heading text-[150px] font-black leading-none tracking-[-5%] text-brand-purple sm:ml-[20px] sm:text-[180px]">
              4
            </span>
          </div>

          {/* Titre + description */}
          <div className="mt-[32px] flex max-w-[480px] flex-col items-center text-center">
            <h1 className="font-heading font-sans text-[24px] font-bold tracking-[-0.3px] text-[#171717] sm:text-[28px]">
              Oups ! Page introuvable
            </h1>
            <p className="mt-[10px] font-sans font-normal text-[11px] md:text-[20px] leading-[1.45] tracking-[-0.1px] text-[#525252]">
              Il semble que la page que vous recherchez est introuvable ou
              n’existe plus.
            </p>
          </div>

          {/* CTA */}
          <Link
            href="/"
            className="mt-[28px] flex h-[44px] cursor-pointer items-center justify-center gap-2 rounded-[50px] bg-brand-purple pb-1 pl-5 pr-2 pt-1 text-[14px] font-semibold tracking-[-0.2px] text-white hover:bg-brand-purple/90 sm:h-[46px] sm:text-[15px]"
          >
            Retour à l'accueil
            <span className="flex size-[26px] shrink-0 items-center justify-center rounded-full bg-white">
              <ArrowRight className="size-2.5 text-brand-purple" />
            </span>
          </Link>
        </section>
      </Reveal>
    </>
  );
}
