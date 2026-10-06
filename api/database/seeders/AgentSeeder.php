<?php

namespace Database\Seeders;

use App\Models\Commune;
use App\Models\User;
use App\Models\Service; // AJOUTÉ : Importez votre modèle Service
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

class AgentSeeder extends Seeder
{
    private const PASSWORD = 'Agent@2026';

    private const EMAIL = 'fiacre.akiossi.agent@example.com';

    private const NOM = 'AKIOSSI';

    private const PRENOMS = 'Fiacre';

    public function run(): void
    {
        // Vérifier qu'une commune existe
        $commune = Commune::query()->first();

        if (!$commune) {
            $this->command?->error(
                'Aucune commune en base : lancez d\'abord le seeder des communes.'
            );

            return;
        }

        // AJOUTÉ : Vérifier qu'un service existe
        $service = Service::query()->first();

        if (!$service) {
            $this->command?->error(
                'Aucun service en base : lancez d\'abord le seeder des services.'
            );

            return;
        }

        // Vérifier si l'agent existe déjà
        if (User::where('email', self::EMAIL)->exists()) {
            $this->command?->warn(
                'L\'agent ' . self::EMAIL . ' existe déjà. Aucun nouvel agent créé.'
            );

            return;
        }

        DB::transaction(function () use ($commune, $service) { // AJOUTÉ : Injecter $service ici

            $createdAt = Carbon::now();

            /*
             * Création du compte utilisateur
             */
            $user = User::forceCreate([
                'email' => self::EMAIL,
                'password' => Hash::make(self::PASSWORD),
                'type_compte' => 'agent',
                'email_verified_at' => $createdAt,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);

            /*
             * Relation vers le profil
             */
            $relation = $user->agent();

            $columns = Schema::getColumnListing(
                $relation->getRelated()->getTable()
            );

            /*
             * Informations du profil
             */
            $attributes = [
                'npi' => '1234567890',
                'nom' => self::NOM,
                'prenoms' => self::PRENOMS,
                'sexe' => 'M',
                'date_naissance' => '1998-05-15',
                'lieu_naissance' => $commune->nom,
                'adresse' => 'Cotonou, lot 123',
                'email_contact' => null,
                'telephone' => '+2290164000000',
                'commune_id' => $commune->id,

                // Champs spécifiques aux agents
                'matricule' => 'AGT-2026-001',
                'fonction' => 'Agent',
                'service_id' => $service->id, // MODIFIÉ : Utilise l'ID du service trouvé en base
                'niveau' => '1',

                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ];

            /*
             * On conserve uniquement les colonnes
             * qui existent réellement dans la table profil.
             */
            $attributes = array_intersect_key(
                $attributes,
                array_flip($columns)
            );

            /*
             * Création du profil
             */
            $relation->forceCreate($attributes);

            $this->command?->info('Agent créé avec succès.');
            $this->command?->info(
                'Nom : ' . self::NOM . ' ' . self::PRENOMS
            );
            $this->command?->info(
                'Email : ' . self::EMAIL
            );
            $this->command?->info(
                'Mot de passe : ' . self::PASSWORD
            );
        });
    }
}
