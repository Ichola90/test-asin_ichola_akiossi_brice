<?php

namespace App\Http\Requests;

class StoreThemeRequest extends BaseApiRequest
{
    public function rules(): array
    {
        return [
            'intitule' => ['required', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'intitule.required' => 'L\'intitulé du thème est obligatoire.',
        ];
    }
}

