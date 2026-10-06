<?php

namespace App\Enums;

enum StatutDemande: string
{
    case DEPOSEE = 'déposée';
    case EN_COURS = 'en cours de traitement';
    case VALIDEE = 'validée';
    case REJETEE = 'rejetée';

    /**
     * Code correspondant dans la table statuts_demande.
     */
    public function codeDb(): string
    {
        return match ($this) {
            self::DEPOSEE => 'deposee',
            self::EN_COURS => 'en_cours',
            self::VALIDEE => 'validee',
            self::REJETEE => 'rejetee',
        };
    }

    /**
     * Retrouver un enum depuis un code DB.
     */
    public static function fromDb(string $code): self
    {
        return match ($code) {
            'deposee' => self::DEPOSEE,
            'en_cours' => self::EN_COURS,
            'validee' => self::VALIDEE,
            'rejetee' => self::REJETEE,
            default => self::DEPOSEE,
        };
    }

    /**
     * Conversion flexible depuis une chaîne (avec ou sans accent, ou code DB).
     */
    public static function tryFromAny(?string $val): ?self
    {
        if ($val === null || trim($val) === '') {
            return null;
        }

        $clean = mb_strtolower(trim($val));

        return match ($clean) {
            'déposée', 'deposee', 'déposee' => self::DEPOSEE,
            'en cours de traitement', 'en_cours', 'en cours' => self::EN_COURS,
            'validée', 'validee' => self::VALIDEE,
            'rejetée', 'rejetee' => self::REJETEE,
            default => self::tryFrom($val),
        };
    }

    /**
     * Vérifie si la transition vers $cible est autorisée selon les règles strictes :
     * déposée → en cours de traitement → validée OU rejetée.
     * Interdire tout saut d'étape ou retour en arrière.
     */
    public function peutPasserA(StatutDemande $cible): bool
    {
        return match ($this) {
            self::DEPOSEE => $cible === self::EN_COURS,
            self::EN_COURS => in_array($cible, [self::VALIDEE, self::REJETEE], true),
            self::VALIDEE, self::REJETEE => false, // Transitions finales
        };
    }

    /**
     * Détermine si le statut est final (aucun changement possible).
     */
    public function estFinal(): bool
    {
        return in_array($this, [self::VALIDEE, self::REJETEE], true);
    }
}

