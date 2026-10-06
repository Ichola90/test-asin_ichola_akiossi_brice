<?php

namespace App\Http\Resources;

use App\Support\SecurityIdHelper;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LivreResource extends JsonResource
{
    /**
     * Transformer la ressource livre en tableau JSON avec identifiants sécurisés P00001.
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => SecurityIdHelper::encode($this->numLivre),
            'numLivre' => SecurityIdHelper::encode($this->numLivre),
            'titreLivre' => $this->titreLivre,
            'annee' => $this->annee,
            'numAuteur' => SecurityIdHelper::encode($this->numAuteur),
            'auteur' => new AuteurResource($this->whenLoaded('auteur')),
            'numEditeur' => SecurityIdHelper::encode($this->numEditeur),
            'editeur' => new EditeurResource($this->whenLoaded('editeur')),
            'numTheme' => SecurityIdHelper::encode($this->numTheme),
            'theme' => new ThemeResource($this->whenLoaded('theme')),
            'prets' => PretResource::collection($this->whenLoaded('prets')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
