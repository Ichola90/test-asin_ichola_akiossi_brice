<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\CommuneResource;
use App\Models\Commune;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CommuneController extends Controller
{
    /**
     * GET /api/v1/communes
     * Liste publique (nécessaire au formulaire d'inscription), triée par
     * département puis par nom.
     */
    public function index(): AnonymousResourceCollection
    {
        return CommuneResource::collection(
            Commune::query()
                ->orderBy('departement')
                ->orderBy('nom')
                ->get(['id', 'nom', 'departement'])
        );
    }
}
