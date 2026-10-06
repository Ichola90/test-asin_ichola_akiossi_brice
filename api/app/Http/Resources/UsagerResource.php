<?php

namespace App\Http\Resources;

use App\Models\Usager;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Usager */
class UsagerResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'npi' => $this->npi,
            'nom' => $this->nom,
            'prenoms' => $this->prenoms,
            'sexe' => $this->sexe,
            'date_naissance' => $this->date_naissance?->format('Y-m-d'),
            'lieu_naissance' => $this->lieu_naissance,
            'adresse' => $this->adresse,
            'email_contact' => $this->email_contact,
            'telephone' => $this->telephone,
            'commune' => $this->whenLoaded('commune', fn() => [
                'id' => $this->commune->id,
                'nom' => $this->commune->nom,
                'departement' => $this->commune->departement,
            ]),
            'compte' => $this->whenLoaded('user', fn() => [
                'email' => $this->user->email,
                'type_compte' => $this->user->type_compte,
                'email_verifie' => $this->user->hasVerifiedEmail(),
            ]),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
