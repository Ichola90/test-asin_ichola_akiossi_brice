<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Laravel\Sanctum\NewAccessToken;

class User extends Authenticatable implements MustVerifyEmail
{
    use HasApiTokens, Notifiable;

    public const TYPE_USAGER = 'usager';
    public const TYPE_AGENT = 'agent';

    /**
     * `type_compte` et `is_active` sont volontairement ABSENTS : ils ne doivent
     * jamais venir d'une requête HTTP (anti mass-assignment / élévation de
     * privilèges). Ils sont posés côté serveur avec forceCreate().
     */
    protected $fillable = ['email', 'password'];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_login_at' => 'datetime',
            'is_active' => 'boolean',
            'password' => 'hashed', // hachage automatique à l'écriture
        ];
    }

    public function usager(): HasOne
    {
        return $this->hasOne(Usager::class);
    }

    public function agent(): HasOne
    {
        return $this->hasOne(Agent::class);
    }

    /**
     * Jeton d'API unique pour toute l'application (inscription ET connexion) :
     * mêmes droits selon le type de compte, même durée de vie.
     */
    public function issueApiToken(string $name): NewAccessToken
    {
        $minutes = config('sanctum.expiration');

        return $this->createToken(
            $name,
            [$this->type_compte === self::TYPE_AGENT ? self::TYPE_AGENT : self::TYPE_USAGER],
            $minutes ? now()->addMinutes((int) $minutes) : null,
        );
    }
}
