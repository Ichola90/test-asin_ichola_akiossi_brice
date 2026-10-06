<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Forme identique à l'interface `TypeDemande` de OffresCards.tsx. */
class TypeDemandeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'libelle' => $this->libelle,
            'description' => $this->description ?? '',
            'service' => [
                'code' => $this->service->code,
                'libelle' => $this->service->libelle,
            ],
            'delai_jours' => $this->delai_jours,
            'frais' => $this->frais,
            'actif' => $this->actif,
            'pieces' => $this->pieces->map(fn($p) => [
                'code' => $p->code,
                'libelle' => $p->libelle,
                'obligatoire' => (bool) $p->pivot->obligatoire,
            ])->values(),
        ];
    }
}
