<?php

namespace App\Http\Requests;

class UpdateThemeRequest extends BaseApiRequest
{
    public function rules(): array
    {
        return [
            'intitule' => ['sometimes', 'required', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'intitule.required' => 'L\'intitulé ne peut pas être vide.',
        ];
    }
}

