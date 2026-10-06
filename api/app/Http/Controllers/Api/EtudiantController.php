<?php

namespace App\Http\Controllers\Api;

use App\Actions\Etudiant\CreateEtudiantAction;
use App\Actions\Etudiant\DeleteEtudiantAction;
use App\Actions\Etudiant\UpdateEtudiantAction;
use App\Exceptions\BusinessConflictException;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEtudiantRequest;
use App\Http\Requests\UpdateEtudiantRequest;
use App\Http\Resources\EtudiantResource;
use App\Models\Etudiant;
use App\Support\SecurityIdHelper;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Throwable;

class EtudiantController extends Controller
{
    /**
     * GET /api/bibliotheque/etudiants
     * Afficher la liste de tous les étudiants.
     */
    public function index(): JsonResponse
    {
        try {
            $etudiants = Etudiant::with('prets.livre')->get();

            return response()->json([
                'message' => 'Liste des étudiants récupérée avec succès.',
                'data' => EtudiantResource::collection($etudiants),
            ], 200);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Une erreur interne est survenue lors de la récupération.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * POST /api/bibliotheque/etudiants
     * Créer un nouvel étudiant.
     */
    public function store(StoreEtudiantRequest $request, CreateEtudiantAction $action): JsonResponse
    {
        try {
            $etudiant = $action->execute($request->validated());

            return response()->json([
                'message' => 'Étudiant créé avec succès.',
                'data' => new EtudiantResource($etudiant),
            ], 201);
        } catch (BusinessConflictException $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 409);
        } catch (QueryException $e) {
            return response()->json([
                'message' => 'Conflit d\'intégrité des données.',
                'error' => $e->getMessage(),
            ], 409);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Une erreur interne est survenue lors de la création.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * GET /api/bibliotheque/etudiants/{id}
     * Afficher les détails d'un étudiant (Accepte P00001 ou 1).
     */
    public function show(mixed $id): JsonResponse
    {
        $decodedId = SecurityIdHelper::decode($id);

        if (!$decodedId) {
            return response()->json([
                'message' => 'L\'identifiant fourni est invalide.',
            ], 400);
        }

        try {
            $etudiant = Etudiant::with('prets.livre')->find($decodedId);

            if (!$etudiant) {
                return response()->json([
                    'message' => 'Étudiant introuvable.',
                ], 404);
            }

            return response()->json([
                'message' => 'Étudiant récupéré avec succès.',
                'data' => new EtudiantResource($etudiant),
            ], 200);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Une erreur interne est survenue.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * PUT/PATCH /api/bibliotheque/etudiants/{id}
     * Mettre à jour un étudiant (Accepte P00001 ou 1).
     */
    public function update(UpdateEtudiantRequest $request, mixed $id, UpdateEtudiantAction $action): JsonResponse
    {
        $decodedId = SecurityIdHelper::decode($id);

        if (!$decodedId) {
            return response()->json([
                'message' => 'L\'identifiant fourni est invalide.',
            ], 400);
        }

        try {
            $etudiant = Etudiant::find($decodedId);

            if (!$etudiant) {
                return response()->json([
                    'message' => 'Étudiant introuvable.',
                ], 404);
            }

            $updatedEtudiant = $action->execute($etudiant, $request->validated());

            return response()->json([
                'message' => 'Étudiant mis à jour avec succès.',
                'data' => new EtudiantResource($updatedEtudiant),
            ], 200);
        } catch (BusinessConflictException $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 409);
        } catch (QueryException $e) {
            return response()->json([
                'message' => 'Conflit d\'intégrité des données.',
                'error' => $e->getMessage(),
            ], 409);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Une erreur interne est survenue lors de la mise à jour.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * DELETE /api/bibliotheque/etudiants/{id}
     * Supprimer un étudiant (Accepte P00001 ou 1).
     */
    public function destroy(mixed $id, DeleteEtudiantAction $action): JsonResponse
    {
        $decodedId = SecurityIdHelper::decode($id);

        if (!$decodedId) {
            return response()->json([
                'message' => 'L\'identifiant fourni est invalide.',
            ], 400);
        }

        try {
            $etudiant = Etudiant::find($decodedId);

            if (!$etudiant) {
                return response()->json([
                    'message' => 'Étudiant introuvable.',
                ], 404);
            }

            $action->execute($etudiant);

            return response()->json([
                'message' => 'Étudiant supprimé avec succès.',
            ], 200);
        } catch (BusinessConflictException $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 409);
        } catch (QueryException $e) {
            return response()->json([
                'message' => 'Impossible de supprimer cet étudiant : des dépendances existent en base.',
                'error' => $e->getMessage(),
            ], 409);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Une erreur interne est survenue lors de la suppression.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
