import Link from "next/link";
import { Phone, Mail } from "lucide-react";
import { FaInstagram, FaFacebookF, FaLinkedinIn } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import Reveal from "@/components/animation/Reveal";
import Image from "next/image";

export default function Footer() {
  return (
    <Reveal delay={100} className="w-full">
      <footer className="w-full bg-[#0b2a1e] text-white pt-[56px] pb-[32px] md:pt-[80px] md:pb-[40px] px-4 md:px-8 lg:px-[150px] font-sans">
        <div className="max-w-[1428px] mx-auto flex flex-col gap-[40px] md:gap-[60px]">
          {/* Top Section - Links & Info */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-2 lg:grid-cols-4 md:gap-12 lg:gap-[40px]">
            {/* Column 1 */}
            <div className="flex flex-col gap-4">
              <h3 className="whitespace-nowrap font-medium text-[18px] md:text-2xl tracking-[-0.54px] md:tracking-[-0.72px]">
                Administratifs
              </h3>
              <div className="flex flex-col gap-2 text-[#a9bdb3] text-[13px] md:text-[14px] tracking-[-0.4px] md:tracking-[-0.42px]">
                <Link href="#" className="hover:text-white transition-colors">
                  Acte de naissance
                </Link>
                <Link href="#" className="hover:text-white transition-colors">
                  Attestation de résidence
                </Link>
                <Link href="#" className="hover:text-white transition-colors">
                  Duplicata de pièce
                </Link>
                <Link href="#" className="hover:text-white transition-colors">
                  Suivi de ma demande
                </Link>
              </div>
            </div>

            {/* Column 2 */}
            <div className="flex flex-col gap-4">
              <h3 className="whitespace-nowrap font-medium text-[18px] md:text-2xl tracking-[-0.54px] md:tracking-[-0.72px]">
                Navigation
              </h3>
              <div className="flex flex-col gap-2 text-[#a9bdb3] text-[13px] md:text-[14px] tracking-[-0.4px] md:tracking-[-0.42px]">
                <Link href="#" className="hover:text-white transition-colors">
                  A propos
                </Link>
                <Link href="#" className="hover:text-white transition-colors">
                  FAQ
                </Link>
              </div>
            </div>

            {/* Column 3 */}
            <div className="col-span-2 md:col-span-1 flex flex-col gap-4">
              <h3 className="whitespace-nowrap font-medium text-[18px] md:text-2xl tracking-[-0.54px] md:tracking-[-0.72px]">
                Contactez-nous
              </h3>
              <div className="flex flex-col gap-4 text-white text-sm tracking-[-0.42px]">
                <div className="flex items-center gap-2">
                  <Phone className="size-4 text-[#fcd116]" />
                  <span>+229 01 00 00 00 00</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="size-4 text-[#fcd116]" />
                  <span>contact@usagers-demo.bj</span>
                </div>
                <p className="text-[#a9bdb3] text-[14px] md:text-base tracking-[-0.42px] md:tracking-[-0.48px] mt-2">
                  Cotonou, République du Bénin
                </p>
              </div>
            </div>

            {/* Column 4 */}
            <div className="col-span-2 md:col-span-1 flex flex-col gap-4">
              <h3 className="whitespace-nowrap font-medium text-[18px] md:text-2xl tracking-[-0.54px] md:tracking-[-0.72px]">
                Suivez nous
              </h3>
              <div className="flex items-center gap-2 md:gap-3">
                <Link
                  href="#"
                  className="bg-[#e8f3ec] text-[#0b2a1e] rounded-full size-8 md:size-9 flex items-center justify-center hover:bg-[#fcd116] transition-colors"
                >
                  <FaInstagram className="size-3.5 md:size-4" />
                </Link>
                <Link
                  href="#"
                  className="bg-[#e8f3ec] text-[#0b2a1e] rounded-full size-8 md:size-9 flex items-center justify-center hover:bg-[#fcd116] transition-colors"
                >
                  <FaFacebookF className="size-3.5 md:size-4" />
                </Link>
                <Link
                  href="#"
                  className="bg-[#e8f3ec] text-[#0b2a1e] rounded-full size-8 md:size-9 flex items-center justify-center hover:bg-[#fcd116] transition-colors"
                >
                  <FaLinkedinIn className="size-3.5 md:size-4" />
                </Link>
                <Link
                  href="#"
                  className="bg-[#e8f3ec] text-[#0b2a1e] rounded-full size-8 md:size-9 flex items-center justify-center hover:bg-[#fcd116] transition-colors"
                >
                  <FaXTwitter className="size-3.5 md:size-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="w-full h-px bg-[#1d4435]" />

          {/* Bottom Section */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-6 w-full text-[#a9bdb3] text-base tracking-[-0.48px]">
            <Link
              href="/"
              className="hidden md:block font-heading font-bold text-2xl tracking-tighter text-white"
            >
              <Image
                src="/icon.svg"
                alt="Logo de la plateforme"
                width={34}
                height={35}
                className=" shrink-0 object-contain"
              />
            </Link>

            <div className="flex flex-col md:flex-row md:flex-wrap items-start md:items-center justify-center gap-3 md:gap-8 text-[13px] md:text-[14px] tracking-[-0.4px] md:tracking-[-0.42px]">
              <span className="text-[#7f968b]">© 2026</span>
              <Link href="#" className="hover:text-white transition-colors">
                Mentions Légales
              </Link>
              <Link href="#" className="hover:text-white transition-colors">
                Accessibilité
              </Link>
              <Link href="#" className="hover:text-white transition-colors">
                Conditions d'utilisation
              </Link>
              <Link href="#" className="hover:text-white transition-colors">
                Politique de confidentialité
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </Reveal>
  );
}
