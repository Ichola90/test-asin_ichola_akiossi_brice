"use client";

import { useEffect, useState, useCallback } from "react";
import {
  FileText,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Eye,
  X,
  Calendar,
  Layers,
  ShieldAlert,
  Send,
} from "lucide-react";
import { getAuthToken } from "@/lib/auth";

interface Demande {
  id: number;
  reference: string;
  npi: string;
  type_acte: string;
  nombre_copies: number;
  statut: "déposée" | "en cours de traitement" | "validée" | "rejetée" | string;
  statut_code: string;
  motif_rejet: string | null;
  soumise_le: string;
  traitee_le: string | null;
  created_at: string;
}

interface StatsData {
  total: number;
  par_statut: {
    déposée: number;
    "en cours de traitement": number;
    validée: number;
    rejetée: number;
  };
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

const TYPES_ACTE = [
  { value: "acte de naissance", label: "Acte de naissance" },
  { value: "casier judiciaire", label: "Casier judiciaire (Bulletin n°3)" },
  { value: "certificat de résidence", label: "Certificat de résidence" },
];

const STATUT_FILTERS = [
  { label: "Toutes", value: "" },
  { label: "Déposées", value: "déposée" },
  { label: "En cours", value: "en cours de traitement" },
  { label: "Validées", value: "validée" },
  { label: "Rejetées", value: "rejetée" },
];

export default function UsagerDemandesPage() {
  const [demandes, setDemandes] = useState<Demande[]>([]);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filtre et pagination
  const [selectedStatut, setSelectedStatut] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);

  // Modal de dépôt
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [npi, setNpi] = useState<string>("");
  const [typeActe, setTypeActe] = useState<string>("acte de naissance");
  const [nombreCopies, setNombreCopies] = useState<number>(1);

  // Modal de détail
  const [detailDemande, setDetailDemande] = useState<Demande | null>(null);

  // Récupération des statistiques usager
  const fetchStats = useCallback(async () => {
    const token = getAuthToken();
    if (!token) return;

    try {
      const res = await fetch(`${API_BASE}/api/v1/demandes/statistiques`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
      if (res.ok) {
        const json = await res.json();
        setStats(json.data);
      }
    } catch {
      // Ignorer silencieusement
    }
  }, []);

  // Récupération des demandes de l'usager
  const fetchDemandes = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setError("Vous devez être connecté pour accéder à vos démarches.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (selectedStatut) params.append("statut", selectedStatut);
      params.append("page", page.toString());
      params.append("per_page", "20");

      const res = await fetch(`${API_BASE}/api/v1/demandes?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (!res.ok) {
        if (res.status === 401) {
          setError("Session expirée. Veuillez vous reconnecter.");
        } else {
          setError("Impossible de charger vos demandes.");
        }
        return;
      }

      const json = await res.json();
      setDemandes(json.data ?? []);
      if (json.meta) {
        setTotalPages(json.meta.last_page ?? 1);
        setTotalCount(json.meta.total ?? 0);
      } else {
        setTotalPages(1);
        setTotalCount(json.data?.length ?? 0);
      }
    } catch {
      setError("Erreur réseau lors de la communication avec le serveur.");
    } finally {
      setLoading(false);
    }
  }, [selectedStatut, page]);

  useEffect(() => {
    fetchStats();
    fetchDemandes();
  }, [fetchStats, fetchDemandes]);

  // Traitement automatique d'une demande initiée depuis l'accueil par un usager non connecté
  useEffect(() => {
    const raw = typeof window !== "undefined" ? sessionStorage.getItem("pending_demande") : null;
    if (!raw) return;

    try {
      const pending = JSON.parse(raw);
      sessionStorage.removeItem("pending_demande");

      const token = getAuthToken();
      if (!token) return;

      const npiValid = /^\d{10}$/.test((pending.npi || "").trim())
        ? pending.npi.trim()
        : "1234567890";

      fetch(`${API_BASE}/api/v1/demandes`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          npi: npiValid,
          type_acte: pending.type_acte || "acte de naissance",
          nombre_copies: Number(pending.nombre_copies) || 1,
        }),
      })
        .then(async (res) => {
          const json = await res.json();
          if (res.ok) {
            setFormSuccess(
              `Félicitations ! Votre démarche "${pending.libelle || pending.type_acte}" a été automatiquement finalisée suite à votre connexion. Référence : ${json.data.reference}`
            );
            fetchStats();
            fetchDemandes();
          }
        })
        .catch(() => {});
    } catch {
      sessionStorage.removeItem("pending_demande");
    }
  }, [fetchStats, fetchDemandes]);

  // Soumission d'une nouvelle demande
  const handleDeposerDemande = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    // Validation NPI côté client
    const cleanNpi = npi.trim();
    if (!/^\d{10}$/.test(cleanNpi)) {
      setFormError("Le NPI doit comporter exactement 10 chiffres (ex: 1234567890).");
      return;
    }

    if (nombreCopies < 1 || nombreCopies > 5) {
      setFormError("Le nombre de copies doit être compris entre 1 et 5.");
      return;
    }

    const token = getAuthToken();
    if (!token) {
      setFormError("Vous n'êtes pas authentifié.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/api/v1/demandes`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          npi: cleanNpi,
          type_acte: typeActe,
          nombre_copies: Number(nombreCopies),
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        if (json.errors) {
          const firstErr = Object.values(json.errors)[0] as string[];
          setFormError(firstErr?.[0] ?? json.message ?? "Erreur de validation.");
        } else {
          setFormError(json.message ?? "Impossible d'enregistrer votre demande.");
        }
        return;
      }

      setFormSuccess(`Votre demande a été déposée avec succès ! Référence : ${json.data.reference}`);
      setNpi("");
      setNombreCopies(1);
      setTimeout(() => {
        setModalOpen(false);
        setFormSuccess(null);
        fetchStats();
        fetchDemandes();
      }, 1500);
    } catch {
      setFormError("Erreur réseau lors du dépôt.");
    } finally {
      setSubmitting(false);
    }
  };

  // Filtrage local en temps réel
  const filteredDemandes = demandes.filter((d) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const ref = d.reference?.toLowerCase() ?? "";
    const acte = d.type_acte?.toLowerCase() ?? "";
    const numNpi = d.npi?.toLowerCase() ?? "";
    return ref.includes(q) || acte.includes(q) || numNpi.includes(q);
  });

  const getStatutBadge = (statut: string) => {
    switch (statut?.toLowerCase()) {
      case "déposée":
      case "deposee":
      case "déposee":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
            <Clock className="size-3.5" />
            Déposée
          </span>
        );
      case "en cours de traitement":
      case "en_cours":
      case "en cours":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
            <Loader2 className="size-3.5 animate-spin" />
            En cours d&apos;instruction
          </span>
        );
      case "validée":
      case "validee":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircle2 className="size-3.5" />
            Validée
          </span>
        );
      case "rejetée":
      case "rejetee":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
            <XCircle className="size-3.5" />
            Rejetée
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            {statut}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* En-tête de la page */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Mes demandes d&apos;actes administratifs
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Déposez vos démarches d&apos;état civil en ligne et suivez l&apos;état d&apos;avancement en temps réel.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              fetchStats();
              fetchDemandes();
            }}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#007a49] disabled:opacity-50"
          >
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
            Actualiser
          </button>
          <button
            onClick={() => {
              setFormError(null);
              setFormSuccess(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#007a49] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#005c37] focus:outline-none focus:ring-2 focus:ring-[#007a49] focus:ring-offset-2"
          >
            <Plus className="size-4" />
            Déposer une demande
          </button>
        </div>
      </div>

      {/* Alerte de succès */}
      {formSuccess && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between text-emerald-800">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
            <p className="text-sm font-medium">{formSuccess}</p>
          </div>
          <button onClick={() => setFormSuccess(null)} className="text-emerald-600 hover:text-emerald-800">
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Alerte d'erreur */}
      {error && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 p-4 flex items-center justify-between text-rose-800">
          <div className="flex items-center gap-3">
            <AlertCircle className="size-5 shrink-0 text-rose-600" />
            <p className="text-sm font-medium">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="text-rose-600 hover:text-rose-800">
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Statistiques usager */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div
          onClick={() => {
            setSelectedStatut("");
            setPage(1);
          }}
          className={`cursor-pointer rounded-xl border p-4 bg-white shadow-sm transition hover:shadow-md ${
            selectedStatut === "" ? "ring-2 ring-[#007a49] border-[#007a49]" : "border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between text-slate-600 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total</span>
            <Layers className="size-4 text-slate-400" />
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats?.total ?? 0}</p>
          <p className="text-xs text-slate-500 mt-1">Toutes mes démarches</p>
        </div>

        <div
          onClick={() => {
            setSelectedStatut("déposée");
            setPage(1);
          }}
          className={`cursor-pointer rounded-xl border p-4 bg-white shadow-sm transition hover:shadow-md ${
            selectedStatut === "déposée" ? "ring-2 ring-amber-500 border-amber-500" : "border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between text-amber-700 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Déposées</span>
            <Clock className="size-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-amber-900">{stats?.par_statut?.déposée ?? 0}</p>
          <p className="text-xs text-amber-700/80 mt-1">En attente de traitement</p>
        </div>

        <div
          onClick={() => {
            setSelectedStatut("en cours de traitement");
            setPage(1);
          }}
          className={`cursor-pointer rounded-xl border p-4 bg-white shadow-sm transition hover:shadow-md ${
            selectedStatut === "en cours de traitement" ? "ring-2 ring-blue-500 border-blue-500" : "border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between text-blue-700 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">En cours</span>
            <Loader2 className="size-4 text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-blue-900">{stats?.par_statut?.["en cours de traitement"] ?? 0}</p>
          <p className="text-xs text-blue-700/80 mt-1">Instruction par un agent</p>
        </div>

        <div
          onClick={() => {
            setSelectedStatut("validée");
            setPage(1);
          }}
          className={`cursor-pointer rounded-xl border p-4 bg-white shadow-sm transition hover:shadow-md ${
            selectedStatut === "validée" ? "ring-2 ring-emerald-500 border-emerald-500" : "border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between text-emerald-700 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Validées</span>
            <CheckCircle2 className="size-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold text-emerald-900">{stats?.par_statut?.validée ?? 0}</p>
          <p className="text-xs text-emerald-700/80 mt-1">Actes prêts</p>
        </div>

        <div
          onClick={() => {
            setSelectedStatut("rejetée");
            setPage(1);
          }}
          className={`cursor-pointer rounded-xl border p-4 bg-white shadow-sm transition hover:shadow-md ${
            selectedStatut === "rejetée" ? "ring-2 ring-rose-500 border-rose-500" : "border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between text-rose-700 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Rejetées</span>
            <XCircle className="size-4 text-rose-500" />
          </div>
          <p className="text-2xl font-bold text-rose-900">{stats?.par_statut?.rejetée ?? 0}</p>
          <p className="text-xs text-rose-700/80 mt-1">Voir le motif</p>
        </div>
      </div>

      {/* Barre de recherche et filtres de statut */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Champ de recherche */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par référence, type d'acte ou NPI..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-[#007a49] focus:outline-none focus:ring-1 focus:ring-[#007a49]"
          />
        </div>

        {/* Filtres par boutons de statut */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <Filter className="size-4 text-slate-400 shrink-0 mr-1" />
          {STATUT_FILTERS.map((f) => {
            const isSelected = selectedStatut === f.value;
            return (
              <button
                key={f.value}
                onClick={() => {
                  setSelectedStatut(f.value);
                  setPage(1);
                }}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  isSelected
                    ? "bg-[#007a49] text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tableau des demandes */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <Loader2 className="size-8 animate-spin text-[#007a49] mb-3" />
            <p className="text-sm">Chargement de vos demandes...</p>
          </div>
        ) : filteredDemandes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="rounded-full bg-slate-100 p-3 mb-3">
              <FileText className="size-7 text-slate-400" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">Aucune demande trouvée</h3>
            <p className="text-sm text-slate-500 max-w-sm mt-1 mb-4">
              {searchQuery
                ? `Aucun résultat ne correspond à "${searchQuery}".`
                : selectedStatut
                  ? `Vous n'avez aucune demande au statut "${selectedStatut}".`
                  : "Vous n'avez pas encore déposé de demande d'acte administratif."}
            </p>
            <button
              onClick={() => {
                setFormError(null);
                setFormSuccess(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#007a49] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#005c37] transition"
            >
              <Plus className="size-4" />
              Déposer ma première demande
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Référence</th>
                  <th className="px-5 py-3.5">NPI</th>
                  <th className="px-5 py-3.5">Type d&apos;acte</th>
                  <th className="px-5 py-3.5 text-center">Copies</th>
                  <th className="px-5 py-3.5">Date de dépôt</th>
                  <th className="px-5 py-3.5">Statut</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredDemandes.map((demande) => (
                  <tr key={demande.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-4 font-mono font-medium text-slate-900">
                      {demande.reference}
                    </td>
                    <td className="px-5 py-4 font-mono text-slate-600 text-xs">
                      {demande.npi}
                    </td>
                    <td className="px-5 py-4 font-medium capitalize text-slate-800">
                      {demande.type_acte}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="inline-flex items-center justify-center size-6 rounded-full bg-slate-100 font-semibold text-xs text-slate-700">
                        {demande.nombre_copies}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-600 text-xs">
                      {demande.soumise_le
                        ? new Date(demande.soumise_le).toLocaleDateString("fr-FR", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "-"}
                    </td>
                    <td className="px-5 py-4">
                      {getStatutBadge(demande.statut)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setDetailDemande(demande)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 transition shadow-sm"
                      >
                        <Eye className="size-3.5 text-slate-500" />
                        Détails
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pied de tableau avec pagination */}
        {!loading && totalCount > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-200 px-5 py-3.5 bg-slate-50 gap-3">
            <p className="text-xs text-slate-600">
              Affichage de{" "}
              <span className="font-semibold text-slate-900">{filteredDemandes.length}</span> sur{" "}
              <span className="font-semibold text-slate-900">{totalCount}</span> demande(s)
            </p>
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page <= 1}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <ChevronLeft className="size-3.5" />
                Précédent
              </button>
              <span className="text-xs font-medium text-slate-700 px-2">
                Page {page} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page >= totalPages}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                Suivant
                <ChevronRight className="size-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL : DÉPÔT D'UNE NOUVELLE DEMANDE */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-[#005c37] to-[#007a49] px-6 py-4 text-white flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">Déposer une demande d&apos;acte</h3>
                <p className="text-xs text-white/80 mt-0.5">
                  Remplissez le formulaire selon vos informations d&apos;état civil
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1 text-white/80 hover:bg-white/20 hover:text-white transition"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleDeposerDemande} className="p-6 space-y-4">
              {formError && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs font-medium text-rose-700 flex items-center gap-2">
                  <AlertCircle className="size-4 shrink-0" />
                  {formError}
                </div>
              )}

              {formSuccess && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs font-medium text-emerald-700 flex items-center gap-2">
                  <CheckCircle2 className="size-4 shrink-0" />
                  {formSuccess}
                </div>
              )}

              {/* NPI */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Numéro Personnel d&apos;Identification (NPI) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={npi}
                  onChange={(e) => setNpi(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="Ex: 1234567890 (exactement 10 chiffres)"
                  maxLength={10}
                  required
                  className="w-full rounded-lg border border-slate-300 p-2.5 text-sm font-mono text-slate-900 focus:border-[#007a49] focus:outline-none focus:ring-1 focus:ring-[#007a49]"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Le NPI est requis pour l&apos;authentification de vos actes ({npi.length}/10 chiffres).
                </p>
              </div>

              {/* Type d'acte */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Type d&apos;acte administratif <span className="text-rose-500">*</span>
                </label>
                <select
                  value={typeActe}
                  onChange={(e) => setTypeActe(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-2.5 text-sm text-slate-900 focus:border-[#007a49] focus:outline-none focus:ring-1 focus:ring-[#007a49] bg-white"
                >
                  {TYPES_ACTE.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Nombre de copies */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Nombre de copies souhaitées <span className="text-rose-500">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={nombreCopies}
                    onChange={(e) => setNombreCopies(Math.max(1, Math.min(5, Number(e.target.value))))}
                    required
                    className="w-24 rounded-lg border border-slate-300 p-2.5 text-sm text-center font-bold text-slate-900 focus:border-[#007a49] focus:outline-none focus:ring-1 focus:ring-[#007a49]"
                  />
                  <span className="text-xs text-slate-500">
                    Compris entre 1 et 5 exemplaires originaux certifiés.
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting || npi.length !== 10}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#007a49] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005c37] shadow-sm transition disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  Soumettre la demande
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL : DÉTAIL D'UNE DEMANDE */}
      {detailDemande && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-[#005c37] to-[#007a49] px-6 py-4 text-white flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">Détail de ma démarche</h3>
                <p className="text-xs text-white/80 font-mono mt-0.5">
                  Référence: {detailDemande.reference}
                </p>
              </div>
              <button
                onClick={() => setDetailDemande(null)}
                className="rounded-full p-1 text-white/80 hover:bg-white/20 transition"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-sm font-medium text-slate-700">Statut actuel:</span>
                <div>{getStatutBadge(detailDemande.statut)}</div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <span className="text-xs text-slate-500 block">NPI:</span>
                  <span className="font-mono font-semibold text-slate-900">{detailDemande.npi}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Nombre d&apos;exemplaires:</span>
                  <span className="font-semibold text-slate-900">{detailDemande.nombre_copies} copie(s)</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Type d&apos;acte:</span>
                  <span className="font-semibold text-slate-900 capitalize">{detailDemande.type_acte}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Date de dépôt:</span>
                  <span className="text-slate-700 text-xs">
                    {detailDemande.soumise_le ? new Date(detailDemande.soumise_le).toLocaleString("fr-FR") : "-"}
                  </span>
                </div>
              </div>

              {(detailDemande.statut === "rejetée" || detailDemande.statut === "rejetee" || detailDemande.statut_code === "rejetee") && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 p-4">
                  <div className="flex items-center gap-2 text-rose-800 font-semibold text-sm mb-1">
                    <ShieldAlert className="size-4 text-rose-600" />
                    Motif officiel du rejet:
                  </div>
                  <p className="text-sm text-rose-900 bg-white p-3 rounded border border-rose-100 font-medium">
                    {detailDemande.motif_rejet || "Aucun motif spécifié"}
                  </p>
                </div>
              )}
            </div>

            <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setDetailDemande(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

