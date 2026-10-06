"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  CreditCard,
  User,
  LayoutGrid,
  AtSign,
  Feather,
  ScanSearch,
  MessageSquare,
  Type,
  GraduationCap,
  Briefcase,
  BadgeCheck,
  Target,
  CalendarCheck,
} from "lucide-react";

// Routes affichées uniquement quand l'URL contient "/agent"
const AGENT_NAV_ITEMS = [
  { href: "/", label: "Accueil", icon: Home },
  { href: "/agent/demandes", label: "Traitement", icon: ScanSearch },
];

// Routes affichées uniquement quand l'URL contient "/usager"
const USAGER_NAV_ITEMS = [
  { href: "/", label: "Accueil", icon: Home },
  { href: "/usager/demandes", label: "Mes démarches", icon: ScanSearch },
];

export default function MobileFooterNav() {
  const pathname = usePathname();

  // Section déterminée à partir de l'URL, comme dans le Sidebar
  const isAgentSection = pathname?.startsWith("/agent") ?? false;
  const isUsagerSection =
    !isAgentSection && (pathname?.startsWith("/usager") ?? false);

  const navItems = isAgentSection
    ? AGENT_NAV_ITEMS
    : isUsagerSection
      ? USAGER_NAV_ITEMS
      : USAGER_NAV_ITEMS;

  return (
    // Visible uniquement en dessous de 850px (mobile + tablette)
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 overflow-x-auto border-t border-neutral-100 bg-white
      pb-[calc(env(safe-area-inset-bottom)+8px)] pt-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden min-[850px]:hidden"
      aria-label="Navigation mobile"
    >
      <div className="flex w-max min-w-full items-stretch gap-1 px-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const currentPath = pathname ?? "";
          const isActive =
            currentPath === href || currentPath.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-[56px] min-w-[72px] flex-col items-center justify-center gap-1 rounded-lg px-2 py-1.5
              text-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-violet-300
              active:opacity-70 ${
                isActive
                  ? "text-violet-600"
                  : "text-neutral-500 hover:text-neutral-700"
              }`}
            >
              <Icon
                className="size-[22px] shrink-0"
                strokeWidth={isActive ? 2.25 : 1.75}
              />
              <span
                className={`block max-w-[64px] text-[10px] leading-tight ${isActive ? "font-semibold" : "font-medium"}`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
