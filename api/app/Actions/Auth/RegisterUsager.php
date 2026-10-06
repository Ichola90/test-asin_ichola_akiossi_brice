<?php

namespace App\Actions\Auth;

use App\Models\AuditLog;
use App\Models\Usager;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

/**
 * Inscription d'un usager : compte (users) + profil (usagers) + trace d'audit.
 * Tout ou rien : si une des trois écritures échoue, rien n'est enregistré.
 */
final class RegisterUsager
{
    /**
     * @param  array<string, mixed>  $data  Données DÉJÀ validées (RegisterUsagerRequest)
     */
    public function handle(array $data, ?string $ip = null, ?string $userAgent = null): Usager
    {
        $usager = DB::transaction(function () use ($data, $ip, $userAgent): Usager {
            // forceCreate : type_compte / is_active sont décidés ici, jamais par le client.
            $user = User::forceCreate([
                'email' => $data['email'],
                'password' => $data['password'], // haché par le cast `hashed`
                'type_compte' => User::TYPE_USAGER,
                'is_active' => true,
            ]);

            $usager = $user->usager()->create(Arr::only($data, [
                'npi',
                'nom',
                'prenoms',
                'sexe',
                'date_naissance',
                'lieu_naissance',
                'commune_id',
                'adresse',
                'email_contact',
                'telephone',
            ]));

            AuditLog::create([
                'user_id' => $user->id,
                'action' => 'inscription_usager',
                'entite_type' => 'usager',
                'entite_id' => $usager->id,
                'ip' => $ip,
                'user_agent' => $userAgent,
                // Pas de données personnelles dans le journal.
                'payload' => ['commune_id' => $usager->commune_id],
            ]);

            return $usager->setRelation('user', $user);
        });

        // Après la transaction : on n'envoie jamais d'e-mail pour une écriture
        // qui pourrait être annulée. Si le serveur de mail est indisponible,
        // l'erreur est journalisée mais l'inscription reste valide
        // (l'utilisateur peut redemander le lien).
        rescue(fn() => event(new Registered($usager->user)));

        return $usager;
    }
}
