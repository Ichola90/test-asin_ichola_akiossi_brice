"use client";

import { useEffect, useState, useCallback } from "react";
import {
  FileText,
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
  PlayCircle,
  Check,
  X,
  User,
  Phone,
  MapPin,
  Calendar,
  Layers,
  ShieldAlert,
} from "lucide-react";
import { getAuthToken } from "@/lib/auth";

interface UsagerInfo {
  id?: number;
  npi?: string;
  nom?: string;
  prenoms?: string;
  nom_complet?: string;
  telephone?: string;
  adresse?: string;
  commune?: string;
}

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
  usager?: UsagerInfo | null;
  agent?: {
    id: number;
    matricule?: string;
    nom?: string;
    prenoms?: string;
  } | null;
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

const STATUT_FILTERS = [
  { label: "Toutes", value: "" },
  { label: "Déposées", value: "déposée" },
  { label: "En cours", value: "en cours de traitement" },
  { label: "Validées", value: "validée" },
  { label: "Rejetées", value: "rejetée" },
];

export default function AgentDemandesPage() {
  const [demandes, setDemandes] = useState<Demande[]>([]);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Recherche, filtre et pagination
  const [selectedStatut, setSelectedStatut] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);

  // Modal de détail
  const [detailDemande, setDetailDemande] = useState<Demande | null>(null);

  // Modal de rejet
  const [rejetModalDemande, setRejetModalDemande] = useState<Demande | null>(null);
  const [motifRejet, setMotifRejet] = useState<string>("");
  const [rejetError, setRejetError] = useState<string | null>(null);
  const [rejetLoading, setRejetLoading] = useState<boolean>(false);

  // Modal de confirmation de validation
  const [validModalDemande, setValidModalDemande] = useState<Demande | null>(null);
  const [validLoading, setValidLoading] = useState<boolean>(false);

  // Traitement en cours (ID de la demande en transition rapide)
  const [actionInProgressId, setActionInProgressId] = useState<number | null>(null);

  // Récupération des statistiques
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

  // Récupération des demandes
  const fetchDemandes = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setError("Vous devez être connecté en tant qu'agent pour accéder à cet espace.");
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
        } else if (res.status === 403) {
          setError("Accès réservé aux agents administratifs.");
        } else {
          setError("Impossible de charger les demandes des usagers.");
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
      setError("Erreur réseau lors de la communication avec l'API.");
    } finally {
      setLoading(false);
    }
  }, [selectedStatut, page]);

  useEffect(() => {
    fetchStats();
    fetchDemandes();
  }, [fetchStats, fetchDemandes]);

  // Transition de cycle de vie : "Prendre en charge" (déposée -> en cours de traitement)
  const handlePrendreEnCharge = async (demande: Demande) => {
    const token = getAuthToken();
    if (!token) return;

    setActionInProgressId(demande.id);
    setActionSuccess(null);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/api/v1/demandes/${demande.id}/statut`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          statut: "en cours de traitement",
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.message ?? "Erreur lors de la prise en charge de la demande.");
        return;
      }

      setActionSuccess(`La demande ${demande.reference} est désormais en cours de traitement.`);
      fetchStats();
      fetchDemandes();
      if (detailDemande?.id === demande.id) {
        setDetailDemande(json.data);
      }
    } catch {
      setError("Erreur réseau lors de la mise à jour du statut.");
    } finally {
      setActionInProgressId(null);
    }
  };

  // Transition de cycle de vie : "Valider" (en cours de traitement -> validée)
  const handleValider = async () => {
    if (!validModalDemande) return;
    const token = getAuthToken();
    if (!token) return;

    setValidLoading(true);
    setActionSuccess(null);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/api/v1/demandes/${validModalDemande.id}/statut`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          statut: "validée",
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.message ?? "Erreur lors de la validation du dossier.");
        return;
      }

      setActionSuccess(`Demande ${validModalDemande.reference} validée avec succès !`);
      setValidModalDemande(null);
      fetchStats();
      fetchDemandes();
      if (detailDemande?.id === validModalDemande.id) {
        setDetailDemande(json.data);
      }
    } catch {
      setError("Erreur réseau lors de la validation.");
    } finally {
      setValidLoading(false);
    }
  };

  // Transition de cycle de vie : "Rejeter" (en cours de traitement -> rejetée avec motif obligatoire)
  const handleRejeter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejetModalDemande) return;

    if (!motifRejet.trim()) {
      setRejetError("Le motif de rejet est obligatoire pour motiver cette décision.");
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    setRejetLoading(true);
    setRejetError(null);
    setActionSuccess(null);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/api/v1/demandes/${rejetModalDemande.id}/statut`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          statut: "rejetée",
          motif: motifRejet.trim(),
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setRejetError(json.message ?? "Erreur lors du rejet de la demande.");
        return;
      }

      setActionSuccess(`Demande ${rejetModalDemande.reference} rejetée avec motif enregistré.`);
      setRejetModalDemande(null);
      setMotifRejet("");
      fetchStats();
      fetchDemandes();
      if (detailDemande?.id === rejetModalDemande.id) {
        setDetailDemande(json.data);
      }
    } catch {
      setRejetError("Erreur réseau lors de l'enregistrement du rejet.");
    } finally {
      setRejetLoading(false);
    }
  };

  // Filtrage local en temps réel par texte de recherche
  const filteredDemandes = demandes.filter((d) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const usagerNom = d.usager?.nom_complet?.toLowerCase() ?? "";
    const npi = d.npi?.toLowerCase() ?? "";
    const ref = d.reference?.toLowerCase() ?? "";
    const acte = d.type_acte?.toLowerCase() ?? "";
    return ref.includes(q) || usagerNom.includes(q) || npi.includes(q) || acte.includes(q);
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
            Instruction des demandes administratives
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Espace Agent — Traitement des demandes d&apos;actes, vérification d&apos;identité et décisions d&apos;attribution.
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
        </div>
      </div>

      {/* Messages d'alerte / succès globaux */}
      {actionSuccess && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between text-emerald-800">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
            <p className="text-sm font-medium">{actionSuccess}</p>
          </div>
          <button
            onClick={() => setActionSuccess(null)}
            className="text-emerald-600 hover:text-emerald-800"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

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

      {/* Cartes statistiques globales */}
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
          <p className="text-xs text-slate-500 mt-1">Toutes les demandes</p>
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
          <p className="text-xs text-amber-700/80 mt-1">À prendre en charge</p>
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
          <p className="text-xs text-blue-700/80 mt-1">À valider ou rejeter</p>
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
          <p className="text-xs text-emerald-700/80 mt-1">Dossiers accordés</p>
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
          <p className="text-xs text-rose-700/80 mt-1">Avec motif motivé</p>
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
            placeholder="Rechercher par référence, NPI, nom de l'usager ou type d'acte..."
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
            <p className="text-sm">Chargement des dossiers en cours...</p>
          </div>
        ) : filteredDemandes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="rounded-full bg-slate-100 p-3 mb-3">
              <FileText className="size-7 text-slate-400" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">Aucune demande trouvée</h3>
            <p className="text-sm text-slate-500 max-w-sm mt-1">
              {searchQuery
                ? `Aucun résultat ne correspond à la recherche "${searchQuery}".`
                : selectedStatut
                  ? `Aucun dossier avec le statut "${selectedStatut}".`
                  : "Aucune demande administrative n'a été déposée pour le moment."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Référence</th>
                  <th className="px-5 py-3.5">Usager & NPI</th>
                  <th className="px-5 py-3.5">Type d&apos;acte</th>
                  <th className="px-5 py-3.5 text-center">Copies</th>
                  <th className="px-5 py-3.5">Date de dépôt</th>
                  <th className="px-5 py-3.5">Statut</th>
                  <th className="px-5 py-3.5 text-right">Actions Agent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredDemandes.map((demande) => {
                  const isProcessing = actionInProgressId === demande.id;
                  const isDeposee = demande.statut === "déposée";
                  const isEnCours = demande.statut === "en cours de traitement";
                  const isFinal = demande.statut === "validée" || demande.statut === "rejetée";

                  return (
                    <tr key={demande.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Référence */}
                      <td className="px-5 py-4 font-mono font-medium text-slate-900">
                        {demande.reference}
                      </td>

                      {/* Usager & NPI */}
                      <td className="px-5 py-4">
                        <div className="font-medium text-slate-900">
                          {demande.usager?.nom_complet || "Usager anonyme"}
                        </div>
                        <div className="font-mono text-xs text-slate-500 mt-0.5">
                          NPI: <span className="text-slate-700">{demande.npi}</span>
                        </div>
                      </td>

                      {/* Type d'acte */}
                      <td className="px-5 py-4">
                        <span className="capitalize font-medium text-slate-800">
                          {demande.type_acte}
                        </span>
                      </td>

                      {/* Copies */}
                      <td className="px-5 py-4 text-center">
                        <span className="inline-flex items-center justify-center size-6 rounded-full bg-slate-100 font-semibold text-xs text-slate-700">
                          {demande.nombre_copies}
                        </span>
                      </td>

                      {/* Date de soumission */}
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

                      {/* Statut */}
                      <td className="px-5 py-4">
                        {getStatutBadge(demande.statut)}
                      </td>

                      {/* Actions Agent */}
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          {/* Bouton Consulter le détail */}
                          <button
                            type="button"
                            onClick={() => setDetailDemande(demande)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
                            title="Voir les détails complets"
                          >
                            <Eye className="size-4" />
                          </button>

                          {/* ACTION 1 : Déposée -> Prendre en charge */}
                          {isDeposee && (
                            <button
                              type="button"
                              onClick={() => handlePrendreEnCharge(demande)}
                              disabled={isProcessing}
                              className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition disabled:opacity-50"
                              title="Passer en cours de traitement"
                            >
                              {isProcessing ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <PlayCircle className="size-3.5" />
                              )}
                              Prendre en charge
                            </button>
                          )}

                          {/* ACTION 2 : En cours -> Valider OU Rejeter */}
                          {isEnCours && (
                            <>
                              <button
                                type="button"
                                onClick={() => setValidModalDemande(demande)}
                                className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition"
                                title="Valider la demande"
                              >
                                <Check className="size-3.5" />
                                Valider
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRejetModalDemande(demande);
                                  setMotifRejet("");
                                  setRejetError(null);
                                }}
                                className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-rose-700 transition"
                                title="Rejeter avec motif obligatoire"
                              >
                                <X className="size-3.5" />
                                Rejeter
                              </button>
                            </>
                          )}

                          {/* Statut Final (Validée ou Rejetée) : Clôturé */}
                          {isFinal && (
                            <span className="text-xs text-slate-400 italic px-2">
                              Dossier clôturé
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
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

      {/* MODAL 1 : DÉTAIL COMPLET D'UNE DEMANDE */}
      {detailDemande && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-[#005c37] to-[#007a49] px-6 py-4 text-white flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">Détail de la demande administrative</h3>
                <p className="text-xs text-white/80 font-mono mt-0.5">
                  Référence: {detailDemande.reference}
                </p>
              </div>
              <button
                onClick={() => setDetailDemande(null)}
                className="rounded-full p-1 text-white/80 hover:bg-white/20 hover:text-white transition"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Statut actuel */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-sm font-medium text-slate-700">Statut du traitement:</span>
                <div>{getStatutBadge(detailDemande.statut)}</div>
              </div>

              {/* Informations Usager */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                  <User className="size-3.5 text-slate-400" />
                  Identité de l&apos;usager demandeur
                </h4>
                <div className="grid grid-cols-2 gap-3 text-sm bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <div>
                    <span className="text-xs text-slate-500 block">Nom complet:</span>
                    <span className="font-semibold text-slate-900">
                      {detailDemande.usager?.nom_complet || "Non renseigné"}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">NPI (Identifiant National):</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {detailDemande.npi}
                    </span>
                  </div>
                  {detailDemande.usager?.telephone && (
                    <div>
                      <span className="text-xs text-slate-500 block">Téléphone:</span>
                      <span className="text-slate-800 flex items-center gap-1">
                        <Phone className="size-3 text-slate-400" />
                        {detailDemande.usager.telephone}
                      </span>
                    </div>
                  )}
                  {detailDemande.usager?.commune && (
                    <div>
                      <span className="text-xs text-slate-500 block">Commune de résidence:</span>
                      <span className="text-slate-800 flex items-center gap-1">
                        <MapPin className="size-3 text-slate-400" />
                        {detailDemande.usager.commune}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Informations sur l'acte demandé */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                  <FileText className="size-3.5 text-slate-400" />
                  Acte administratif sollicité
                </h4>
                <div className="grid grid-cols-2 gap-3 text-sm bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <div>
                    <span className="text-xs text-slate-500 block">Type d&apos;acte:</span>
                    <span className="font-semibold text-slate-900 capitalize">
                      {detailDemande.type_acte}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Nombre d&apos;exemplaires:</span>
                    <span className="font-semibold text-slate-900">
                      {detailDemande.nombre_copies} copie(s)
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Date de dépôt:</span>
                    <span className="text-slate-700 flex items-center gap-1 text-xs">
                      <Calendar className="size-3 text-slate-400" />
                      {detailDemande.soumise_le
                        ? new Date(detailDemande.soumise_le).toLocaleString("fr-FR")
                        : "-"}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Dernière mise à jour:</span>
                    <span className="text-slate-700 text-xs">
                      {detailDemande.traitee_le
                        ? new Date(detailDemande.traitee_le).toLocaleString("fr-FR")
                        : "Non traitée"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Motif de rejet si rejetée */}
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

      {/* MODAL 2 : CONFIRMATION DE VALIDATION */}
      {validModalDemande && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 p-6">
            <div className="flex items-center gap-3 text-emerald-700 mb-4">
              <div className="rounded-full bg-emerald-100 p-2.5">
                <CheckCircle2 className="size-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Valider cette demande ?</h3>
                <p className="text-xs text-slate-500 font-mono">
                  Réf: {validModalDemande.reference}
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-600 mb-6">
              Êtes-vous sûr de vouloir accorder l&apos;acte{" "}
              <strong className="text-slate-900">{validModalDemande.type_acte}</strong> à{" "}
              <strong className="text-slate-900">
                {validModalDemande.usager?.nom_complet || "l'usager"}
              </strong>{" "}
              ({validModalDemande.nombre_copies} exemplaire(s)) ?
              <br />
              <span className="text-xs text-amber-700 block mt-2 font-medium">
                Attention : Cette action est irréversible (statut final).
              </span>
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setValidModalDemande(null)}
                disabled={validLoading}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleValider}
                disabled={validLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 shadow-sm transition disabled:opacity-50"
              >
                {validLoading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Check className="size-4" />
                )}
                Confirmer la validation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3 : REJET AVEC MOTIF OBLIGATOIRE */}
      {rejetModalDemande && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-rose-600 px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="size-5" />
                <div>
                  <h3 className="text-base font-bold">Rejeter la demande administrative</h3>
                  <p className="text-xs text-white/80 font-mono">
                    Réf: {rejetModalDemande.reference}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setRejetModalDemande(null)}
                className="rounded-full p-1 text-white/80 hover:bg-white/20 transition"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleRejeter} className="p-6 space-y-4">
              <p className="text-sm text-slate-600">
                Conformément aux règles administratives, tout rejet doit impérativement être
                justifié par un motif clair notifié à l&apos;usager.
              </p>

              {rejetError && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs font-medium text-rose-700 flex items-center gap-2">
                  <AlertCircle className="size-4 shrink-0" />
                  {rejetError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Motif officiel de rejet <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={motifRejet}
                  onChange={(e) => setMotifRejet(e.target.value)}
                  placeholder="Ex: NPI non concordant avec le registre d'état civil, pièce justificative manquante ou illisible..."
                  required
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500 placeholder-slate-400"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Ce motif sera consigné dans l&apos;historique et transmis à l&apos;usager.
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRejetModalDemande(null)}
                  disabled={rejetLoading}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={rejetLoading || !motifRejet.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 shadow-sm transition disabled:opacity-50"
                >
                  {rejetLoading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <X className="size-4" />
                  )}
                  Confirmer le rejet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
