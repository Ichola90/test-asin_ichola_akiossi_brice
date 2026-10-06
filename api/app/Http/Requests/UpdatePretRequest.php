<?php

namespace App\Http\Requests;

use App\Support\SecurityIdHelper;

class UpdatePretRequest extends BaseApiRequest
{
    protected function prepareForValidation(): void
    {
        $merge = [];
        if ($this->has('numEtd')) {
            $merge['numEtd'] = SecurityIdHelper::decode($this->input('numEtd')) ?? $this->input('numEtd');
        }
        if ($this->has('numLivre')) {
            $merge['numLivre'] = SecurityIdHelper::decode($this->input('numLivre')) ?? $this->input('numLivre');
        }
        if (!empty($merge)) {
            $this->merge($merge);
        }
    }

    public function rules(): array
    {
        return [
            'numEtd' => ['sometimes', 'required', 'integer', 'exists:etudiant,numEtd'],
            'numLivre' => ['sometimes', 'required', 'integer', 'exists:livre,numLivre'],
            'datePret' => ['sometimes', 'required', 'date'],
            'dateRetour' => ['nullable', 'date'],
        ];
    }

    public function messages(): array
    {
        return [
            'numEtd.exists' => 'L\'étudiant spécifié n\'existe pas.',
            'numLivre.exists' => 'Le livre spécifié n\'existe pas.',
            'datePret.date' => 'La date de prêt doit être une date valide.',
            'dateRetour.date' => 'La date de retour doit être une date valide.',
        ];
    }
}

