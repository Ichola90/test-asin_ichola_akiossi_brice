"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import Reveal from "@/components/animation/Reveal";
import { Button } from "@/components/ui/button";

export default function Hero() {
  const router = useRouter();

  return (
    <Reveal delay={100} className="w-full">
      <section className="w-full bg-white px-4 pb-[22px] pt-[82px] text-center md:px-6 md:pb-[48px] md:pt-[112px] lg:px-8">
        <div className="mx-auto flex max-w-[980px] flex-col items-center md:mt-[40px]">
          <h1 className="font-heading text-[26px] font-medium leading-[1.1] tracking-[-0.4px] text-black md:text-[48px] md:leading-[0.98] md:tracking-[-1.4px] lg:text-[68px] lg:tracking-[-1.8px]">
            Découvrez l&apos;équipe qui vous facilite l&apos;accès aux
            répétiteurs qualifiés depuis 2025
          </h1>

          <p className="mt-[12px] max-w-[700px] font-sans text-[13px] font-normal leading-[1.8] tracking-[-0.38px] text-[#525252] md:mt-[18px] md:text-[20px] md:tracking-[-0.48px]">
            Une équipe professionnelle jeune et dynamique, qui travaille pour
            promouvoir l&apos;excellence dans nos environnements scolaires.
          </p>

          <div className="mt-[22px] flex w-full max-w-[340px] flex-col items-center gap-3 md:mt-[38px] md:max-w-none md:flex-row md:justify-center md:gap-[18px]">
            <Button
              variant="default"
              onClick={() => router.push("/offers")}
              className="h-10 w-full cursor-pointer rounded-full px-5 text-sm font-semibold md:h-13 md:w-auto md:px-6 md:text-base"
            >
              <span>Faire une demande</span>
              <div className="ml-2 flex size-5 items-center justify-center rounded-full bg-white md:ml-3 md:size-6">
                <ArrowRight className="size-3 text-brand-purple md:size-4" />
              </div>
            </Button>

            <Button
              variant="secondary"
              onClick={() => router.push("/signup")}
              className="h-10 w-full cursor-pointer rounded-full px-5 text-sm font-semibold md:h-13 md:w-auto md:px-6 md:text-base"
            >
              <span>Devenir répétiteur</span>
              <div className="ml-2 flex size-5 items-center justify-center rounded-full bg-white md:ml-3 md:size-6">
                <ArrowRight className="size-3 text-neutral-900 md:size-4" />
              </div>
            </Button>
          </div>
        </div>
      </section>
    </Reveal>
  );
}
