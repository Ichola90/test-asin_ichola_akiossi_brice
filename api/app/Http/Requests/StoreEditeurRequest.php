<?php

namespace App\Http\Requests;

class StoreEditeurRequest extends BaseApiRequest
{
    public function rules(): array
    {
        return [
            'nom' => ['required', 'string', 'max:255'],
            'adresse' => ['required', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'nom.required' => 'Le nom de l\'éditeur est obligatoire.',
            'adresse.required' => 'L\'adresse de l\'éditeur est obligatoire.',
        ];
    }
}

