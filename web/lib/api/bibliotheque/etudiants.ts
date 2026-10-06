import { requestBiblio } from "./client";
import type { ApiResponse, CreateEtudiantDTO, Etudiant, UpdateEtudiantDTO } from "./types";

/**
 * Récupérer la liste de tous les étudiants.
 */
export async function getEtudiants(): Promise<ApiResponse<Etudiant[]>> {
  return requestBiblio<Etudiant[]>("/etudiants", {
    method: "GET",
  });
}

/**
 * Récupérer un étudiant par son identifiant.
 */
export async function getEtudiant(id: number | string): Promise<ApiResponse<Etudiant>> {
  return requestBiblio<Etudiant>(`/etudiants/${id}`, {
    method: "GET",
  });
}

/**
 * Créer un nouvel étudiant.
 */
export async function createEtudiant(data: CreateEtudiantDTO): Promise<ApiResponse<Etudiant>> {
  return requestBiblio<Etudiant>("/etudiants", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/**
 * Mettre à jour un étudiant existant.
 */
export async function updateEtudiant(
  id: number | string,
  data: UpdateEtudiantDTO
): Promise<ApiResponse<Etudiant>> {
  return requestBiblio<Etudiant>(`/etudiants/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

/**
 * Supprimer un étudiant.
 */
export async function deleteEtudiant(id: number | string): Promise<ApiResponse<void>> {
  return requestBiblio<void>(`/etudiants/${id}`, {
    method: "DELETE",
  });
}

