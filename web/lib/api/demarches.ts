"use client";

import { useEffect, useState } from "react";

import type { TypeDemande } from "@/components/sevices/OffresCards";

/*
 * NEXT_PUBLIC_API_URL = adresse du serveur Laravel (ex. http://localhost:8000),
 * partagée avec les autres API du projet. Le préfixe /api/v1 est ajouté ici.
 * (Un éventuel « / » final, « /api » ou « /api/v1 » dans la variable est ignoré.)
 */
const SERVER_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000")
  .replace(/\/+$/, "")
  .replace(/\/api(\/v1)?$/, "");
const API_URL = `${SERVER_URL}/api/v1`;

/* ------------------------------------------------------------------ */
/*  Authentification                                                   */
/* ------------------------------------------------------------------ */

/**
 * Token de connexion.
 * À ADAPTER : remplace "token" par la clé sous laquelle ton login l'enregistre
 * (DevTools → Application → Local Storage).
 */
const TOKEN_KEY = "token";

function getToken(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    return localStorage.getItem(TOKEN_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

function authHeaders(token?: string): Record<string, string> {
  const t = token ?? getToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

/* ------------------------------------------------------------------ */
/*  Types communs                                                      */
/* ------------------------------------------------------------------ */

export interface ServiceOption {
  code: string;
  libelle: string;
}

export interface Filtres {
  services: ServiceOption[];
}

export interface PageMeta {
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
}

export interface TypesDemandeParams {
  q: string;
  /** "disponible" | "indisponible" */
  statuts: string[];
  /** codes de services (pas les libellés) */
  services: string[];
  /** "Gratuit" | "Payant" */
  frais: string[];
  page: number;
  perPage?: number;
}

/* ------------------------------------------------------------------ */
/*  Helpers HTTP                                                       */
/* ------------------------------------------------------------------ */

function toSearchParams(p: TypesDemandeParams): URLSearchParams {
  const sp = new URLSearchParams();
  if (p.q.trim()) sp.set("q", p.q.trim());
  p.statuts.forEach((v) => sp.append("statut[]", v));
  p.services.forEach((v) => sp.append("services[]", v));
  p.frais.forEach((v) => sp.append("frais[]", v));
  sp.set("page", String(p.page));
  if (p.perPage) sp.set("per_page", String(p.perPage));
  return sp;
}

/** GET : lève une Error si le serveur est injoignable ou si le statut n'est pas OK. */
async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const url = `${API_URL}${path}`;

  let res: Response;
  try {
    res = await fetch(url, {
      signal,
      headers: {
        Accept: "application/json",
        ...authHeaders(),
      },
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e; // annulation normale
    throw new Error(`Serveur injoignable ou bloqué par le CORS : ${url}`);
  }

  if (!res.ok) throw new Error(`Erreur API (${res.status}) : ${url}`);
  return res.json() as Promise<T>;
}

/** Requête d'écriture (POST / PATCH / DELETE) : renvoie { status, ok, body }. */
async function sendJson(
  method: "POST" | "PATCH" | "DELETE",
  path: string,
  payload?: unknown,
  token?: string,
) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      Accept: "application/json",
      ...(payload !== undefined ? { "Content-Type": "application/json" } : {}),
      ...authHeaders(token),
    },
    body: payload !== undefined ? JSON.stringify(payload) : undefined,
  });
  const body = await res.json().catch(() => null);
  return { status: res.status, ok: res.ok, body };
}

/* ------------------------------------------------------------------ */
/*  Types de demande (page « Démarches »)                              */
/* ------------------------------------------------------------------ */

export const fetchFiltres = (signal?: AbortSignal) =>
  getJson<Filtres>("/types-demande/filtres", signal);

export const fetchTypesDemande = (
  p: TypesDemandeParams,
  signal?: AbortSignal,
) =>
  getJson<{ data: TypeDemande[]; meta: PageMeta }>(
    `/types-demande?${toSearchParams(p)}`,
    signal,
  );

/** Options de la sidebar « Services ». */
export function useFiltres() {
  const [services, setServices] = useState<ServiceOption[]>([]);
  useEffect(() => {
    const ctrl = new AbortController();
    fetchFiltres(ctrl.signal)
      .then((f) => setServices(f.services))
      .catch(() => {});
    return () => ctrl.abort();
  }, []);
  return services;
}

/** Résultats paginés ; relance l'appel (et annule le précédent) à chaque changement de paramètre. */
export function useTypesDemande(params: TypesDemandeParams) {
  const cle = JSON.stringify(params);
  const [etat, setEtat] = useState<{
    data: TypeDemande[];
    meta: PageMeta | null;
    loading: boolean;
    error: string | null;
  }>({ data: [], meta: null, loading: true, error: null });

  useEffect(() => {
    const ctrl = new AbortController();
    setEtat((e) => ({ ...e, loading: true, error: null }));
    fetchTypesDemande(JSON.parse(cle) as TypesDemandeParams, ctrl.signal)
      .then(({ data, meta }) =>
        setEtat({ data, meta, loading: false, error: null }),
      )
      .catch((err: Error) => {
        if (err.name !== "AbortError")
          setEtat((e) => ({ ...e, loading: false, error: err.message }));
      });
    return () => ctrl.abort();
  }, [cle]);

  return etat;
}

/** Bouton « Demander » : crée un brouillon. 409 = une demande est déjà ouverte pour cette démarche. */
export async function creerDemande(typeDemandeId: number, token?: string) {
  const res = await fetch(`${API_URL}/demandes`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...authHeaders(token),
    },
    body: JSON.stringify({ type_demande_id: typeDemandeId }),
  });
  const body = await res.json().catch(() => null);
  return { status: res.status, ok: res.ok, body };
}

/* ------------------------------------------------------------------ */
/*  Services (catalogue)                                               */
/* ------------------------------------------------------------------ */

export interface Service {
  id: number;
  code: string;
  libelle: string;
  description: string | null;
  mots_cles: string | null;
  icone: string | null;
  ordre: number;
  actif: boolean;
  created_at: string;
  updated_at: string;
}

/** Champs modifiables d'un service. */
export type ServiceChamps = Partial<
  Omit<Service, "id" | "created_at" | "updated_at">
>;

export const SERVICES_PAR_PAGE = 12;

export interface ServicesParams {
  /** undefined = tous, true = actifs, false = inactifs */
  actif?: boolean;
  page: number;
  perPage?: number;
}

function servicesQuery(p: ServicesParams): string {
  const sp = new URLSearchParams();
  sp.set("page", String(p.page));
  sp.set("per_page", String(p.perPage ?? SERVICES_PAR_PAGE));
  if (p.actif !== undefined) sp.set("actif", p.actif ? "1" : "0");
  return sp.toString();
}

export const fetchServices = (p: ServicesParams, signal?: AbortSignal) =>
  getJson<{ data: Service[]; meta: PageMeta }>(
    `/services?${servicesQuery(p)}`,
    signal,
  );

/** GET /services/{id} : 200 + { data }, 404 si introuvable (ou inactif sans autorisation). */
export async function fetchService(id: number, signal?: AbortSignal) {
  const res = await fetch(`${API_URL}/services/${id}`, {
    signal,
    headers: {
      Accept: "application/json",
      ...authHeaders(),
    },
  });
  const body = await res.json().catch(() => null);
  return { status: res.status, ok: res.ok, body };
}

/** POST /services : 201 + { data }, 422 + { errors } si validation échoue. */
export const creerService = (champs: ServiceChamps, token?: string) =>
  sendJson("POST", "/services", champs, token);

/** PATCH /services/{id} : modification partielle (ex. { actif: false }). */
export const modifierService = (
  id: number,
  champs: ServiceChamps,
  token?: string,
) => sendJson("PATCH", `/services/${id}`, champs, token);

/** DELETE /services/{id} : 204 si supprimé, 409 si le service est encore utilisé. */
export const supprimerService = (id: number, token?: string) =>
  sendJson("DELETE", `/services/${id}`, undefined, token);

/** Services paginés ; `reload()` relance l'appel. */
export function useServices(params: ServicesParams) {
  const cle = JSON.stringify(params);
  const [reloadKey, setReloadKey] = useState(0);
  const [etat, setEtat] = useState<{
    services: Service[];
    meta: PageMeta | null;
    loading: boolean;
    error: string | null;
  }>({ services: [], meta: null, loading: true, error: null });

  useEffect(() => {
    const ctrl = new AbortController();
    setEtat((e) => ({ ...e, loading: true, error: null }));
    fetchServices(JSON.parse(cle) as ServicesParams, ctrl.signal)
      .then(({ data, meta }) =>
        setEtat({ services: data, meta, loading: false, error: null }),
      )
      .catch((err: Error) => {
        if (err.name !== "AbortError")
          setEtat((e) => ({ ...e, loading: false, error: err.message }));
      });
    return () => ctrl.abort();
  }, [cle, reloadKey]);

  return { ...etat, reload: () => setReloadKey((k) => k + 1) };
}

/** Compteurs des onglets (tous / actifs / inactifs), lus dans meta.total. */
export function useServicesCounts() {
  const [reloadKey, setReloadKey] = useState(0);
  const [counts, setCounts] = useState({ tous: 0, actifs: 0, inactifs: 0 });

  useEffect(() => {
    const ctrl = new AbortController();
    const total = (actif?: boolean) =>
      fetchServices({ actif, page: 1, perPage: 1 }, ctrl.signal).then(
        (r) => r.meta.total,
      );
    Promise.all([total(), total(true), total(false)])
      .then(([tous, actifs, inactifs]) => setCounts({ tous, actifs, inactifs }))
      .catch(() => {});
    return () => ctrl.abort();
  }, [reloadKey]);

  return { counts, reloadCounts: () => setReloadKey((k) => k + 1) };
}
