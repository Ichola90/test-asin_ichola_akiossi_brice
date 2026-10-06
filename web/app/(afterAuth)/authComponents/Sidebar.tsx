"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  AlignLeft,
  AtSign,
  Feather,
  ScanSearch,
  MessageSquare,
  CreditCard,
  Type,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronDown,
  User,
  BadgeCheck,
  LayoutGrid,
  GraduationCap,
  Briefcase,
  Target,
  CalendarCheck,
} from "lucide-react";
import { clearAuthSession } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
const API_URL = `${API_BASE}/api/v1`;

interface MeResponse {
  data: {
    id: number;
    email: string;
    type_compte: "usager" | "agent";
    profil?: {
      nom?: string;
      prenoms?: string;
    } | null;
  };
}

function getDisplayName(me: MeResponse["data"] | null): string {
  if (!me) return "";
  const prenoms = me.profil?.prenoms?.trim() ?? "";
  const nom = me.profil?.nom?.trim() ?? "";
  const full = `${prenoms} ${nom}`.trim();
  return full || me.email;
}

// Routes affichées uniquement quand l'URL contient "/agent"
const AGENT_NAV_ITEMS = [
  { href: "/agent/demandes", label: "Gestion des actes", icon: ScanSearch },
];

// Routes affichées uniquement quand l'URL contient "/usager"
const USAGER_NAV_ITEMS = [
  { href: "/usager/demandes", label: "Mes démarches", icon: ScanSearch },
];

const EXPANDED_WIDTH = 224;
const COLLAPSED_WIDTH = 76;

function Tooltip({ label, visible }: { label: string; visible: boolean }) {
  if (!visible) return null;
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2
      translate-x-[-4px] scale-95 whitespace-nowrap rounded-md bg-[#1b2a33] px-2.5 py-1.5
      text-[11px] font-medium text-white opacity-0 shadow-lg shadow-black/20
      transition-all duration-150 ease-out
      group-hover:translate-x-0 group-hover:scale-100 group-hover:opacity-100
      before:absolute before:right-full before:top-1/2 before:-translate-y-1/2
      before:border-4 before:border-transparent before:border-r-[#1b2a33]"
    >
      {label}
    </span>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [me, setMe] = useState<MeResponse["data"] | null>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Section déterminée à partir de l'URL : les items du menu ne s'affichent
  // que si le chemin correspond bien à leur espace (agent vs usager).
  const isAgentSection = pathname?.startsWith("/agent") ?? false;
  const isUsagerSection =
    !isAgentSection && (pathname?.startsWith("/usager") ?? false);

  const navItems = isAgentSection
    ? AGENT_NAV_ITEMS
    : isUsagerSection
      ? USAGER_NAV_ITEMS
      : [];

  const roleLabel = isUsagerSection ? "Usager" : "Agent";
  const displayName = getDisplayName(me) || "Utilisateur";

  // Pas de persistance : le sidebar est toujours déplié au chargement de la page
  useEffect(() => {
    document.documentElement.style.setProperty(
      "--sidebar-width",
      `${collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH}px`,
    );
  }, [collapsed]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setProfileMenuOpen(false);
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  // Charge l'utilisateur connecté depuis l'API
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    // Affichage immédiat avec l'utilisateur stocké à la connexion
    try {
      const stored = localStorage.getItem("user");
      if (stored) setMe(JSON.parse(stored));
    } catch {
      /* JSON invalide : ignoré */
    }

    const controller = new AbortController();

    fetch(`${API_URL}/me`, {
      headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then(async (res) => {
        if (res.status === 401) {
          // Token expiré ou invalide
          clearAuthSession();
          router.replace("/login");
          return;
        }
        if (!res.ok) return;
        const json: MeResponse = await res.json();
        setMe(json.data);
      })
      .catch(() => {
        /* requête annulée ou serveur injoignable : on garde l'affichage par défaut */
      });

    return () => controller.abort();
  }, [router]);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setProfileMenuOpen(false);

    let result: "success" | "error" | "offline" = "success";

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API_URL}/logout`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      // 204 = succès (corps vide), 401 = session déjà expirée (on déconnecte quand même)
      if (!res.ok && res.status !== 401) result = "error";
    } catch {
      result = "offline";
    } finally {
      clearAuthSession();
      // Message lu et affiché par la page de login
      sessionStorage.setItem("logout_toast", result);
      setLoggingOut(false);
      router.replace("/login");
    }
  }

  return (
    <aside
      style={{ width: collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH }}
      className="hidden min-[850px]:flex fixed top-0 left-0 h-screen flex-col
      bg-gradient-to-b from-[#005c37] to-[#007a49] px-3 py-5 z-40
      transition-[width] duration-300 ease-in-out overflow-visible"
    >
      <button
        type="button"
        onClick={() => setCollapsed((prev) => !prev)}
        aria-label={collapsed ? "Déplier le menu" : "Réduire le menu"}
        aria-pressed={collapsed}
        className="absolute -right-3 top-9 flex size-6 items-center justify-center rounded-full
        bg-white text-[#006b3f] shadow-md outline-none ring-1 ring-black/5
        transition-transform duration-300 ease-in-out hover:scale-110
        focus-visible:ring-2 focus-visible:ring-[#006b3f] active:scale-95"
      >
        <ChevronLeft
          className={`size-3.5 cursor-pointer transition-transform duration-300 ease-in-out ${
            collapsed ? "rotate-180" : "rotate-0"
          }`}
          strokeWidth={2.5}
        />
      </button>

      <Link
        href="/"
        className="mb-5 flex items-center gap-2 rounded-md px-1 text-white font-bold outline-none focus-visible:ring-2 focus-visible:ring-white/60"
      >
        <Image
          src="/icon.svg"
          alt="Logo test case"
          width={30}
          height={34}
          priority
          className={`h-auto shrink-0 object-contain ${
            collapsed ? "w-[30px]" : "w-[30px]"
          }`}
        />
      </Link>

      <nav className="flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              aria-label={collapsed ? label : undefined}
              className={`group relative flex items-center gap-2.5 rounded-[8px] px-2.5 py-[7px] text-[12px] font-medium
              tracking-[-0.1px] outline-none transition-colors duration-150 ease-out
              focus-visible:ring-2 focus-visible:ring-white/60
              active:opacity-80 ${collapsed ? "justify-center" : ""} ${
                isActive
                  ? collapsed
                    ? "bg-transparent text-[#fcd116] hover:bg-black/10"
                    : "bg-[#fcd116] text-[#0b2e1f]"
                  : collapsed
                    ? "bg-transparent text-white hover:bg-black/10"
                    : "bg-black/10 text-white hover:bg-black/5"
              }`}
            >
              <Icon
                className="size-[15px] shrink-0 transition-[color,filter] duration-150 ease-out
                group-hover:text-white group-hover:drop-shadow-[0_1px_3px_rgba(0,0,0,0.55)]"
                strokeWidth={2}
              />
              <span
                className={`truncate overflow-hidden whitespace-nowrap transition-all duration-200 ${
                  collapsed ? "max-w-0 opacity-0" : "max-w-[140px] opacity-100"
                }`}
              >
                {label}
              </span>
              <Tooltip label={label} visible={collapsed} />
            </Link>
          );
        })}
      </nav>

      <div className="flex-1" />

      <div ref={profileRef} className="relative">
        {profileMenuOpen && (
          <div
            role="menu"
            className={`absolute flex flex-col gap-0.5 rounded-[10px] bg-white p-1 shadow-xl
            animate-in fade-in duration-150 ${
              collapsed
                ? "left-[calc(100%+8px)] bottom-0 w-40 slide-in-from-left-2"
                : "bottom-[calc(100%+6px)] left-0 right-0 slide-in-from-bottom-2"
            }`}
          >
            <Link
              href={
                isUsagerSection ? "/usager/profil" : "/agent/profil"
              }
              role="menuitem"
              onClick={() => setProfileMenuOpen(false)}
              className="flex items-center gap-2 rounded-[8px] px-2.5 py-2 text-[11px] font-medium
              text-[#1b2a33] outline-none transition-colors hover:bg-[#e8f3ec] focus-visible:bg-[#e8f3ec]"
            >
              <Settings className="size-[13px]" strokeWidth={2} />
              Paramètres
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center cursor-pointer  gap-2 rounded-[8px] px-2.5 py-2 text-[11px] font-medium
              text-red-600 outline-none transition-colors hover:bg-red-50 focus-visible:bg-red-50
              disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut className="size-[13px] cursor-pointer " strokeWidth={2} />
              {loggingOut ? "Déconnexion..." : "Se déconnecter"}
            </button>
          </div>
        )}

        <div className="group relative">
          <button
            type="button"
            onClick={() => setProfileMenuOpen((prev) => !prev)}
            aria-expanded={profileMenuOpen}
            aria-haspopup="menu"
            aria-label={collapsed ? `${displayName} — ${roleLabel}` : undefined}
            className={`flex w-full items-center gap-2 rounded-[8px] px-2 py-2 outline-none
             transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-white/60
             active:opacity-80 ${
               collapsed
                 ? "justify-center bg-transparent hover:bg-transparent"
                 : "bg-[#003d26] hover:bg-[#003d26]"
             }`}
          >
            <div className="relative shrink-0">
              <div className="relative size-7 overflow-hidden rounded-full bg-white/30">
                <Image
                  src="/images/hero/tutor.jpg"
                  alt="Photo de profil"
                  fill
                  className="object-cover"
                />
              </div>
              {/* Chevron accolé à la photo en mode réduit */}
              {collapsed && (
                <span
                  className={`absolute -bottom-0.5 -right-0.5 flex size-3.5 items-center justify-center
                  rounded-full bg-white text-[#006b3f] shadow-sm ring-2 ring-[#006b3f]/30
                  transition-transform duration-200 ease-out ${
                    profileMenuOpen ? "rotate-180" : "rotate-0"
                  }`}
                >
                  <ChevronDown className="size-2" strokeWidth={3} />
                </span>
              )}
            </div>

            <div
              className={`min-w-0 flex-1 text-left overflow-hidden whitespace-nowrap transition-all duration-200 ${
                collapsed ? "max-w-0 opacity-0" : "max-w-[140px] opacity-100"
              }`}
            >
              <p className="truncate text-[11px] font-semibold text-white">
                {displayName}
              </p>
              <p className="truncate text-[9px] text-white/70">{roleLabel}</p>
            </div>

            {/* Chevron de sélection en mode déplié, juste après le nom */}
            {!collapsed && (
              <ChevronDown
                className={`size-3.5 cursor-pointer shrink-0 text-white/70 transition-transform duration-200 ease-out ${
                  profileMenuOpen ? "rotate-180 text-white" : "rotate-0"
                }`}
                strokeWidth={2.5}
              />
            )}
          </button>
          <Tooltip label={displayName} visible={collapsed} />
        </div>
      </div>
    </aside>
  );
}
