<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\StatutDemande;
use App\Http\Controllers\Controller;
use App\Http\Requests\ChangerStatutDemandeRequest;
use App\Http\Requests\DeposerDemandeRequest;
use App\Http\Resources\DemandeResource;
use App\Models\Demande;
use App\Services\DemandeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Symfony\Component\HttpFoundation\Response;

class DemandeController extends Controller
{
    public function __construct(
        protected DemandeService $demandeService
    ) {}

    /**
     * POST /api/v1/demandes
     * Déposer une demande pour l'usager connecté.
     * Statut initial automatique : « déposée ».
     */
    public function store(DeposerDemandeRequest $request): JsonResponse
    {
        $user = $request->user();
        $usager = $user->usager;

        if (! $usager) {
            return response()->json([
                'message' => "Profil usager introuvable. Veuillez compléter votre profil.",
            ], Response::HTTP_FORBIDDEN);
        }

        $demande = $this->demandeService->deposer($usager, $request->validated());

        return (new DemandeResource($demande))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * GET /api/v1/demandes
     * Consulter les demandes d'un usager, de la plus récente à la plus ancienne.
     * Filtre optionnel par statut (?statut=déposée) et pagination (max 20 par page).
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $user = $request->user();

        $query = Demande::query();

        // Ségrégation des accès : l'usager ne voit QUE ses demandes
        if ($user->type_compte === 'usager') {
            $usager = $user->usager;
            $query->pourUsager($usager ? $usager->id : 0);
        } else {
            // Un agent a une vision globale
            $query->with(['usager', 'agent']);
        }

        // Filtre optionnel par statut
        if ($request->filled('statut')) {
            $query->filtrerStatut($request->query('statut'));
        }

        // Tri antichronologique
        $query->orderByDesc('created_at');

        // Pagination : 20 max par page
        $perPage = min(max((int) $request->query('per_page', 20), 1), 20);

        $demandes = $query->paginate($perPage);

        return DemandeResource::collection($demandes);
    }

    /**
     * GET /api/v1/demandes/{demande}
     * Consulter le détail d'une demande.
     */
    public function show(Request $request, Demande $demande): DemandeResource|JsonResponse
    {
        $user = $request->user();

        // Vérification d'accès : usager uniquement sur sa propre demande
        if ($user->type_compte === 'usager' && $demande->usager_id !== $user->usager?->id) {
            return response()->json([
                'message' => 'Accès non autorisé à cette demande.',
            ], Response::HTTP_FORBIDDEN);
        }

        return new DemandeResource($demande->load(['usager', 'agent']));
    }

    /**
     * PATCH /api/v1/demandes/{demande}/statut
     * Faire avancer le traitement d'une demande selon son cycle de vie (réservé à l'agent).
     */
    public function changerStatut(ChangerStatutDemandeRequest $request, Demande $demande): DemandeResource|JsonResponse
    {
        $user = $request->user();

        if ($user->type_compte !== 'agent') {
            return response()->json([
                'message' => 'Seul un agent administratif peut faire avancer le traitement d\'une demande.',
            ], Response::HTTP_FORBIDDEN);
        }

        $agent = $user->agent;
        if (! $agent) {
            return response()->json([
                'message' => 'Profil agent introuvable.',
            ], Response::HTTP_FORBIDDEN);
        }

        $cible = StatutDemande::tryFromAny($request->validated('statut'));
        if (! $cible) {
            return response()->json([
                'message' => 'Statut de transition invalide.',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $motif = $request->validated('motif');

        $demandeMAJ = $this->demandeService->changerStatut($demande, $agent, $cible, $motif);

        return new DemandeResource($demandeMAJ->load(['usager', 'agent']));
    }

    /**
     * GET /api/v1/demandes/statistiques
     * Compte le nombre de demandes par statut (Bonus).
     */
    public function statistiques(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = Demande::query();
        if ($user->type_compte === 'usager') {
            $usager = $user->usager;
            $query->pourUsager($usager ? $usager->id : 0);
        }

        $statutsRaw = (clone $query)
            ->selectRaw('statut, count(*) as total')
            ->groupBy('statut')
            ->pluck('total', 'statut')
            ->toArray();

        $total = array_sum($statutsRaw);

        $parStatut = [];
        foreach (StatutDemande::cases() as $case) {
            $parStatut[$case->value] = (int) ($statutsRaw[$case->codeDb()] ?? 0);
        }

        return response()->json([
            'data' => [
                'total' => $total,
                'par_statut' => $parStatut,
            ],
        ]);
    }
}
