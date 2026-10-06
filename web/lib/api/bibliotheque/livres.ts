import { requestBiblio } from "./client";
import type {
  ApiResponse,
  Auteur,
  CreateLivreDTO,
  Editeur,
  Livre,
  Theme,
  UpdateLivreDTO,
} from "./types";

/**
 * Récupérer la liste de tous les livres avec leurs relations.
 */
export async function getLivres(): Promise<ApiResponse<Livre[]>> {
  return requestBiblio<Livre[]>("/livres", {
    method: "GET",
  });
}

/**
 * Récupérer les détails d'un livre par son identifiant (P00001 ou 1).
 */
export async function getLivre(id: number | string): Promise<ApiResponse<Livre>> {
  return requestBiblio<Livre>(`/livres/${id}`, {
    method: "GET",
  });
}

/**
 * Créer un nouveau livre.
 */
export async function createLivre(data: CreateLivreDTO): Promise<ApiResponse<Livre>> {
  return requestBiblio<Livre>("/livres", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/**
 * Mettre à jour un livre existant.
 */
export async function updateLivre(
  id: number | string,
  data: UpdateLivreDTO,
): Promise<ApiResponse<Livre>> {
  return requestBiblio<Livre>(`/livres/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

/**
 * Supprimer un livre.
 */
export async function deleteLivre(id: number | string): Promise<ApiResponse<void>> {
  return requestBiblio<void>(`/livres/${id}`, {
    method: "DELETE",
  });
}

/**
 * Récupérer les auteurs pour les sélecteurs.
 */
export async function getAuteurs(): Promise<ApiResponse<Auteur[]>> {
  return requestBiblio<Auteur[]>("/auteurs", {
    method: "GET",
  });
}

/**
 * Récupérer les éditeurs pour les sélecteurs.
 */
export async function getEditeurs(): Promise<ApiResponse<Editeur[]>> {
  return requestBiblio<Editeur[]>("/editeurs", {
    method: "GET",
  });
}

/**
 * Récupérer les thèmes pour les sélecteurs.
 */
export async function getThemes(): Promise<ApiResponse<Theme[]>> {
  return requestBiblio<Theme[]>("/themes", {
    method: "GET",
  });
}

