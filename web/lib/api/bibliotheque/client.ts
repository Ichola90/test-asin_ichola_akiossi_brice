import type { ApiResponse } from "./types";

const SERVER_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000")
  .replace(/\/+$/, "")
  .replace(/\/api(\/bibliotheque)?$/, "");

export const BIBLIO_BASE_URL = `${SERVER_URL}/api/bibliotheque`;

/**
 * Fonction générique pour effectuer des requêtes sur l'API Bibliothèque
 * avec gestion de tous les statuts (200, 201, 400, 404, 409, 422, 500).
 */
export async function requestBiblio<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${BIBLIO_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const isJson = response.headers.get("content-type")?.includes("application/json");
    const result = isJson ? await response.json() : null;

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: result?.message ?? `Erreur serveur (${response.status})`,
        errors: result?.errors,
        data: result?.data,
      };
    }

    return {
      success: true,
      status: response.status,
      message: result?.message ?? "Opération effectuée avec succès.",
      data: result?.data,
    };
  } catch (error: any) {
    return {
      success: false,
      status: 0,
      message: error?.message ?? "Impossible de joindre le serveur API. Vérifiez que Laravel est démarré.",
    };
  }
}

