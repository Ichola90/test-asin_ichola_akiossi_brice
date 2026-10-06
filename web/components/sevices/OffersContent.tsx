"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  FileText,
  AlertCircle,
  CheckCircle2,
  Loader2,
  LogIn,
  UserPlus,
  Send,
  CalendarClock,
  Coins,
  ShieldCheck,
} from "lucide-react";

import OffresCards, {
  type TypeDemande,
} from "@/components/sevices/OffresCards";
import Pagination from "@/components/sevices/Pagination";
import ResultsLoader from "@/components/sevices/ResultsLoader";
import SearchBar from "@/components/sevices/SearchBar";
import SidebarFilters from "@/components/sevices/SidebarFilters";
import {
  useFiltres,
  useTypesDemande,
} from "@/lib/TypesDemandeApi";
import { setAuthSession, getAuthToken } from "@/lib/auth";

type OffreStatut = "disponible" | "indisponible";

const STATUT_OPTIONS: { value: OffreStatut; label: string }[] = [
  { value: "disponible", label: "Disponible" },
  { value: "indisponible", label: "Indisponible" },
];

const FRAIS_OPTIONS = ["Gratuit", "Payant"];

const normaliser = (texte: string) =>
  texte
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

const basculer = <T,>(liste: T[], valeur: T): T[] =>
  liste.includes(valeur)
    ? liste.filter((v) => v !== valeur)
    : [...liste, valeur];

const GRID_BASE = "grid grid-cols-1 gap-5 sm:grid-cols-2";
const GRID_COLS_AVEC_SIDEBAR = "lg:grid-cols-3";
const GRID_COLS_SANS_SIDEBAR = "lg:grid-cols-4";
const DESKTOP_QUERY = "(min-width: 1024px)";
const PAGE_SIZE = 12;
const DELAI_RECHERCHE_MS = 400;

const TYPES_ACTE_ACCEPTES = [
  { value: "acte de naissance", label: "Acte de naissance" },
  { value: "casier judiciaire", label: "Casier judiciaire (Bulletin n°3)" },
  { value: "certificat de résidence", label: "Certificat de résidence" },
];

function determinerTypeActe(libelle: string, code: string): string {
  const texte = `${libelle} ${code}`.toLowerCase();
  if (texte.includes("naissance")) return "acte de naissance";
  if (texte.includes("casier")) return "casier judiciaire";
  if (texte.includes("residence") || texte.includes("résidence"))
    return "certificat de résidence";
  return "acte de naissance";
}

function useMediaQuery(query: string, valeurServeur: boolean) {
  return useSyncExternalStore(
    (notifier) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", notifier);
      return () => mql.removeEventListener("change", notifier);
    },
    () => window.matchMedia(query).matches,
    () => valeurServeur,
  );
}

interface OffersContentProps {
  token?: string | null;
}

export default function OffersContent({ token = null }: OffersContentProps) {
  const router = useRouter();
  const [tokenActif, setTokenActif] = useState<string | null>(token);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("token");
      if (stored) setTokenActif(stored);
    } catch {
      // Ignoré
    }
  }, []);

  // Recherche
  const [searchQuery, setSearchQuery] = useState("");
  const [termeApplique, setTermeApplique] = useState("");

  useEffect(() => {
    const timer = setTimeout(
      () => setTermeApplique(searchQuery),
      DELAI_RECHERCHE_MS,
    );
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const rechercheEnCours =
    normaliser(searchQuery) !== normaliser(termeApplique);

  // Filtres
  const SERVICES = useFiltres();
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedFrais, setSelectedFrais] = useState<string[]>([]);
  const [selectedStatuts, setSelectedStatuts] = useState<OffreStatut[]>([]);
  const [panneauFiltresOuvert, setPanneauFiltresOuvert] = useState(false);
  const [panneauMobileOuvert, setPanneauMobileOuvert] = useState(false);
  const [pageCourante, setPageCourante] = useState(1);

  // Modal de demande
  const [modalOffre, setModalOffre] = useState<TypeDemande | null>(null);
  const [npi, setNpi] = useState<string>("");
  const [typeActe, setTypeActe] = useState<string>("acte de naissance");
  const [nombreCopies, setNombreCopies] = useState<number>(1);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSuccess, setModalSuccess] = useState<string | null>(null);
  const [expressEmail, setExpressEmail] = useState<string>("");
  const [expressPassword, setExpressPassword] = useState<string>("");
  const [expressLoading, setExpressLoading] = useState<boolean>(false);
  const [expressError, setExpressError] = useState<string | null>(null);

  // Responsive sidebar
  const estGrandEcran = useMediaQuery(DESKTOP_QUERY, true);
  const sidebarVisible = estGrandEcran && panneauFiltresOuvert;
  const filtresVisibles = estGrandEcran
    ? panneauFiltresOuvert
    : panneauMobileOuvert;

  const handleFilterClick = () => {
    if (estGrandEcran) {
      setPanneauFiltresOuvert((prev) => !prev);
    } else {
      setPanneauMobileOuvert((prev) => !prev);
    }
  };

  const handlePageChange = (nouvellePage: number) => {
    setPageCourante(nouvellePage);
    resultatsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const {
    data: offresDeLaPage,
    meta,
    loading,
    error,
  } = useTypesDemande({
    q: termeApplique,
    statuts: selectedStatuts,
    services: selectedServices,
    frais: selectedFrais,
    page: pageCourante,
    perPage: PAGE_SIZE,
  });

  const resultatsRef = useRef<HTMLDivElement>(null);
  const totalItems = meta?.total ?? offresDeLaPage.length;
  const pageCount = meta?.last_page ?? 1;

  // Lancement du modal de demande lorsqu'on clique sur "Demander"
  const handleRespond = (offre: TypeDemande) => {
    setModalOffre(offre);
    setTypeActe(determinerTypeActe(offre.libelle, offre.code));
    setNpi("");
    setNombreCopies(1);
    setModalError(null);
    setModalSuccess(null);
  };

  // Soumission si déjà connecté
  const handleDeposerConnecte = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{10}$/.test(npi.trim())) {
      setModalError("Le NPI doit comporter exactement 10 chiffres (ex: 1234567890).");
      return;
    }

    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
    setSubmitting(true);
    setModalError(null);

    try {
      const res = await fetch(`${apiBase}/api/v1/demandes`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenActif}`,
        },
        body: JSON.stringify({
          npi: npi.trim(),
          type_acte: typeActe,
          nombre_copies: Number(nombreCopies),
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setModalError(json.message ?? "Impossible de créer la demande.");
        return;
      }

      setModalSuccess(`Demande enregistrée avec succès ! Référence : ${json.data.reference}`);
      setTimeout(() => {
        router.push("/usager/demandes");
      }, 1500);
    } catch {
      setModalError("Erreur réseau lors de la transmission de la demande.");
    } finally {
      setSubmitting(false);
    }
  };

  // Sauvegarde et redirection pour l'usager NON connecté
  const handleSauvegarderEtRediriger = (destination: "/login" | "/signup") => {
    if (npi.trim() && !/^\d{10}$/.test(npi.trim())) {
      setModalError("Le NPI doit comporter exactement 10 chiffres s'il est renseigné.");
      return;
    }

    try {
      sessionStorage.setItem(
        "pending_demande",
        JSON.stringify({
          npi: npi.trim() || "1234567890",
          type_acte: typeActe,
          nombre_copies: Number(nombreCopies) || 1,
          libelle: modalOffre?.libelle,
        })
      );
    } catch {
      // Ignoré
    }

    router.push(`${destination}?redirect=/usager/demandes`);
  };

  const sidebarProps = {
    subjects: SERVICES,
    levels: FRAIS_OPTIONS,
    selectedSubjects: selectedServices,
    selectedLevels: selectedFrais,
    onSubjectToggle: (service: string) =>
      setSelectedServices((l) => basculer(l, service)),
    onLevelToggle: (frais: string) =>
      setSelectedFrais((l) => basculer(l, frais)),
    onReset: () => {
      setSelectedServices([]);
      setSelectedFrais([]);
    },
    subjectsTitle: "Services",
    levelsTitle: "Frais",
  };

  const gridClassName = `${GRID_BASE} ${
    sidebarVisible ? GRID_COLS_AVEC_SIDEBAR : GRID_COLS_SANS_SIDEBAR
  }`;

  const afficherLoader = rechercheEnCours || (loading && !meta);

  return (
    <>
      <SearchBar
        searchQuery={searchQuery}
        badgeOptions={STATUT_OPTIONS}
        selectedBadges={selectedStatuts}
        filtersVisible={filtresVisibles}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => setTermeApplique(searchQuery)}
        onFilterClick={handleFilterClick}
        onBadgeToggle={(statut) =>
          setSelectedStatuts((l) => basculer(l, statut))
        }
      />

      <div className="mx-auto w-full max-w-[1140px] px-4 pb-20 pt-10 md:px-8 md:pb-28 md:pt-14">
        {panneauMobileOuvert && (
          <div className="mb-8 lg:hidden">
            <SidebarFilters {...sidebarProps} mobile />
          </div>
        )}

        <div className="flex items-start gap-8">
          {sidebarVisible && <SidebarFilters {...sidebarProps} />}

          <div
            ref={resultatsRef}
            aria-busy={afficherLoader || loading}
            className="min-w-0 flex-1 scroll-mt-[200px]"
          >
            {afficherLoader ? (
              <ResultsLoader />
            ) : error ? (
              <div
                role="alert"
                className="py-16 text-center font-sans text-[14px] tracking-[-0.25px] text-[#b42318]"
              >
                <p>
                  Impossible de charger les démarches. Vérifiez votre connexion
                  puis réessayez.
                </p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-4 rounded-full border border-[#d9d9d9] px-4 py-2 text-[12px] font-medium text-[#171717] transition-colors hover:bg-neutral-100"
                >
                  Réessayer
                </button>
              </div>
            ) : offresDeLaPage.length > 0 ? (
              <>
                <div
                  className={`${gridClassName} transition-opacity ${
                    loading ? "opacity-60" : "opacity-100"
                  }`}
                >
                  {offresDeLaPage.map((offre) => (
                    <OffresCards
                      key={offre.id}
                      offre={offre}
                      onRespond={handleRespond}
                    />
                  ))}
                </div>

                <Pagination
                  page={pageCourante}
                  pageCount={pageCount}
                  totalItems={totalItems}
                  pageSize={PAGE_SIZE}
                  onPageChange={handlePageChange}
                />
              </>
            ) : (
              <p className="py-16 text-center font-sans text-[14px] tracking-[-0.25px] text-[#5c5c5c]">
                Aucune démarche ne correspond à votre recherche.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* MODAL DU PROCESSUS DE DEMANDE (CONNECTÉ OU NON CONNECTÉ) */}
      {modalOffre && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            {/* Entête du modal */}
            <div className="bg-gradient-to-r from-[#005c37] to-[#007a49] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FileText className="size-5 shrink-0 text-[#fcd116]" />
                <div>
                  <h3 className="text-base font-bold leading-tight">
                    Faire une demande en ligne
                  </h3>
                  <p className="text-xs text-white/80 mt-0.5 line-clamp-1">
                    {modalOffre.libelle}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setModalOffre(null)}
                className="rounded-full p-1 text-white/80 hover:bg-white/20 transition"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Badges démarche */}
              <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-700">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-[#007a49]" />
                  <span className="font-semibold">{modalOffre.service.libelle}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CalendarClock className="size-4 text-slate-500" />
                  <span>Délai : {modalOffre.delai_jours} jour(s)</span>
                </div>
                <div className="flex items-center gap-1.5 font-semibold text-[#007a49]">
                  <Coins className="size-4" />
                  <span>
                    {Number(modalOffre.frais) === 0 ? "Gratuit" : `${modalOffre.frais} FCFA`}
                  </span>
                </div>
              </div>

              {/* Erreur ou Succès */}
              {modalError && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs font-medium text-rose-700 flex items-center gap-2">
                  <AlertCircle className="size-4 shrink-0" />
                  {modalError}
                </div>
              )}

              {modalSuccess && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs font-medium text-emerald-700 flex items-center gap-2">
                  <CheckCircle2 className="size-4 shrink-0" />
                  {modalSuccess}
                </div>
              )}

              {/* Formulaire des paramètres de la demande */}
              <div className="space-y-3.5">
                {/* Type d'acte */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Type d&apos;acte administratif <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={typeActe}
                    onChange={(e) => setTypeActe(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 p-2.5 text-sm text-slate-900 focus:border-[#007a49] focus:outline-none focus:ring-1 focus:ring-[#007a49] bg-white font-medium"
                  >
                    {TYPES_ACTE_ACCEPTES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* NPI */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Numéro Personnel d&apos;Identification (NPI){" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-xs font-mono text-slate-500">
                      {npi.length}/10 chiffres
                    </span>
                  </div>
                  <input
                    type="text"
                    value={npi}
                    onChange={(e) =>
                      setNpi(e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="Ex : 1234567890 (exactement 10 chiffres)"
                    maxLength={10}
                    className="w-full rounded-lg border border-slate-300 p-2.5 text-sm font-mono text-slate-900 focus:border-[#007a49] focus:outline-none focus:ring-1 focus:ring-[#007a49]"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Identifiant requis pour l&apos;authentification de votre état civil.
                  </p>
                </div>

                {/* Copies */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Nombre d&apos;exemplaires souhaités <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={nombreCopies}
                      onChange={(e) =>
                        setNombreCopies(
                          Math.max(1, Math.min(5, Number(e.target.value)))
                        )
                      }
                      className="w-24 rounded-lg border border-slate-300 p-2.5 text-sm text-center font-bold text-slate-900 focus:border-[#007a49] focus:outline-none focus:ring-1 focus:ring-[#007a49]"
                    />
                    <span className="text-xs text-slate-500">
                      Entre 1 et 5 copies officielles certifiées.
                    </span>
                  </div>
                </div>
              </div>

              {/* SECTION CAS 1 : L'usager EST connecté */}
              {tokenActif ? (
                <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOffre(null)}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={handleDeposerConnecte}
                    disabled={submitting || npi.length !== 10}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#007a49] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005c37] shadow-sm transition disabled:opacity-50"
                  >
                    {submitting ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Send className="size-4" />
                    )}
                    Confirmer et déposer ma demande
                  </button>
                </div>
              ) : (
                /* SECTION CAS 2 : L'usager N'EST PAS connecté (Point d'entrée pour les non-connectés) */
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 mb-4 text-xs text-amber-900">
                    <p className="font-semibold flex items-center gap-1.5 text-amber-800 mb-1">
                      <LogIn className="size-4" />
                      Identification requise pour finaliser la démarche
                    </p>
                    <p className="text-amber-800/90 leading-relaxed">
                      Pour enregistrer officiellement votre demande et suivre son instruction en temps réel,
                      vous devez être connecté. Vos choix seront automatiquement conservés !
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleSauvegarderEtRediriger("/login")}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#007a49] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#005c37] transition"
                    >
                      <LogIn className="size-4" />
                      Se connecter pour finaliser
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSauvegarderEtRediriger("/signup")}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 shadow-sm hover:bg-slate-50 transition"
                    >
                      <UserPlus className="size-4 text-[#007a49]" />
                      Créer un compte usager
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
