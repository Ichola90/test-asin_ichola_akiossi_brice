<?php

namespace App\Http\Requests;

class StoreEtudiantRequest extends BaseApiRequest
{
    public function rules(): array
    {
        return [
            'nom' => ['required', 'string', 'max:255'],
            'prenom' => ['required', 'string', 'max:255'],
            'adresse' => ['required', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'nom.required' => 'Le nom de l\'étudiant est obligatoire.',
            'prenom.required' => 'Le prénom de l\'étudiant est obligatoire.',
            'adresse.required' => 'L\'adresse de l\'étudiant est obligatoire.',
        ];
    }
}

