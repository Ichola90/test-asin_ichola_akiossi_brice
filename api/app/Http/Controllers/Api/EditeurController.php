<?php

namespace App\Http\Controllers\Api;

use App\Actions\Editeur\CreateEditeurAction;
use App\Actions\Editeur\DeleteEditeurAction;
use App\Actions\Editeur\UpdateEditeurAction;
use App\Exceptions\BusinessConflictException;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEditeurRequest;
use App\Http\Requests\UpdateEditeurRequest;
use App\Http\Resources\EditeurResource;
use App\Models\Editeur;
use App\Support\SecurityIdHelper;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Throwable;

class EditeurController extends Controller
{
    /**
     * GET /api/bibliotheque/editeurs
     * Afficher la liste de tous les éditeurs.
     */
    public function index(): JsonResponse
    {
        try {
            $editeurs = Editeur::with('livres')->get();

            return response()->json([
                'message' => 'Liste des éditeurs récupérée avec succès.',
                'data' => EditeurResource::collection($editeurs),
            ], 200);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Une erreur interne est survenue lors de la récupération.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * POST /api/bibliotheque/editeurs
     * Créer un nouvel éditeur.
     */
    public function store(StoreEditeurRequest $request, CreateEditeurAction $action): JsonResponse
    {
        try {
            $editeur = $action->execute($request->validated());

            return response()->json([
                'message' => 'Éditeur créé avec succès.',
                'data' => new EditeurResource($editeur),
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
     * GET /api/bibliotheque/editeurs/{id}
     * Afficher un éditeur (Accepte P00001 ou 1).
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
            $editeur = Editeur::with('livres')->find($decodedId);

            if (!$editeur) {
                return response()->json([
                    'message' => 'Éditeur introuvable.',
                ], 404);
            }

            return response()->json([
                'message' => 'Éditeur récupéré avec succès.',
                'data' => new EditeurResource($editeur),
            ], 200);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Une erreur interne est survenue.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * PUT/PATCH /api/bibliotheque/editeurs/{id}
     * Mettre à jour un éditeur (Accepte P00001 ou 1).
     */
    public function update(UpdateEditeurRequest $request, mixed $id, UpdateEditeurAction $action): JsonResponse
    {
        $decodedId = SecurityIdHelper::decode($id);

        if (!$decodedId) {
            return response()->json([
                'message' => 'L\'identifiant fourni est invalide.',
            ], 400);
        }

        try {
            $editeur = Editeur::find($decodedId);

            if (!$editeur) {
                return response()->json([
                    'message' => 'Éditeur introuvable.',
                ], 404);
            }

            $updatedEditeur = $action->execute($editeur, $request->validated());

            return response()->json([
                'message' => 'Éditeur mis à jour avec succès.',
                'data' => new EditeurResource($updatedEditeur),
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
     * DELETE /api/bibliotheque/editeurs/{id}
     * Supprimer un éditeur (Accepte P00001 ou 1).
     */
    public function destroy(mixed $id, DeleteEditeurAction $action): JsonResponse
    {
        $decodedId = SecurityIdHelper::decode($id);

        if (!$decodedId) {
            return response()->json([
                'message' => 'L\'identifiant fourni est invalide.',
            ], 400);
        }

        try {
            $editeur = Editeur::find($decodedId);

            if (!$editeur) {
                return response()->json([
                    'message' => 'Éditeur introuvable.',
                ], 404);
            }

            $action->execute($editeur);

            return response()->json([
                'message' => 'Éditeur supprimé avec succès.',
            ], 200);
        } catch (BusinessConflictException $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 409);
        } catch (QueryException $e) {
            return response()->json([
                'message' => 'Impossible de supprimer cet éditeur : des dépendances existent en base.',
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
