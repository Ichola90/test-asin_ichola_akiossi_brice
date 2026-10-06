<?php

namespace App\Http\Controllers\Api;

use App\Actions\Livre\CreateLivreAction;
use App\Actions\Livre\DeleteLivreAction;
use App\Actions\Livre\UpdateLivreAction;
use App\Exceptions\BusinessConflictException;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreLivreRequest;
use App\Http\Requests\UpdateLivreRequest;
use App\Http\Resources\LivreResource;
use App\Models\Livre;
use App\Support\SecurityIdHelper;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Throwable;

class LivreController extends Controller
{
    /**
     * GET /api/bibliotheque/livres
     * Afficher la liste de tous les livres avec leurs relations (auteur, éditeur, thème).
     */
    public function index(): JsonResponse
    {
        try {
            $livres = Livre::with(['auteur', 'editeur', 'theme'])->get();

            return response()->json([
                'message' => 'Liste des livres récupérée avec succès.',
                'data' => LivreResource::collection($livres),
            ], 200);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Une erreur interne est survenue lors de la récupération.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * POST /api/bibliotheque/livres
     * Créer un nouveau livre.
     */
    public function store(StoreLivreRequest $request, CreateLivreAction $action): JsonResponse
    {
        try {
            $livre = $action->execute($request->validated());

            return response()->json([
                'message' => 'Livre créé avec succès.',
                'data' => new LivreResource($livre),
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
     * GET /api/bibliotheque/livres/{id}
     * Afficher un livre par son identifiant (Accepte P00001 ou 1).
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
            $livre = Livre::with(['auteur', 'editeur', 'theme'])->find($decodedId);

            if (!$livre) {
                return response()->json([
                    'message' => 'Livre introuvable.',
                ], 404);
            }

            return response()->json([
                'message' => 'Livre récupéré avec succès.',
                'data' => new LivreResource($livre),
            ], 200);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Une erreur interne est survenue.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * PUT/PATCH /api/bibliotheque/livres/{id}
     * Mettre à jour un livre (Accepte P00001 ou 1).
     */
    public function update(UpdateLivreRequest $request, mixed $id, UpdateLivreAction $action): JsonResponse
    {
        $decodedId = SecurityIdHelper::decode($id);

        if (!$decodedId) {
            return response()->json([
                'message' => 'L\'identifiant fourni est invalide.',
            ], 400);
        }

        try {
            $livre = Livre::find($decodedId);

            if (!$livre) {
                return response()->json([
                    'message' => 'Livre introuvable.',
                ], 404);
            }

            $updatedLivre = $action->execute($livre, $request->validated());

            return response()->json([
                'message' => 'Livre mis à jour avec succès.',
                'data' => new LivreResource($updatedLivre),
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
     * DELETE /api/bibliotheque/livres/{id}
     * Supprimer un livre (Accepte P00001 ou 1).
     */
    public function destroy(mixed $id, DeleteLivreAction $action): JsonResponse
    {
        $decodedId = SecurityIdHelper::decode($id);

        if (!$decodedId) {
            return response()->json([
                'message' => 'L\'identifiant fourni est invalide.',
            ], 400);
        }

        try {
            $livre = Livre::find($decodedId);

            if (!$livre) {
                return response()->json([
                    'message' => 'Livre introuvable.',
                ], 404);
            }

            $action->execute($livre);

            return response()->json([
                'message' => 'Livre supprimé avec succès.',
            ], 200);
        } catch (BusinessConflictException $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 409);
        } catch (QueryException $e) {
            return response()->json([
                'message' => 'Impossible de supprimer ce livre : des dépendances existent en base.',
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
