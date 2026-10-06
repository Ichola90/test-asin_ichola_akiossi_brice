<?php

namespace App\Http\Resources;

use App\Support\SecurityIdHelper;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ThemeResource extends JsonResource
{
    /**
     * Transformer la ressource thème en tableau JSON avec identifiants sécurisés P00001.
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => SecurityIdHelper::encode($this->numTheme),
            'numTheme' => SecurityIdHelper::encode($this->numTheme),
            'intitule' => $this->intitule,
            'livres' => LivreResource::collection($this->whenLoaded('livres')),
            'livres_count' => $this->whenCounted('livres'),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
