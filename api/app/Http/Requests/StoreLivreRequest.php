<?php

namespace App\Http\Requests;

use App\Support\SecurityIdHelper;

class StoreLivreRequest extends BaseApiRequest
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
            'titreLivre' => ['required', 'string', 'max:255'],
            'numAuteur' => ['required', 'integer', 'exists:auteur,numAuteur'],
            'numEditeur' => ['required', 'integer', 'exists:editeur,numEditeur'],
            'numTheme' => ['required', 'integer', 'exists:theme,numTheme'],
            'annee' => ['required', 'integer', 'min:1000', 'max:2100'],
        ];
    }

    public function messages(): array
    {
        return [
            'titreLivre.required' => 'Le titre du livre est obligatoire.',
            'numAuteur.required' => 'L\'auteur est obligatoire.',
            'numAuteur.exists' => 'L\'auteur spécifié n\'existe pas.',
            'numEditeur.required' => 'L\'éditeur est obligatoire.',
            'numEditeur.exists' => 'L\'éditeur spécifié n\'existe pas.',
            'numTheme.required' => 'Le thème est obligatoire.',
            'numTheme.exists' => 'Le thème spécifié n\'existe pas.',
            'annee.required' => 'L\'année de publication est obligatoire.',
            'annee.integer' => 'L\'année doit être un entier valide.',
        ];
    }
}

