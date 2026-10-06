<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $service = $this->route('service');

        return [
            'code'        => [
                'sometimes',
                'required',
                'string',
                'max:255',
                'regex:/^[a-z0-9_-]+$/',
                Rule::unique('services', 'code')->ignore($service?->id)
            ],
            'libelle'     => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'mots_cles'   => ['sometimes', 'nullable', 'string'],
            'icone'       => ['sometimes', 'nullable', 'string', 'max:100'],
            'ordre'       => ['sometimes', 'integer', 'min:0', 'max:65535'],
            'actif'       => ['sometimes', 'boolean'],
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
