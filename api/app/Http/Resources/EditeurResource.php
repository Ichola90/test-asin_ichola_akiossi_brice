<?php

namespace App\Http\Resources;

use App\Support\SecurityIdHelper;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EditeurResource extends JsonResource
{
    /**
     * Transformer la ressource éditeur en tableau JSON avec identifiants sécurisés P00001.
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => SecurityIdHelper::encode($this->numEditeur),
            'numEditeur' => SecurityIdHelper::encode($this->numEditeur),
            'nom' => $this->nom,
            'adresse' => $this->adresse,
            'livres' => LivreResource::collection($this->whenLoaded('livres')),
            'livres_count' => $this->whenCounted('livres'),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
