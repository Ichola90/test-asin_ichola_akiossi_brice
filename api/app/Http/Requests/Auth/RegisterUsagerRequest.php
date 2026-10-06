<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class RegisterUsagerRequest extends FormRequest
{
    /** Endpoint public : n'importe quel visiteur peut s'inscrire. */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Normalisation AVANT validation : la base compare les chaînes en
     * sensible à la casse, donc « A@x.bj » et « a@x.bj » seraient deux comptes.
     * Les champs facultatifs vides deviennent NULL (jamais '' en base).
     */
    protected function prepareForValidation(): void
    {
        $texte = fn(string $cle): ?string => is_string($this->input($cle))
            ? (trim($this->input($cle)) ?: null)
            : null;

        $this->merge(array_filter([
            'email' => ($v = $texte('email')) ? Str::lower($v) : null,
            'email_contact' => ($v = $texte('email_contact')) ? Str::lower($v) : null,
            'npi' => ($v = $texte('npi')) ? preg_replace('/\s+/', '', $v) : null,
            'nom' => $texte('nom'),
            'prenoms' => $texte('prenoms'),
            'sexe' => ($v = $texte('sexe')) ? Str::upper($v) : null,
            'lieu_naissance' => $texte('lieu_naissance'),
            'adresse' => $texte('adresse'),
            // « +229 01 97 00 00 00 » -> « +2290197000000 »
            'telephone' => ($v = $texte('telephone')) ? preg_replace('/[\s.\-()]/', '', $v) : null,
        ], fn($valeur) => $valeur !== null));
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        $nomPropre = 'regex:/^[\p{L}\p{M}][\p{L}\p{M}\s\'’.\-]*$/u';

        return [
            'email' => ['required', 'string', 'email:rfc', 'max:255', Rule::unique('users', 'email')],
            'password' => ['required', 'string', 'confirmed', Password::defaults()],

            // NPI béninois : 10 chiffres (colonne varchar(10), unique).
            'npi' => ['required', 'string', 'regex:/^\d{10}$/', Rule::unique('usagers', 'npi')],

            'nom' => ['required', 'string', 'max:255', $nomPropre],
            'prenoms' => ['required', 'string', 'max:255', $nomPropre],
            'sexe' => ['required', Rule::in(['M', 'F'])], // colonne varchar(1)
            'date_naissance' => ['required', 'date_format:Y-m-d', 'before_or_equal:today', 'after:1900-01-01'],
            'lieu_naissance' => ['required', 'string', 'max:255'],
            'commune_id' => ['required', 'integer', Rule::exists('communes', 'id')],

            'adresse' => ['nullable', 'string', 'max:1000'],
            'email_contact' => ['nullable', 'string', 'email:rfc', 'max:255'],
            'telephone' => ['nullable', 'string', 'max:255', 'regex:/^\+?\d{8,15}$/'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'email' => 'adresse e-mail',
            'password' => 'mot de passe',
            'npi' => 'NPI',
            'nom' => 'nom',
            'prenoms' => 'prénoms',
            'sexe' => 'sexe',
            'date_naissance' => 'date de naissance',
            'lieu_naissance' => 'lieu de naissance',
            'commune_id' => 'commune',
            'adresse' => 'adresse',
            'email_contact' => 'e-mail de contact',
            'telephone' => 'téléphone',
        ];
    }
}
