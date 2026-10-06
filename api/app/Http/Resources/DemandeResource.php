<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DemandeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $donnees = is_array($this->donnees) ? $this->donnees : [];

        return [
            'id' => $this->id,
            'reference' => $this->reference,
            'npi' => $donnees['npi'] ?? $this->usager?->npi ?? '',
            'type_acte' => $donnees['type_acte'] ?? $this->objet ?? '',
            'nombre_copies' => (int) ($donnees['nombre_copies'] ?? 1),
            'statut' => $this->getStatutEnum()->value,
            'statut_code' => $this->statut,
            'motif_rejet' => $this->motif_rejet,
            'soumise_le' => $this->soumise_le?->toISOString(),
            'traitee_le' => $this->traitee_le?->toISOString(),
            'usager' => $this->whenLoaded('usager', function () {
                return [
                    'id' => $this->usager?->id,
                    'npi' => $this->usager?->npi,
                    'nom' => $this->usager?->nom,
                    'prenoms' => $this->usager?->prenoms,
                    'nom_complet' => trim(($this->usager?->prenoms ?? '') . ' ' . ($this->usager?->nom ?? '')),
                    'telephone' => $this->usager?->telephone,
                    'adresse' => $this->usager?->adresse,
                    'commune' => $this->usager?->commune?->nom,
                ];
            }),
            'agent' => $this->when($this->agent_id !== null, function () {
                return [
                    'id' => $this->agent?->id,
                    'matricule' => $this->agent?->matricule,
                    'nom' => $this->agent?->nom,
                    'prenoms' => $this->agent?->prenoms,
                ];
            }),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
