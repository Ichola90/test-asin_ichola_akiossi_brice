<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Usager extends Model
{
    protected $table = 'usagers';

    /**
     * `user_id` est posé par la relation ($user->usager()->create()), et
     * `user_type` par $attributes : la clé étrangère composite
     * (user_id, user_type) -> users(id, type_compte) garantit en base qu'un
     * usager ne peut pointer que vers un compte de type « usager ».
     */
    protected $attributes = ['user_type' => 'usager'];

    protected $fillable = [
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
    ];

    protected function casts(): array
    {
        return ['date_naissance' => 'date:Y-m-d'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function commune(): BelongsTo
    {
        return $this->belongsTo(Commune::class);
    }
}
