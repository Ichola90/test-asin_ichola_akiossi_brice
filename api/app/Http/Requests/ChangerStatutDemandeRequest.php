<?php

namespace App\Http\Requests;

use App\Enums\StatutDemande;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ChangerStatutDemandeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->type_compte === 'agent';
    }

    public function rules(): array
    {
        return [
            'statut' => [
                'required',
                'string',
                Rule::enum(StatutDemande::class),
            ],
            'motif' => [
                'nullable',
                'string',
                'max:1000',
                Rule::requiredIf(function () {
                    $statut = $this->input('statut');
                    $enum = StatutDemande::tryFromAny($statut);
                    return $enum === StatutDemande::REJETEE;
                }),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'statut.required' => 'Le statut cible est obligatoire.',
            'statut.enum' => 'Le statut sélectionné est invalide. Choisissez parmi : en cours de traitement, validée, rejetée.',
            'statut.Illuminate\Validation\Rules\Enum' => 'Le statut sélectionné est invalide. Choisissez parmi : en cours de traitement, validée, rejetée.',
            'motif.required' => 'Un motif de rejet doit obligatoirement être renseigné.',
            'motif.required_if' => 'Un motif de rejet doit obligatoirement être renseigné.',
            'motif.max' => 'Le motif ne doit pas dépasser 1000 caractères.',
        ];
    }
}

