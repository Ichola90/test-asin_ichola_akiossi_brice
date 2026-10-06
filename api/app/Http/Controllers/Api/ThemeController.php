<?php

namespace App\Http\Controllers\Api;

use App\Actions\Theme\CreateThemeAction;
use App\Actions\Theme\DeleteThemeAction;
use App\Actions\Theme\UpdateThemeAction;
use App\Exceptions\BusinessConflictException;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreThemeRequest;
use App\Http\Requests\UpdateThemeRequest;
use App\Http\Resources\ThemeResource;
use App\Models\Theme;
use App\Support\SecurityIdHelper;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Throwable;

class ThemeController extends Controller
{
    /**
     * GET /api/bibliotheque/themes
     * Afficher la liste de tous les thèmes.
     */
    public function index(): JsonResponse
    {
        try {
            $themes = Theme::with('livres')->get();

            return response()->json([
                'message' => 'Liste des thèmes récupérée avec succès.',
                'data' => ThemeResource::collection($themes),
            ], 200);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Une erreur interne est survenue lors de la récupération.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * POST /api/bibliotheque/themes
     * Créer un nouveau thème.
     */
    public function store(StoreThemeRequest $request, CreateThemeAction $action): JsonResponse
    {
        try {
            $theme = $action->execute($request->validated());

            return response()->json([
                'message' => 'Thème créé avec succès.',
                'data' => new ThemeResource($theme),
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
     * GET /api/bibliotheque/themes/{id}
     * Afficher un thème (Accepte P00001 ou 1).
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
            $theme = Theme::with('livres')->find($decodedId);

            if (!$theme) {
                return response()->json([
                    'message' => 'Thème introuvable.',
                ], 404);
            }

            return response()->json([
                'message' => 'Thème récupéré avec succès.',
                'data' => new ThemeResource($theme),
            ], 200);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Une erreur interne est survenue.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * PUT/PATCH /api/bibliotheque/themes/{id}
     * Mettre à jour un thème (Accepte P00001 ou 1).
     */
    public function update(UpdateThemeRequest $request, mixed $id, UpdateThemeAction $action): JsonResponse
    {
        $decodedId = SecurityIdHelper::decode($id);

        if (!$decodedId) {
            return response()->json([
                'message' => 'L\'identifiant fourni est invalide.',
            ], 400);
        }

        try {
            $theme = Theme::find($decodedId);

            if (!$theme) {
                return response()->json([
                    'message' => 'Thème introuvable.',
                ], 404);
            }

            $updatedTheme = $action->execute($theme, $request->validated());

            return response()->json([
                'message' => 'Thème mis à jour avec succès.',
                'data' => new ThemeResource($updatedTheme),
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
     * DELETE /api/bibliotheque/themes/{id}
     * Supprimer un thème (Accepte P00001 ou 1).
     */
    public function destroy(mixed $id, DeleteThemeAction $action): JsonResponse
    {
        $decodedId = SecurityIdHelper::decode($id);

        if (!$decodedId) {
            return response()->json([
                'message' => 'L\'identifiant fourni est invalide.',
            ], 400);
        }

        try {
            $theme = Theme::find($decodedId);

            if (!$theme) {
                return response()->json([
                    'message' => 'Thème introuvable.',
                ], 404);
            }

            $action->execute($theme);

            return response()->json([
                'message' => 'Thème supprimé avec succès.',
            ], 200);
        } catch (BusinessConflictException $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 409);
        } catch (QueryException $e) {
            return response()->json([
                'message' => 'Impossible de supprimer ce thème : des dépendances existent en base.',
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
