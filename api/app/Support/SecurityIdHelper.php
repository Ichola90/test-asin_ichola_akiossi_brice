<?php

namespace App\Support;

class SecurityIdHelper
{
    /**
     * Formater un identifiant numérique en identifiant sécurisé P00001.
     * Exemple : 1 -> "P00001", 12 -> "P00012"
     */
    public static function encode(mixed $id): string
    {
        if (empty($id)) {
            return '';
        }

        $num = (int) preg_replace('/\D/', '', (string) $id);
        return sprintf('P%05d', $num);
    }

    /**
     * Décoder un identifiant formaté (P00001) ou numérique (1) en entier pour la base de données.
     * Retourne null si l'identifiant est invalide.
     */
    public static function decode(mixed $id): ?int
    {
        if ($id === null || $id === '') {
            return null;
        }

        if (is_numeric($id)) {
            $val = (int) $id;
            return $val > 0 ? $val : null;
        }

        if (is_string($id) && preg_match('/^P(\d+)$/i', trim($id), $matches)) {
            $val = (int) $matches[1];
            return $val > 0 ? $val : null;
        }

        return null;
    }
}

