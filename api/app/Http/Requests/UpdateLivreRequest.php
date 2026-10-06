<?php

namespace App\Http\Requests;

use App\Support\SecurityIdHelper;

class UpdateLivreRequest extends BaseApiRequest
{
    protected function prepareForValidation(): void
    {
        $merge = [];
        if ($this->has('numAuteur')) {
            $merge['numAuteur'] = SecurityIdHelper::decode($this->input('numAuteur')) ?? $this->input('numAuteur');
        }
        if ($this->has('numEditeur')) {
            $merge['numEditeur'] = SecurityIdHelper::decode($this->input('numEditeur')) ?? $this->input('numEditeur');
        }
        if ($this->has('numTheme')) {
            $merge['numTheme'] = SecurityIdHelper::decode($this->input('numTheme')) ?? $this->input('numTheme');
        }
        if (!empty($merge)) {
            $this->merge($merge);
        }
    }

    public function rules(): array
    {
        return [
            'titreLivre' => ['sometimes', 'required', 'string', 'max:255'],
            'numAuteur' => ['sometimes', 'required', 'integer', 'exists:auteur,numAuteur'],
            'numEditeur' => ['sometimes', 'required', 'integer', 'exists:editeur,numEditeur'],
            'numTheme' => ['sometimes', 'required', 'integer', 'exists:theme,numTheme'],
            'annee' => ['sometimes', 'required', 'integer', 'min:1000', 'max:2100'],
        ];
    }

    public function messages(): array
    {
        return [
            'numAuteur.exists' => 'L\'auteur spécifié n\'existe pas.',
            'numEditeur.exists' => 'L\'éditeur spécifié n\'existe pas.',
            'numTheme.exists' => 'Le thème spécifié n\'existe pas.',
        ];
    }
}

