<?php

namespace Database\Seeders;

use App\Models\Service;
use App\Models\TypeDemande;
use Illuminate\Database\Seeder;

class TypeDemandeSeeder extends Seeder
{
    public function run(): void
    {
        $types = [
            [
                'code' => 'ACTE_NAISSANCE',
                'service_code' => 'ACTE_NAISSANCE',
                'libelle' => 'Acte de naissance',
                'description' => 'Délivrance et copie certifiée d\'acte de naissance.',
                'delai_jours' => 3,
                'frais' => 1000.00,
                'actif' => true,
            ],
            [
                'code' => 'CASIER_JUDICIAIRE',
                'service_code' => 'CASIER_JUDICIAIRE',
                'libelle' => 'Casier judiciaire (Bulletin n°3)',
                'description' => 'Extrait de casier judiciaire délivré par le greffe du tribunal.',
                'delai_jours' => 5,
                'frais' => 2000.00,
                'actif' => true,
            ],
            [
                'code' => 'CERTIFICAT_RESIDENCE',
                'service_code' => 'CERTIFICAT_RESIDENCE',
                'libelle' => 'Certificat de résidence',
                'description' => 'Attestation de résidence délivrée par l\'autorité municipale.',
                'delai_jours' => 2,
                'frais' => 500.00,
                'actif' => true,
            ],
        ];

        foreach ($types as $item) {
            $service = Service::where('code', $item['service_code'])->first();
            if ($service) {
                TypeDemande::updateOrCreate(
                    ['code' => $item['code']],
                    [
                        'service_id' => $service->id,
                        'libelle' => $item['libelle'],
                        'description' => $item['description'],
                        'delai_jours' => $item['delai_jours'],
                        'frais' => $item['frais'],
                        'actif' => $item['actif'],
                    ]
                );
            }
        }
    }
}
