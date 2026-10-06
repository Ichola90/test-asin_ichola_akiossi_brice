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

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const url = `${API_URL}${path}`;

  let res: Response;
  try {
    res = await fetch(url, {
      signal,
      headers: { Accept: "application/json" },
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e; // annulation normale
    throw new Error(`Serveur injoignable ou bloqué par le CORS : ${url}`);
  }

  if (!res.ok) throw new Error(`Erreur API (${res.status}) : ${url}`);
  return res.json() as Promise<T>;
}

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
export async function creerDemande(typeDemandeId: number, token: string) {
  const res = await fetch(`${API_URL}/demandes`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ type_demande_id: typeDemandeId }),
  });
  const body = await res.json();
  return { status: res.status, ok: res.ok, body };
}
