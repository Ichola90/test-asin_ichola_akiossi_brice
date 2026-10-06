<?php

namespace App\Http\Requests;

use App\Enums\TypeDActe;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DeposerDemandeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->type_compte === 'usager';
    }

    public function rules(): array
    {
        return [
            'npi' => [
                'required',
                'string',
                'regex:/^\d{10}$/',
            ],
            'type_acte' => [
                'required',
                'string',
                Rule::enum(TypeDActe::class),
            ],
            'nombre_copies' => [
                'required',
                'integer',
                'between:1,5',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'npi.required' => 'Le NPI est obligatoire.',
            'npi.regex' => 'Le NPI doit comporter exactement 10 chiffres.',
            'type_acte.required' => 'Le type d\'acte est obligatoire.',
            'type_acte.Illuminate\Validation\Rules\Enum' => 'Le type d\'acte sélectionné est invalide. Choisissez parmi : acte de naissance, casier judiciaire, certificat de résidence.',
            'type_acte.enum' => 'Le type d\'acte sélectionné est invalide. Choisissez parmi : acte de naissance, casier judiciaire, certificat de résidence.',
            'nombre_copies.required' => 'Le nombre de copies est obligatoire.',
            'nombre_copies.integer' => 'Le nombre de copies doit être un nombre entier.',
            'nombre_copies.between' => 'Le nombre de copies doit être compris entre 1 et 5.',
        ];
    }
}

