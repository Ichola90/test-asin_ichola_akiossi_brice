<?php

namespace App\Enums;

enum TypeDActe: string
{
    case ACTE_NAISSANCE = 'acte de naissance';
    case CASIER_JUDICIAIRE = 'casier judiciaire';
    case CERTIFICAT_RESIDENCE = 'certificat de résidence';

    /**
     * Retourne le code technique correspondant dans la table types_demande.
     */
    public function codeTechnique(): string
    {
        return match ($this) {
            self::ACTE_NAISSANCE => 'ACTE_NAISSANCE',
            self::CASIER_JUDICIAIRE => 'CASIER_JUDICIAIRE',
            self::CERTIFICAT_RESIDENCE => 'CERTIFICAT_RESIDENCE',
        };
    }

    /**
     * Retourne le libellé formel.
     */
    public function libelle(): string
    {
        return match ($this) {
            self::ACTE_NAISSANCE => 'Acte de naissance',
            self::CASIER_JUDICIAIRE => 'Casier judiciaire',
            self::CERTIFICAT_RESIDENCE => 'Certificat de résidence',
        };
    }
}

