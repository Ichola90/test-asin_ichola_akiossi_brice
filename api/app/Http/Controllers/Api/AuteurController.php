<?php

namespace App\Http\Controllers\Api;

use App\Actions\Auteur\CreateAuteurAction;
use App\Actions\Auteur\DeleteAuteurAction;
use App\Actions\Auteur\UpdateAuteurAction;
use App\Exceptions\BusinessConflictException;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAuteurRequest;
use App\Http\Requests\UpdateAuteurRequest;
use App\Http\Resources\AuteurResource;
use App\Models\Auteur;
use App\Support\SecurityIdHelper;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Throwable;

class AuteurController extends Controller
{
    /**
     * GET /api/bibliotheque/auteurs
     * Afficher la liste de tous les auteurs.
     */
    public function index(): JsonResponse
    {
        try {
            $auteurs = Auteur::with('livres')->get();

            return response()->json([
                'message' => 'Liste des auteurs récupérée avec succès.',
                'data' => AuteurResource::collection($auteurs),
            ], 200);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Une erreur interne est survenue lors de la récupération.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * POST /api/bibliotheque/auteurs
     * Créer un nouvel auteur.
     */
    public function store(StoreAuteurRequest $request, CreateAuteurAction $action): JsonResponse
    {
        try {
            $auteur = $action->execute($request->validated());

            return response()->json([
                'message' => 'Auteur créé avec succès.',
                'data' => new AuteurResource($auteur),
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
     * GET /api/bibliotheque/auteurs/{id}
     * Afficher un auteur (Accepte P00001 ou 1).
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
            $auteur = Auteur::with('livres')->find($decodedId);

            if (!$auteur) {
                return response()->json([
                    'message' => 'Auteur introuvable.',
                ], 404);
            }

            return response()->json([
                'message' => 'Auteur récupéré avec succès.',
                'data' => new AuteurResource($auteur),
            ], 200);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Une erreur interne est survenue.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * PUT/PATCH /api/bibliotheque/auteurs/{id}
     * Mettre à jour un auteur (Accepte P00001 ou 1).
     */
    public function update(UpdateAuteurRequest $request, mixed $id, UpdateAuteurAction $action): JsonResponse
    {
        $decodedId = SecurityIdHelper::decode($id);

        if (!$decodedId) {
            return response()->json([
                'message' => 'L\'identifiant fourni est invalide.',
            ], 400);
        }

        try {
            $auteur = Auteur::find($decodedId);

            if (!$auteur) {
                return response()->json([
                    'message' => 'Auteur introuvable.',
                ], 404);
            }

            $updatedAuteur = $action->execute($auteur, $request->validated());

            return response()->json([
                'message' => 'Auteur mis à jour avec succès.',
                'data' => new AuteurResource($updatedAuteur),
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
     * DELETE /api/bibliotheque/auteurs/{id}
     * Supprimer un auteur (Accepte P00001 ou 1).
     */
    public function destroy(mixed $id, DeleteAuteurAction $action): JsonResponse
    {
        $decodedId = SecurityIdHelper::decode($id);

        if (!$decodedId) {
            return response()->json([
                'message' => 'L\'identifiant fourni est invalide.',
            ], 400);
        }

        try {
            $auteur = Auteur::find($decodedId);

            if (!$auteur) {
                return response()->json([
                    'message' => 'Auteur introuvable.',
                ], 404);
            }

            $action->execute($auteur);

            return response()->json([
                'message' => 'Auteur supprimé avec succès.',
            ], 200);
        } catch (BusinessConflictException $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 409);
        } catch (QueryException $e) {
            return response()->json([
                'message' => 'Impossible de supprimer cet auteur : des dépendances existent en base.',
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
