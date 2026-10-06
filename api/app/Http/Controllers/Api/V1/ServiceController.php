<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreServiceRequest;
use App\Http\Requests\UpdateServiceRequest;
use App\Http\Resources\ServiceResource;
use App\Models\Service;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ServiceController extends Controller
{
    /**
     * GET /api/v1/services
     * Params : q, actif (true|false), page, per_page (max 100)
     * Sans authentification, seuls les services actifs sont renvoyés.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate([
            'q'        => ['nullable', 'string', 'max:255'],
            'actif'    => ['nullable', 'boolean'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = Service::query()->recherche($request->query('q'));

        if ($request->user('sanctum')) {
            if ($request->has('actif')) {
                $query->where('actif', $request->boolean('actif'));
            }
        } else {
            $query->actif();
        }

        $services = $query
            ->orderBy('ordre')
            ->orderBy('libelle')
            ->paginate($request->integer('per_page', 15))
            ->withQueryString();

        return ServiceResource::collection($services);
    }

    /** GET /api/v1/services/{service} */
    public function show(Request $request, Service $service): ServiceResource
    {
        if (! $service->actif && ! $request->user('sanctum')) {
            abort(404);
        }

        return new ServiceResource($service);
    }

    /** POST /api/v1/services */
    public function store(StoreServiceRequest $request): JsonResponse
    {
        $service = Service::create($request->validated());

        return (new ServiceResource($service->refresh()))
            ->response()
            ->setStatusCode(201);
    }

    /** PUT|PATCH /api/v1/services/{service} */
    public function update(UpdateServiceRequest $request, Service $service): ServiceResource
    {
        $service->update($request->validated());

        return new ServiceResource($service->refresh());
    }

    /**
     * DELETE /api/v1/services/{service}
     * 409 si le service est encore référencé (clé étrangère) : le désactiver à la place.
     */
    public function destroy(Service $service): JsonResponse
    {
        try {
            $service->delete();
        } catch (QueryException $e) {
            $sqlState = $e->errorInfo[0] ?? (string) $e->getCode();

            if ($sqlState === '23503' || str_contains(strtolower($e->getMessage()), 'foreign key')) {
                return response()->json([
                    'message' => 'Ce service est utilisé par des types de demande. Désactivez-le (actif = false) plutôt que de le supprimer.',
                ], 409);
            }

            throw $e;
        }

        return response()->json(null, 204);
    }
}
