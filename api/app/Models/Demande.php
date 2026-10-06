<?php

namespace App\Models;

use App\Enums\StatutDemande;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Demande extends Model
{
    use HasFactory;

    protected $table = 'demandes';

    protected $fillable = [
        'reference',
        'usager_id',
        'type_demande_id',
        'statut',
        'agent_id',
        'objet',
        'donnees',
        'motif_rejet',
        'soumise_le',
        'traitee_le',
    ];

    protected function casts(): array
    {
        return [
            'donnees' => 'array',
            'soumise_le' => 'datetime',
            'traitee_le' => 'datetime',
        ];
    }

    public function usager(): BelongsTo
    {
        return $this->belongsTo(Usager::class);
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    public function typeDemande(): BelongsTo
    {
        return $this->belongsTo(TypeDemande::class, 'type_demande_id');
    }

    /**
     * Obtenir l'objet Enum correspondant au statut DB.
     */
    public function getStatutEnum(): StatutDemande
    {
        return StatutDemande::fromDb($this->statut);
    }

    /**
     * Scope pour filtrer les demandes d'un usager précis.
     */
    public function scopePourUsager(Builder $query, int $usagerId): Builder
    {
        return $query->where('usager_id', $usagerId);
    }

    /**
     * Scope pour filtrer par statut (accepte "déposée", "deposee", etc.).
     */
    public function scopeFiltrerStatut(Builder $query, ?string $statut): Builder
    {
        if (! $statut) {
            return $query;
        }

        $enum = StatutDemande::tryFromAny($statut);
        if ($enum) {
            return $query->where('statut', $enum->codeDb());
        }

        return $query->where('statut', $statut);
    }
}
