<?php

namespace App\Http\Resources;

use App\Models\Agent;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Agent */
class AgentResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'matricule' => $this->matricule,
            'nom' => $this->nom,
            'prenoms' => $this->prenoms,
            'niveau' => $this->niveau,
            'telephone' => $this->telephone,
            'service' => $this->whenLoaded('service', fn() => [
                'id' => $this->service->id,
                'code' => $this->service->code,
                'libelle' => $this->service->libelle,
            ]),
        ];
    }
}
