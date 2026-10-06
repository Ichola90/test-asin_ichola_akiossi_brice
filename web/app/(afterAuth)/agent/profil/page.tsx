"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  Briefcase,
  ShieldCheck,
  ChevronLeft,
  Loader2,
  AlertCircle,
  Building2,
  BadgeCheck,
} from "lucide-react";
import { getAuthToken } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

interface AgentProfile {
  id: number;
  email: string;
  type_compte: string;
  email_verifie: boolean;
  profil?: {
    matricule?: string;
    nom?: string;
    prenoms?: string;
    niveau?: string;
    telephone?: string;
    service?: {
      code?: string;
      libelle?: string;
    };
  } | null;
}

export default function AgentProfilPage() {
  const [profile, setProfile] = useState<AgentProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setError("Session expirée. Veuillez vous reconnecter.");
      setLoading(false);
      return;
    }

    fetch(`${API_BASE}/api/v1/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Erreur de chargement du profil agent");
        const json = await res.json();
        setProfile(json.data);
      })
      .catch(() => {
        setError("Impossible de charger les données du profil agent.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500">
        <Loader2 className="size-8 animate-spin text-[#007a49] mb-3" />
        <p className="text-sm">Chargement de votre profil agent...</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-rose-800 max-w-2xl mx-auto my-8">
        <div className="flex items-center gap-3">
          <AlertCircle className="size-5 text-rose-600 shrink-0" />
          <p className="text-sm font-medium">{error ?? "Profil agent introuvable."}</p>
        </div>
      </div>
    );
  }

  const p = profile.profil;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link
            href="/agent/demandes"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition mb-2"
          >
            <ChevronLeft className="size-4" />
            Retour à la gestion des actes
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Mon profil agent instructeur
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Informations de service, matricule et habilitations administratives.
          </p>
        </div>
      </div>

      {/* Carte d'identité agent */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-100">
          <div className="size-20 rounded-2xl bg-gradient-to-br from-[#003d26] to-[#005c37] text-white flex items-center justify-center text-2xl font-bold shadow-md shadow-emerald-950/20 shrink-0">
            {p?.prenoms?.[0] ?? "A"}{p?.nom?.[0] ?? ""}
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900">
              {p?.prenoms} {p?.nom}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1 font-mono bg-slate-100 px-2.5 py-1 rounded-md text-slate-700 font-semibold">
                <BadgeCheck className="size-3.5 text-slate-500" />
                Matricule : {p?.matricule ?? "Non renseigné"}
              </span>
              <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 px-2.5 py-1 rounded-md font-medium">
                <ShieldCheck className="size-3.5 text-emerald-600" />
                {p?.niveau || "Agent instructeur certifié"}
              </span>
            </div>
          </div>
        </div>

        {/* Détails en grille */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Identification Administrative
            </h3>

            <div className="flex items-start gap-3">
              <User className="size-4 text-slate-400 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500">Nom & Prénoms</p>
                <p className="text-sm font-medium text-slate-900">
                  {p?.nom} {p?.prenoms}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Briefcase className="size-4 text-slate-400 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500">Grade / Rôle</p>
                <p className="text-sm font-medium text-slate-900">
                  {p?.niveau || "Agent d'instruction"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Building2 className="size-4 text-slate-400 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500">Service d&apos;affectation</p>
                <p className="text-sm font-medium text-slate-900">
                  {p?.service?.libelle || "Service d'État Civil"}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Coordonnées Professionnelles
            </h3>

            <div className="flex items-start gap-3">
              <Mail className="size-4 text-slate-400 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500">Adresse e-mail professionnelle</p>
                <p className="text-sm font-medium text-slate-900">{profile.email}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="size-4 text-slate-400 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500">Ligne directe / Téléphone</p>
                <p className="text-sm font-medium text-slate-900">
                  {p?.telephone || "Non renseigné"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
