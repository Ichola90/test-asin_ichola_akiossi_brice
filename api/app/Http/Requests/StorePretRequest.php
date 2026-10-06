<?php

namespace App\Http\Requests;

use App\Support\SecurityIdHelper;

class StorePretRequest extends BaseApiRequest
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
            'numEtd' => ['required', 'integer', 'exists:etudiant,numEtd'],
            'numLivre' => ['required', 'integer', 'exists:livre,numLivre'],
            'datePret' => ['required', 'date'],
            'dateRetour' => ['nullable', 'date', 'after_or_equal:datePret'],
        ];
    }

    public function messages(): array
    {
        return [
            'numEtd.required' => 'L\'étudiant est obligatoire.',
            'numEtd.exists' => 'L\'étudiant spécifié n\'existe pas.',
            'numLivre.required' => 'Le livre est obligatoire.',
            'numLivre.exists' => 'Le livre spécifié n\'existe pas.',
            'datePret.required' => 'La date de prêt est obligatoire.',
            'datePret.date' => 'La date de prêt doit être une date valide.',
            'dateRetour.date' => 'La date de retour doit être une date valide.',
            'dateRetour.after_or_equal' => 'La date de retour doit être postérieure ou égale à la date de prêt.',
        ];
    }
}

