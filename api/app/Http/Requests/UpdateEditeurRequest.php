<?php

namespace App\Http\Requests;

class UpdateEditeurRequest extends BaseApiRequest
{
    public function rules(): array
    {
        return [
            'nom' => ['sometimes', 'required', 'string', 'max:255'],
            'adresse' => ['sometimes', 'required', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'nom.required' => 'Le nom ne peut pas être vide.',
            'adresse.required' => 'L\'adresse ne peut pas être vide.',
        ];
    }
}

