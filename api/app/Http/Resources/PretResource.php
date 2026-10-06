<?php

namespace App\Http\Resources;

use App\Support\SecurityIdHelper;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PretResource extends JsonResource
{
    /**
     * Transformer la ressource prêt en tableau JSON avec identifiants sécurisés P00001.
     */
    public function toArray(Request $request): array
    {
        return [
            'numEtd' => SecurityIdHelper::encode($this->numEtd),
            'numLivre' => SecurityIdHelper::encode($this->numLivre),
            'datePret' => $this->datePret instanceof \DateTimeInterface ? $this->datePret->format('Y-m-d') : ($this->datePret ? date('Y-m-d', strtotime($this->datePret)) : null),
            'dateRetour' => $this->dateRetour instanceof \DateTimeInterface ? $this->dateRetour->format('Y-m-d') : ($this->dateRetour ? date('Y-m-d', strtotime($this->dateRetour)) : null),
            'statut' => $this->dateRetour ? 'retourne' : 'en_cours',
            'etudiant' => new EtudiantResource($this->whenLoaded('etudiant')),
            'livre' => new LivreResource($this->whenLoaded('livre')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
