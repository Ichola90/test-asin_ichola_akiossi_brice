<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class TypeDemande extends Model
{
    protected $table = 'types_demande';

    protected $fillable = [
        'code',
        'libelle',
        'description',
        'service_id',
        'delai_jours',
        'frais',
        'actif',
    ];

    protected $casts = [
        'actif' => 'boolean',
        'delai_jours' => 'integer',
        'frais' => 'decimal:2', // numeric(12,2) -> string "1000.00" (le front gère string | number)
    ];

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class, 'service_id');
    }

    /** Pièces attendues, les obligatoires d'abord (la card n'en affiche que 3). */
    public function pieces(): BelongsToMany
    {
        return $this->belongsToMany(TypePiece::class, 'types_demande_pieces', 'type_demande_id', 'type_piece_id')
            ->withPivot('obligatoire')
            ->orderByPivot('obligatoire', 'desc')
            ->orderBy('types_piece.libelle');
    }
}
