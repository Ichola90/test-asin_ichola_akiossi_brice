"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
  ShieldCheck,
  LogIn,
  UserPlus,
  Sparkles,
  ArrowRight,
  X,
  Copy,
  Layers,
  HelpCircle,
} from "lucide-react";
import { getAuthToken, getAuthUser, setAuthSession } from "@/lib/auth";

const SLIDES = [
  {
    src: "/images/hero/banner-1.svg",
    alt: "Illustration : dépôt d'une demande en ligne",
    tagline: "Dépôt d'acte 100% digitalisé",
  },
  {
    src: "/images/hero/banner-2.svg",
    alt: "Illustration : suivi des étapes d'une demande",
    tagline: "Instruction et suivi en temps réel",
  },
  {
    src: "/images/hero/banner-3.svg",
    alt: "Illustration : identité et données protégées",
    tagline: "Sécurité & authenticité d'état civil",
  },
];

const AUTOPLAY_MS = 4000;

const TYPES_ACTE = [
  {
    value: "acte de naissance",
    label: "Acte de naissance",
    description: "Extrait ou copie intégrale certifiée",
    frais: "1 000 FCFA",
    delai: "3 jours ouvrés",
  },
  {
    value: "casier judiciaire",
    label: "Casier judiciaire (Bulletin n°3)",
    description: "Relevé des condamnations pénales",
    frais: "Gratuit",
    delai: "2 jours ouvrés",
  },
  {
    value: "certificat de résidence",
    label: "Certificat de résidence",
    description: "Attestation légale de domicile",
    frais: "Gratuit",
    delai: "1 jour ouvré",
  },
];

interface DemandeCree {
  id: number;
  reference: string;
  npi: string;
  type_acte: string;
  nombre_copies: number;
  statut: string;
  soumise_le: string;
}

export default function HeroTitle() {
  const router = useRouter();

  // Carousel
  const [index, setIndex] = useState(0);
  const total = SLIDES.length;

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % total);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [index, total]);

  const goPrev = () => setIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setIndex((prev) => (prev + 1) % total);

  // Authentification
  const [tokenActif, setTokenActif] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    try {
      const token = getAuthToken();
      const user = getAuthUser();
      setTokenActif(token);
      setUserRole(user?.type_compte ?? null);
    } catch {
      // Ignoré
    }
  }, []);

  // Formulaire rapide
  const [typeActe, setTypeActe] = useState<string>("acte de naissance");
  const [npi, setNpi] = useState<string>("");
  const [nombreCopies, setNombreCopies] = useState<number>(1);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Modals
  const [modalSuccess, setModalSuccess] = useState<DemandeCree | null>(null);
  const [modalAuth, setModalAuth] = useState<boolean>(false);
  const [copiedRef, setCopiedRef] = useState<boolean>(false);

  // Connexion express dans la modal
  const [expressEmail, setExpressEmail] = useState<string>("");
  const [expressPassword, setExpressPassword] = useState<string>("");
  const [expressLoading, setExpressLoading] = useState<boolean>(false);
  const [expressError, setExpressError] = useState<string | null>(null);

  const selectedActeDetails =
    TYPES_ACTE.find((t) => t.value === typeActe) ?? TYPES_ACTE[0];

  // Soumission de la demande depuis le Hero
  const handleSoumettreDemande = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanNpi = npi.trim();
    if (!/^\d{10}$/.test(cleanNpi)) {
      setFormError("Le NPI doit comporter exactement 10 chiffres (ex: 1234567890).");
      return;
    }

    if (nombreCopies < 1 || nombreCopies > 5) {
      setFormError("Le nombre d'exemplaires doit être compris entre 1 et 5.");
      return;
    }

    // Si utilisateur connecté
    if (tokenActif) {
      if (userRole === "agent") {
        setFormError(
          "Vous êtes connecté avec un compte Agent administratif. Seuls les usagers peuvent déposer des demandes d'actes."
        );
        return;
      }

      await executerDepot(tokenActif, cleanNpi, typeActe, nombreCopies);
    } else {
      // Utilisateur non connecté : ouvrir la modal de finalisation
      setExpressError(null);
      setModalAuth(true);
    }
  };

  // Appel API de dépôt d'une demande
  const executerDepot = async (
    token: string,
    valNpi: string,
    valType: string,
    valCopies: number
  ) => {
    setSubmitting(true);
    setFormError(null);

    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

    try {
      const res = await fetch(`${apiBase}/api/v1/demandes`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          npi: valNpi,
          type_acte: valType,
          nombre_copies: valCopies,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        if (json.errors) {
          const firstErr = Object.values(json.errors)[0] as string[];
          setFormError(firstErr?.[0] ?? json.message ?? "Erreur de validation.");
        } else {
          setFormError(json.message ?? "Impossible de créer la demande.");
        }
        return false;
      }

      setModalSuccess(json.data);
      setModalAuth(false);
      setNpi("");
      setNombreCopies(1);
      return true;
    } catch {
      setFormError("Erreur réseau lors de la transmission de la demande.");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  // Connexion express depuis la modal
  const handleExpressLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setExpressLoading(true);
    setExpressError(null);

    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

    try {
      const res = await fetch(`${apiBase}/api/v1/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: expressEmail.trim(),
          password: expressPassword,
          device_name: "web_client_entrypoint",
        }),
      });

      const json = await res.json();

      if (!res.ok || !json.meta?.token) {
        setExpressError(
          json.message ?? "Identifiants incorrects ou compte introuvable."
        );
        setExpressLoading(false);
        return;
      }

      // Enregistrer la session
      setAuthSession(json.meta.token, json.data);
      setTokenActif(json.meta.token);
      setUserRole(json.data.type_compte);

      if (json.data.type_compte === "agent") {
        setExpressError(
          "Ce compte est un profil Agent. Veuillez utiliser un compte Usager pour faire des démarches."
        );
        setExpressLoading(false);
        return;
      }

      // Déposer automatiquement la demande avec le nouveau token
      const reussite = await executerDepot(
        json.meta.token,
        npi.trim(),
        typeActe,
        nombreCopies
      );

      if (!reussite) {
        setExpressError(
          "Connexion réussie, mais une erreur est survenue lors du dépôt de la demande."
        );
      }
    } catch {
      setExpressError("Impossible de joindre le serveur d'authentification.");
    } finally {
      setExpressLoading(false);
    }
  };

  // Sauvegarde dans sessionStorage et redirection vers login / signup
  const handleSauvegarderEtRediriger = (destination: "/login" | "/signup") => {
    try {
      sessionStorage.setItem(
        "pending_demande",
        JSON.stringify({
          npi: npi.trim() || "1234567890",
          type_acte: typeActe,
          nombre_copies: Number(nombreCopies) || 1,
          libelle: selectedActeDetails.label,
        })
      );
    } catch {
      // Ignoré
    }

    router.push(`${destination}?redirect=/usager/demandes`);
  };

  const handleCopierReference = (ref: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(ref);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    }
  };

  return (
    <section className="w-full bg-gradient-to-b from-slate-50 via-white to-white pt-[62px] md:pt-[76px] border-b border-slate-200/70">
      <div className="mx-auto max-w-[1180px] px-4 py-8 md:px-8 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* ============================================================ */}
          {/* COLONNE GAUCHE : PRÉSENTATION OFFICIELLE & CAROUSEL VISUEL  */}
          {/* ============================================================ */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Badge République du Bénin */}
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#007a49] shadow-xs">
                <ShieldCheck className="size-4 shrink-0 text-[#007a49]" />
                <span>Portail National • Démarches d&apos;Actes Administratifs</span>
              </div>

              {/* Titre Principal */}
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-slate-900 leading-[1.15]">
                Effectuez vos demandes d&apos;actes administratifs en ligne.
              </h1>

              {/* Paragraphe explicatif */}
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                Commandez vos actes de naissance, casiers judiciaires et certificats de
                résidence sans vous déplacer. Votre démarche est directement transmise
                aux agents instructeurs pour une délivrance rapide et sécurisée.
              </p>

              {/* Points forts */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white p-3 shadow-xs">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#007a49]">
                    <Clock className="size-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">24h à 72h</p>
                    <p className="text-[11px] text-slate-500">Délai d&apos;instruction</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white p-3 shadow-xs">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#007a49]">
                    <ShieldCheck className="size-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">NPI Sécurisé</p>
                    <p className="text-[11px] text-slate-500">Authentification officielle</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white p-3 shadow-xs">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#007a49]">
                    <FileText className="size-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">1 à 5 copies</p>
                    <p className="text-[11px] text-slate-500">Exemplaires certifiés</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Carousel illustratif intégré */}
            <div
              className="relative h-[130px] sm:h-[160px] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
              role="region"
              aria-roledescription="carousel"
              aria-label="Illustrations des démarches"
            >
              <div
                className="flex h-full transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${index * 100}%)` }}
              >
                {SLIDES.map((slide, i) => (
                  <div
                    key={slide.src}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${i + 1} sur ${total}`}
                    aria-hidden={i !== index}
                    className="relative h-full w-full shrink-0"
                  >
                    <Image
                      src={slide.src}
                      alt={slide.alt}
                      fill
                      priority={i === 0}
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/20 to-transparent flex items-end p-3.5">
                      <span className="text-xs font-semibold text-white drop-shadow-sm flex items-center gap-1.5">
                        <Sparkles className="size-3.5 text-[#fcd116]" />
                        {slide.tagline}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Boutons prev/next */}
              <button
                type="button"
                onClick={goPrev}
                aria-label="Image précédente"
                className="absolute left-2 top-1/2 -translate-y-1/2 flex size-7 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition hover:bg-black/55"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Image suivante"
                className="absolute right-2 top-1/2 -translate-y-1/2 flex size-7 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition hover:bg-black/55"
              >
                <ChevronRight className="size-4" />
              </button>

              {/* Indicateurs */}
              <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/30 px-2 py-0.5 backdrop-blur-xs">
                {SLIDES.map((slide, i) => (
                  <button
                    key={slide.src}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Aller au slide ${i + 1}`}
                    className={`h-1 rounded-full transition-all ${
                      i === index ? "w-4 bg-white" : "w-1 bg-white/50"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Lien rapide vers le suivi */}
            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span>Vous avez déjà déposé une demande ?</span>
              <Link
                href="/usager/demandes"
                className="font-semibold text-[#007a49] hover:text-[#005c37] flex items-center gap-1 transition"
              >
                Consulter mon suivi
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>

          {/* ============================================================ */}
          {/* COLONNE DROITE : FORMULAIRE DE DEMANDE DIRECTE (LE HERO FORM) */}
          {/* ============================================================ */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl shadow-slate-200/50 ring-1 ring-slate-100 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#007a49] via-[#00a86b] to-[#fcd116]" />

              <div className="mb-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <FileText className="size-5 text-[#007a49]" />
                    Dépôt direct de demande
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    En direct
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Initiez votre démarche dès ce point d&apos;entrée en renseignant vos options.
                </p>
              </div>

              {formError && (
                <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-medium text-rose-700 flex items-center gap-2">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSoumettreDemande} className="space-y-4">
                {/* 1. Sélection du type d'acte */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Type d&apos;acte administratif <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={typeActe}
                    onChange={(e) => setTypeActe(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm font-medium text-slate-900 focus:border-[#007a49] focus:outline-none focus:ring-1 focus:ring-[#007a49]"
                  >
                    {TYPES_ACTE.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label} ({t.frais})
                      </option>
                    ))}
                  </select>

                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Délai estimé : {selectedActeDetails.delai}</span>
                    <span className="font-semibold text-[#007a49]">
                      Coût : {selectedActeDetails.frais}
                    </span>
                  </div>
                </div>

                {/* 2. Saisie du NPI */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Numéro Personnel d&apos;Identification (NPI){" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-xs font-mono font-medium text-slate-500">
                      {npi.length}/10 chiffres
                    </span>
                  </div>
                  <input
                    type="text"
                    value={npi}
                    onChange={(e) =>
                      setNpi(e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="Ex: 1234567890 (10 chiffres)"
                    maxLength={10}
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm font-mono text-slate-900 placeholder-slate-400 focus:border-[#007a49] focus:outline-none focus:ring-1 focus:ring-[#007a49]"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Le NPI certifie votre identité et lie l&apos;acte à votre état civil.
                  </p>
                </div>

                {/* 3. Nombre d'exemplaires */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Nombre de copies souhaitées <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setNombreCopies((c) => Math.max(1, c - 1))}
                        disabled={nombreCopies <= 1}
                        className="px-3 py-2 text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition font-bold"
                      >
                        -
                      </button>
                      <span className="w-12 text-center font-bold text-sm text-slate-900">
                        {nombreCopies}
                      </span>
                      <button
                        type="button"
                        onClick={() => setNombreCopies((c) => Math.min(5, c + 1))}
                        disabled={nombreCopies >= 5}
                        className="px-3 py-2 text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition font-bold"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-xs text-slate-500">
                      Entre 1 et 5 originaux certifiés.
                    </span>
                  </div>
                </div>

                {/* Bouton de soumission */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting || npi.length !== 10}
                    className="w-full rounded-xl bg-[#007a49] px-4 py-3 text-sm font-bold text-white shadow-md shadow-[#007a49]/25 hover:bg-[#005c37] transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Traitement de la demande...
                      </>
                    ) : (
                      <>
                        <Send className="size-4" />
                        Déposer ma demande d&apos;acte
                      </>
                    )}
                  </button>
                </div>

                {/* Information usager connecté ou non */}
                <div className="text-center pt-1">
                  {tokenActif ? (
                    <p className="text-[11px] text-emerald-700 flex items-center justify-center gap-1">
                      <CheckCircle2 className="size-3 text-emerald-600" />
                      Connecté : la demande sera immédiatement enregistrée
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-500">
                      Non connecté ? Vous pourrez vous identifier en 1 clic pour finaliser.
                    </p>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* MODAL 1 : FINALISATION POUR USAGER NON CONNECTÉ             */}
      {/* ============================================================ */}
      {modalAuth && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            {/* Entête modal */}
            <div className="bg-gradient-to-r from-[#005c37] to-[#007a49] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FileText className="size-5 text-[#fcd116]" />
                <div>
                  <h3 className="text-base font-bold">Finaliser votre demande d&apos;acte</h3>
                  <p className="text-xs text-white/80">
                    {selectedActeDetails.label} • {nombreCopies} exemplaire(s)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalAuth(false)}
                className="rounded-full p-1 text-white/80 hover:bg-white/20 transition"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Récapitulatif de la démarche */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Acte sélectionné :</span>
                  <span className="font-semibold text-slate-900">{selectedActeDetails.label}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>NPI renseigné :</span>
                  <span className="font-mono font-semibold text-slate-900">{npi}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Nombre de copies :</span>
                  <span className="font-semibold text-slate-900">{nombreCopies} copie(s)</span>
                </div>
                <div className="flex justify-between text-slate-600 pt-1 border-t border-slate-200">
                  <span>Frais administratifs :</span>
                  <span className="font-bold text-[#007a49]">{selectedActeDetails.frais}</span>
                </div>
              </div>

              {/* OPTION 1 : Connexion express sans quitter l'accueil */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="size-6 rounded-full bg-[#007a49] text-white flex items-center justify-center text-xs font-bold">
                    1
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Connexion express & Dépôt immédiat
                  </h4>
                </div>

                <p className="text-xs text-slate-600 pl-8">
                  Connectez-vous pour enregistrer immédiatement votre démarche sans quitter cette page.
                </p>

                {expressError && (
                  <div className="ml-8 rounded-lg bg-rose-50 border border-rose-200 p-2.5 text-xs text-rose-700 flex items-center gap-2">
                    <AlertCircle className="size-4 shrink-0" />
                    <span>{expressError}</span>
                  </div>
                )}

                <form onSubmit={handleExpressLogin} className="ml-8 space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={expressEmail}
                      onChange={(e) => setExpressEmail(e.target.value)}
                      placeholder="votre.email@example.com"
                      required
                      className="w-full rounded-lg border border-slate-300 p-2 text-xs text-slate-900 focus:border-[#007a49] focus:outline-none focus:ring-1 focus:ring-[#007a49]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Mot de passe
                    </label>
                    <input
                      type="password"
                      value={expressPassword}
                      onChange={(e) => setExpressPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full rounded-lg border border-slate-300 p-2 text-xs text-slate-900 focus:border-[#007a49] focus:outline-none focus:ring-1 focus:ring-[#007a49]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={expressLoading}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#007a49] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#005c37] transition disabled:opacity-50"
                  >
                    {expressLoading ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin" />
                        Connexion et dépôt en cours...
                      </>
                    ) : (
                      <>
                        <LogIn className="size-3.5" />
                        Se connecter et déposer ma demande
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Séparateur */}
              <div className="relative my-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-slate-400 font-semibold">OU</span>
                </div>
              </div>

              {/* OPTION 2 : Nouveau compte usager */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="size-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold">
                    2
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Vous n&apos;avez pas encore de compte usager ?
                  </h4>
                </div>

                <p className="text-xs text-slate-600 pl-8">
                  Créez votre compte en 2 minutes. Vos informations renseignées seront automatiquement conservées.
                </p>

                <div className="ml-8 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSauvegarderEtRediriger("/signup")}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-white px-4 py-2.5 text-xs font-semibold text-[#007a49] shadow-xs hover:bg-emerald-50 transition"
                  >
                    <UserPlus className="size-3.5" />
                    Créer mon compte
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSauvegarderEtRediriger("/login")}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition"
                  >
                    <LogIn className="size-3.5" />
                    Page de connexion
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 2 : SUCCÈS OFFICIEL AVEC RÉFÉRENCE                    */}
      {/* ============================================================ */}
      {modalSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            {/* Entête succès */}
            <div className="bg-gradient-to-r from-[#005c37] to-[#007a49] p-6 text-white text-center relative">
              <button
                type="button"
                onClick={() => setModalSuccess(null)}
                className="absolute top-4 right-4 rounded-full p-1 text-white/80 hover:bg-white/20 transition"
              >
                <X className="size-5" />
              </button>

              <div className="mx-auto size-14 rounded-full bg-white/20 flex items-center justify-center mb-3">
                <CheckCircle2 className="size-8 text-[#fcd116]" />
              </div>
              <h3 className="text-xl font-bold">Demande déposée avec succès !</h3>
              <p className="text-xs text-white/80 mt-1">
                Votre démarche a été enregistrée et transmise aux services compétents.
              </p>
            </div>

            <div className="p-6 space-y-4">
              {/* Carte de référence */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-center">
                <p className="text-xs font-medium text-emerald-800 uppercase tracking-wider">
                  Numéro de référence officiel
                </p>
                <div className="mt-1 flex items-center justify-center gap-2">
                  <span className="font-mono text-xl font-black text-emerald-950">
                    {modalSuccess.reference}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopierReference(modalSuccess.reference)}
                    className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-200/60 transition"
                    title="Copier la référence"
                  >
                    <Copy className="size-4" />
                  </button>
                </div>
                {copiedRef && (
                  <p className="text-[11px] font-semibold text-[#007a49] mt-1">
                    Référence copiée dans le presse-papier !
                  </p>
                )}
              </div>

              {/* Détails */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2 text-xs">
                <div className="flex justify-between items-center text-slate-600">
                  <span>Statut initial :</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 border border-amber-200">
                    <Clock className="size-3" />
                    Déposée
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Acte concerné :</span>
                  <span className="font-semibold text-slate-900 capitalize">
                    {modalSuccess.type_acte}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>NPI usager :</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {modalSuccess.npi}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Copies demandées :</span>
                  <span className="font-semibold text-slate-900">
                    {modalSuccess.nombre_copies} exemplaire(s)
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 pt-1 border-t border-slate-200">
                  <span>Horodatage :</span>
                  <span className="text-slate-500">
                    {new Date(modalSuccess.soumise_le || Date.now()).toLocaleString("fr-FR")}
                  </span>
                </div>
              </div>

              {/* Boutons d'action */}
              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => router.push("/usager/demandes")}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#007a49] px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#005c37] transition"
                >
                  <Layers className="size-4" />
                  Suivre dans mon espace usager
                </button>
                <button
                  type="button"
                  onClick={() => setModalSuccess(null)}
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
