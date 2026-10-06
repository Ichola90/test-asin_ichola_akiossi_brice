"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Contact() {
  return (
    <main className="h-screen w-screen overflow-hidden bg-white p-[8px]">
      <style jsx global>{`
        @keyframes fadeSlideLeft {
          from {
            opacity: 0;
            transform: translateX(-48px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes fadeSlideRight {
          from {
            opacity: 0;
            transform: translateX(48px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .fade-left {
          opacity: 0;
          animation: fadeSlideLeft 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .fade-right {
          opacity: 0;
          animation: fadeSlideRight 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      <div className="mx-auto flex h-full w-full max-w-[980px] flex-col items-center justify-center gap-[48px] min-[800px]:flex-row min-[800px]:items-center min-[800px]:justify-start min-[800px]:gap-[114px]">
        {/* Bloc image */}
        <div
          className="fade-left hidden h-full w-full max-w-[480px] shrink-0 items-center justify-center overflow-hidden rounded-[18px] bg-neutral-200 min-[800px]:block min-[800px]:w-[480px]"
          style={{ animationDelay: "0s" }}
        >
          <Image
            src="/images/hero/img1.jpg"
            alt="Étudiant satisfait"
            width={420}
            height={640}
            className="h-full w-full object-cover object-[center_top]"
            priority
          />
        </div>

        {/* Bloc formulaire */}
        <div className="flex h-full w-full max-w-[500px] flex-col items-center overflow-hidden px-0 py-[8px]">
          <div className="my-auto flex w-full max-w-[500px] flex-col gap-0">
            {/* Logo */}
            <div
              className="fade-right mb-[12px] flex h-[29px] w-full max-w-[500px] items-center justify-center"
              style={{ animationDelay: "0.05s" }}
            >
              <Link
                href="/"
                aria-label="Retour à l'accueil"
                className="inline-flex h-[29px] w-fit items-center justify-center"
              >
                <Image
                  src="/logo.svg"
                  alt="Logo AlloMonRep"
                  width={500}
                  height={29}
                  className="h-[29px] w-[190px] cursor-pointer object-contain"
                />
              </Link>
            </div>

            {/* Titre */}
            <div
              className="fade-right flex w-full max-w-[500px] flex-col items-center gap-[5px] text-center"
              style={{ animationDelay: "0.2s" }}
            >
              <h2 className="font-sans text-[21px] font-semibold leading-[1.2] tracking-[-0.5px] text-[#333333] ">
                Au plaisir de vous lire
              </h2>
              <p className="font-sans text-[12px] leading-[1.35] text-neutral-400">
                N&apos;hésitez pas à nous contacter. Nous prenons en compte tous
                vos retours, plaintes et suggestions.
              </p>
            </div>

            {/* Formulaire */}
            <form
              className="fade-right flex w-full max-w-[500px] flex-col gap-[8px]"
              style={{ animationDelay: "0.5s" }}
            >
              <div className="flex h-[73px] w-full flex-col gap-[4px]">
                <label
                  className="text-[11px] font-medium text-neutral-500"
                  htmlFor="nom"
                >
                  Nom complet <span>*</span>
                </label>
                <input
                  id="nom"
                  name="nom"
                  type="text"
                  placeholder="Votre nom"
                  className="h-[34px] w-full rounded-[42px] border border-neutral-200 bg-white px-4 text-[13px] text-[#0a0a0a] outline-none placeholder:text-neutral-400 focus:border-[#9333ea]"
                />
              </div>

              <div className="flex h-[73px] w-full flex-col gap-[4px]">
                <label
                  className="text-[11px] font-medium text-neutral-500"
                  htmlFor="email"
                >
                  Adresse Email <span>*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Votre email"
                  className="h-[34px] w-full rounded-[42px] border border-neutral-200 bg-white px-4 text-[13px] text-[#0a0a0a] outline-none placeholder:text-neutral-400 focus:border-[#9333ea]"
                />
              </div>

              <div className="flex h-[73px] w-full flex-col gap-[4px]">
                <label
                  className="text-[11px] font-medium text-neutral-500"
                  htmlFor="objet"
                >
                  Objet <span>*</span>
                </label>
                <input
                  id="objet"
                  name="objet"
                  type="text"
                  placeholder="Votre objet"
                  className="h-[34px] w-full rounded-[42px] border border-neutral-200 bg-white px-4 text-[13px] text-[#0a0a0a] outline-none placeholder:text-neutral-400 focus:border-[#9333ea]"
                />
              </div>

              <div className="flex h-[73px] w-full flex-col gap-[4px]">
                <label
                  className="text-[11px] font-medium text-neutral-500"
                  htmlFor="message"
                >
                  Message <span>*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  placeholder="Votre message"
                  className="h-[90px] w-full rounded-2xl border border-neutral-200 bg-white p-2 text-[13px] text-[#0a0a0a] outline-none placeholder:text-neutral-400 focus:border-[#9333ea]"
                />
              </div>

              <button
                type="submit"
                className="mt-[2px] flex h-[38px] w-full cursor-pointer items-center justify-center gap-[6px] rounded-[42px] bg-[#9333ea] pl-5 pr-2 text-[13px] font-semibold tracking-[-0.3px] text-white hover:bg-[#9333ea]/90"
              >
                Soumettre
                <span className="flex size-[20px] shrink-0 items-center justify-center rounded-full bg-white">
                  <ArrowRight className="size-[10px] text-[#9333ea]" />
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
