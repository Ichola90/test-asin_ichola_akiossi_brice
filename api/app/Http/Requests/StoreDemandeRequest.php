<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreDemandeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // contrôle du type de compte dans le contrôleur
    }

    public function rules(): array
    {
        return [
            'type_demande_id' => ['required', 'integer', 'exists:types_demande,id'],
            'objet' => ['nullable', 'string', 'max:255'], // défaut : libellé de la démarche
            'donnees' => ['nullable', 'array'],            // jsonb : champs propres à la démarche
        ];
    }
}
