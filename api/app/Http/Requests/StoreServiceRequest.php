<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // l'accès est contrôlé par les middlewares de route
    }

    public function rules(): array
    {
        return [
            'code'        => ['required', 'string', 'max:255', 'regex:/^[a-z0-9_-]+$/', 'unique:services,code'],
            'libelle'     => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'mots_cles'   => ['nullable', 'string'],
            'icone'       => ['nullable', 'string', 'max:100'],
            'ordre'       => ['nullable', 'integer', 'min:0', 'max:65535'],
            'actif'       => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'code.regex'  => 'Le code ne peut contenir que des minuscules, chiffres, tirets et underscores.',
            'code.unique' => 'Ce code est déjà utilisé par un autre service.',
        ];
    }
}
