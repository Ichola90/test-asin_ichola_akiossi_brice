<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Compte connecté + son profil (usager ou agent selon le type de compte).
 *
 * @mixin User
 */
class AuthUserResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'email' => $this->email,
            'type_compte' => $this->type_compte,
            'email_verifie' => $this->hasVerifiedEmail(),
            'derniere_connexion' => $this->last_login_at?->toIso8601String(),
            'profil' => match ($this->type_compte) {
                User::TYPE_USAGER => $this->usager
                    ? new UsagerResource($this->usager->loadMissing('commune'))
                    : null,
                User::TYPE_AGENT => $this->agent
                    ? new AgentResource($this->agent->loadMissing('service'))
                    : null,
                default => null,
            },
        ];
    }
}
