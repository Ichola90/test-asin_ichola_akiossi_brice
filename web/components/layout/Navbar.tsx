"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAuthToken, getDashboardUrl } from "@/lib/auth";

const NAV_LINKS = [
  { href: "/", label: "Démarches en ligne" },
  { href: "/about", label: "À propos" },
];

const BTN_CLASS =
  "h-[38px] justify-center rounded-[14px] px-4 cursor-pointer font-semibold tracking-[-0.3px] text-[13px]";

/**
 * null = pas encore déterminé (rendu serveur / premier rendu), puis true / false.
 * La lecture se fait dans useEffect pour éviter une erreur d'hydratation.
 */
function useConnecte(): { connecte: boolean | null; targetUrl: string } {
  const [etat, setEtat] = useState<{ connecte: boolean | null; targetUrl: string }>({
    connecte: null,
    targetUrl: "/usager/demandes",
  });

  useEffect(() => {
    const lire = () => {
      try {
        const token = getAuthToken();
        const url = getDashboardUrl();
        setEtat({
          connecte: Boolean(token),
          targetUrl: url,
        });
      } catch {
        setEtat({
          connecte: false,
          targetUrl: "/usager/demandes",
        });
      }
    };

    lire();
    // Met à jour la navbar si l'utilisateur se connecte / déconnecte dans un autre onglet
    window.addEventListener("storage", lire);
    return () => window.removeEventListener("storage", lire);
  }, []);

  return etat;
}

function AuthActions({
  onNavigate,
  className = "",
  buttonClassName = "",
}: {
  onNavigate?: () => void; // ferme le menu mobile
  className?: string;
  buttonClassName?: string;
}) {
  const router = useRouter();
  const { connecte, targetUrl } = useConnecte();

  const go = (href: string) => {
    onNavigate?.();
    router.push(href);
  };

  // Évite le flash des boutons « Se connecter » chez un utilisateur déjà connecté
  if (connecte === null) {
    return <div className={className} aria-hidden="true" />;
  }

  if (connecte) {
    return (
      <div className={className}>
        <Button
          variant="default"
          size="sm"
          onClick={() => go(targetUrl)}
          className={buttonClassName}
        >
          Mon espace
        </Button>
      </div>
    );
  }

  return (
    <div className={className}>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => go("/login")}
        className={buttonClassName}
      >
        Se connecter
      </Button>
      <Button
        variant="default"
        size="sm"
        onClick={() => go("/signup")}
        className={buttonClassName}
      >
        S'inscrire
      </Button>
    </div>
  );
}

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  return (
    <header className="w-full bg-white fixed top-0 left-0 right-0 z-50 py-4 px-4 md:px-8 lg:px-[150px] border-b border-[#e3efe8]">
      <div className="max-w-[1428px] mx-auto flex items-center justify-between">
        <div className="flex items-center gap-[40px] lg:gap-[64px] min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2 font-heading font-bold text-[15px] text-[#1b2a33] shrink-0"
          >
            <Image
              src="/icon.svg"
              alt="Logo de la plateforme"
              width={35}
              height={29}
              className="h-[29px] w-[35px] shrink-0 object-contain"
            />
          </Link>
          <nav className="hidden min-[884px]:flex items-center gap-4 xl:gap-8 font-medium text-[#1b2a33] text-base tracking-[-0.48px] shrink-0">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="whitespace-nowrap hover:text-brand-purple transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Desktop */}
        <AuthActions
          className="hidden min-[864px]:flex items-center gap-2 shrink-0"
          buttonClassName={BTN_CLASS}
        />

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="min-[864px]:hidden flex items-center justify-center size-8 text-[#1b2a33] shrink-0"
          aria-label="Ouvrir le menu"
          aria-expanded={mobileMenuOpen}
        >
          <Menu className="size-6" />
        </button>
      </div>

      {/* Overlay */}
      <div
        onClick={() => setMobileMenuOpen(false)}
        className={`min-[864px]:hidden fixed inset-0 bg-[#0b2a1e]/50 transition-opacity duration-300 ease-in-out ${
          mobileMenuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        aria-hidden="true"
      />

      {/* Menu mobile */}
      <div
        className={`min-[864px]:hidden fixed top-0 bottom-0 right-0 w-[85%] max-w-[320px] bg-white rounded-bl-[28px] shadow-2xl flex flex-col px-6 py-6 transition-transform duration-300 ease-in-out ${
          mobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/"
            className="flex items-center font-heading font-bold text-[15px] text-[#1b2a33] shrink-0"
            onClick={() => setMobileMenuOpen(false)}
          >
            <Image
              src="/icon.svg"
              alt="Logo de la plateforme"
              width={29}
              height={29}
              className="h-[29px] w-[29px] shrink-0 object-contain"
            />
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-center size-6 text-[#1b2a33]"
            aria-label="Fermer le menu"
          >
            <X className="size-6" />
          </button>
        </div>

        <nav className="flex flex-col gap-6 font-medium text-[#1b2a33] text-base tracking-[-0.48px] mb-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-brand-purple transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <AuthActions
          className="flex flex-col gap-3"
          buttonClassName={`${BTN_CLASS} w-full`}
          onNavigate={() => setMobileMenuOpen(false)}
        />
      </div>
    </header>
  );
}
