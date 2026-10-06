<?php

namespace App\Policies;

use App\Models\Demande;
use App\Models\User;

class DemandePolicy
{
    /**
     * Détermine si l'utilisateur peut voir la liste des demandes.
     */
    public function viewAny(User $user): bool
    {
        return $user->is_active && in_array($user->type_compte, ['usager', 'agent'], true);
    }

    /**
     * Détermine si l'utilisateur peut consulter une demande spécifique.
     * Un usager ne peut voir que SES propres demandes.
     * Un agent peut voir toutes les demandes.
     */
    public function view(User $user, Demande $demande): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->type_compte === 'agent') {
            return true;
        }

        return $user->type_compte === 'usager' && $demande->usager_id === $user->usager?->id;
    }

    /**
     * Détermine si l'utilisateur peut déposer une demande (Usager actif uniquement).
     */
    public function create(User $user): bool
    {
        return $user->is_active && $user->type_compte === 'usager';
    }

    /**
     * Détermine si l'utilisateur peut faire avancer le statut (Agent actif uniquement).
     */
    public function transition(User $user, Demande $demande): bool
    {
        return $user->is_active && $user->type_compte === 'agent';
    }
}

