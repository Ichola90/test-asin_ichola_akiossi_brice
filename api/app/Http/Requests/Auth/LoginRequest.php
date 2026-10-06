<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** Même normalisation qu'à l'inscription : l'e-mail est stocké en minuscules. */
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('email'))) {
            $this->merge(['email' => Str::lower(trim($this->input('email')))]);
        }
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email', 'max:255'],
            // Pas de règle de complexité à la connexion (seulement à l'inscription).
            // max:255 évite d'envoyer des chaînes énormes à l'algorithme de hachage.
            'password' => ['required', 'string', 'max:255'],
            // Nom de l'appareil, affiché plus tard dans « mes sessions ».
            'device_name' => ['nullable', 'string', 'max:100'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'email' => 'adresse e-mail',
            'password' => 'mot de passe',
            'device_name' => "nom de l'appareil",
        ];
    }
}
