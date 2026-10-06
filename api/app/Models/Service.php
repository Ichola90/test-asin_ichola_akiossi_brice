<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Service extends Model
{
    use HasFactory;

    protected $table = 'services';

    protected $fillable = [
        'code',
        'libelle',
        'description',
        'mots_cles',
        'icone',
        'ordre',
        'actif',
    ];

    protected $casts = [
        'actif' => 'boolean',
        'ordre' => 'integer',
    ];

    public function typesDemande(): HasMany
    {
        return $this->hasMany(TypeDemande::class, 'service_id');
    }

    public function agents(): HasMany
    {
        return $this->hasMany(Agent::class, 'service_id');
    }

    public function scopeActif(Builder $query): Builder
    {
        return $query->where('actif', true);
    }

    public function scopeRecherche(Builder $query, ?string $q): Builder
    {
        if (! $q || trim($q) === '') {
            return $query;
        }

        $term = '%' . trim($q) . '%';

        return $query->where(function (Builder $sub) use ($term) {
            $sub->where('libelle', 'like', $term)
                ->orWhere('description', 'like', $term)
                ->orWhere('mots_cles', 'like', $term);
        });
    }
}

