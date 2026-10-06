<?php

namespace App\Http\Resources;

use App\Support\SecurityIdHelper;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EtudiantResource extends JsonResource
{
    /**
     * Transformer la ressource étudiant en tableau JSON avec identifiant sécurisé P00001.
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => SecurityIdHelper::encode($this->numEtd),
            'numEtd' => SecurityIdHelper::encode($this->numEtd),
            'nom' => $this->nom,
            'prenom' => $this->prenom,
            'adresse' => $this->adresse,
            'prets' => PretResource::collection($this->whenLoaded('prets')),
            'prets_count' => $this->whenCounted('prets'),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
