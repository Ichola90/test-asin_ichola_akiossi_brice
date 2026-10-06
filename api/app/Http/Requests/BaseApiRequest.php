<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

abstract class BaseApiRequest extends FormRequest
{
    /**
     * Déterminer si l'utilisateur est autorisé (pas de middleware requis).
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Réponse personnalisée en cas d'échec de validation (Code 422).
     */
    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'message' => 'Données de validation invalides.',
            'errors' => $validator->errors(),
        ], 422));
    }
}

