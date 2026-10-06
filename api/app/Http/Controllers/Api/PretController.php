<?php

namespace App\Http\Controllers\Api;

use App\Actions\Pret\CreatePretAction;
use App\Actions\Pret\DeletePretAction;
use App\Actions\Pret\UpdatePretAction;
use App\Exceptions\BusinessConflictException;
use App\Http\Controllers\Controller;
use App\Http\Requests\StorePretRequest;
use App\Http\Requests\UpdatePretRequest;
use App\Http\Resources\PretResource;
use App\Models\Pret;
use App\Support\SecurityIdHelper;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Throwable;

class PretController extends Controller
{
    /**
     * GET /api/bibliotheque/prets
     * Afficher la liste de tous les prêts avec les détails de l'étudiant et du livre.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Pret::with(['etudiant', 'livre']);

            if ($request->filled('numEtd')) {
                $decodedEtd = SecurityIdHelper::decode($request->query('numEtd'));
                $query->where('numEtd', $decodedEtd ?? $request->query('numEtd'));
            }

            if ($request->filled('numLivre')) {
                $decodedLivre = SecurityIdHelper::decode($request->query('numLivre'));
                $query->where('numLivre', $decodedLivre ?? $request->query('numLivre'));
            }

            if ($request->filled('datePret') && strtotime($request->query('datePret'))) {
                $query->where('datePret', date('Y-m-d', strtotime($request->query('datePret'))));
            }

            if ($request->boolean('en_cours')) {
                $query->whereNull('dateRetour');
            }

            $prets = $query->orderBy('datePret', 'desc')->get();

            return response()->json([
                'message' => 'Liste des prêts récupérée avec succès.',
                'data' => PretResource::collection($prets),
            ], 200);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Une erreur interne est survenue lors de la récupération.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * POST /api/bibliotheque/prets
     * Enregistrer un nouvel emprunt de livre.
     */
    public function store(StorePretRequest $request, CreatePretAction $action): JsonResponse
    {
        try {
            $pret = $action->execute($request->validated());

            return response()->json([
                'message' => 'Prêt enregistré avec succès.',
                'data' => new PretResource($pret),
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
                'message' => 'Une erreur interne est survenue lors de l\'enregistrement du prêt.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * GET /api/bibliotheque/prets/{numEtd}/{numLivre}/{datePret}
     * Afficher un prêt spécifique par sa clé composite (Accepte P00001 ou 1).
     */
    public function show(mixed $numEtd, mixed $numLivre, mixed $datePret): JsonResponse
    {
        $decodedNumEtd = SecurityIdHelper::decode($numEtd);
        $decodedNumLivre = SecurityIdHelper::decode($numLivre);

        if (!$decodedNumEtd || !$decodedNumLivre || !strtotime($datePret)) {
            return response()->json([
                'message' => 'Les paramètres de la clé composite sont invalides.',
            ], 400);
        }

        try {
            $formattedDatePret = date('Y-m-d', strtotime($datePret));

            $pret = Pret::with(['etudiant', 'livre'])
                ->where('numEtd', $decodedNumEtd)
                ->where('numLivre', $decodedNumLivre)
                ->where('datePret', $formattedDatePret)
                ->first();

            if (!$pret) {
                return response()->json([
                    'message' => 'Prêt introuvable.',
                ], 404);
            }

            return response()->json([
                'message' => 'Prêt récupéré avec succès.',
                'data' => new PretResource($pret),
            ], 200);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Une erreur interne est survenue.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * PUT/PATCH /api/bibliotheque/prets/{numEtd}/{numLivre}/{datePret}
     * Mettre à jour un prêt (Accepte P00001 ou 1).
     */
    public function update(UpdatePretRequest $request, mixed $numEtd, mixed $numLivre, mixed $datePret, UpdatePretAction $action): JsonResponse
    {
        $decodedNumEtd = SecurityIdHelper::decode($numEtd);
        $decodedNumLivre = SecurityIdHelper::decode($numLivre);

        if (!$decodedNumEtd || !$decodedNumLivre || !strtotime($datePret)) {
            return response()->json([
                'message' => 'Les paramètres de la clé composite sont invalides.',
            ], 400);
        }

        try {
            $formattedDatePret = date('Y-m-d', strtotime($datePret));

            $pret = Pret::where('numEtd', $decodedNumEtd)
                ->where('numLivre', $decodedNumLivre)
                ->where('datePret', $formattedDatePret)
                ->first();

            if (!$pret) {
                return response()->json([
                    'message' => 'Prêt introuvable.',
                ], 404);
            }

            $updatedPret = $action->execute($decodedNumEtd, $decodedNumLivre, $datePret, $request->validated());

            return response()->json([
                'message' => 'Prêt mis à jour avec succès.',
                'data' => new PretResource($updatedPret),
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
     * DELETE /api/bibliotheque/prets/{numEtd}/{numLivre}/{datePret}
     * Supprimer un enregistrement de prêt (Accepte P00001 ou 1).
     */
    public function destroy(mixed $numEtd, mixed $numLivre, mixed $datePret, DeletePretAction $action): JsonResponse
    {
        $decodedNumEtd = SecurityIdHelper::decode($numEtd);
        $decodedNumLivre = SecurityIdHelper::decode($numLivre);

        if (!$decodedNumEtd || !$decodedNumLivre || !strtotime($datePret)) {
            return response()->json([
                'message' => 'Les paramètres de la clé composite sont invalides.',
            ], 400);
        }

        try {
            $formattedDatePret = date('Y-m-d', strtotime($datePret));

            $pret = Pret::where('numEtd', $decodedNumEtd)
                ->where('numLivre', $decodedNumLivre)
                ->where('datePret', $formattedDatePret)
                ->first();

            if (!$pret) {
                return response()->json([
                    'message' => 'Prêt introuvable.',
                ], 404);
            }

            $action->execute($decodedNumEtd, $decodedNumLivre, $datePret);

            return response()->json([
                'message' => 'Prêt supprimé avec succès.',
            ], 200);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Une erreur interne est survenue lors de la suppression.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
