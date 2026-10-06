<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    protected $table = 'audit_logs';

    /** La table n'a que created_at (journal en ajout seul). */
    public const UPDATED_AT = null;

    protected $fillable = [
        'user_id',
        'action',
        'entite_type',
        'entite_id',
        'ip',
        'user_agent',
        'payload',
    ];

    protected function casts(): array
    {
        return ['payload' => 'array'];
    }
}
