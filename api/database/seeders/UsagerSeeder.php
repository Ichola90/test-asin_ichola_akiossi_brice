<?php

namespace Database\Seeders;

use App\Models\Commune;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

class UsagerSeeder extends Seeder
{
    private const PASSWORD = 'Usager@2026';

    private const EMAIL = 'fiacre.dossou.usager@example.com';

    private const NOM = 'DOSSOU';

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

        // Vérifier si l'usager existe déjà
        if (User::where('email', self::EMAIL)->exists()) {
            $this->command?->warn(
                'L\'usager ' . self::EMAIL . ' existe déjà. Aucun nouvel usager créé.'
            );

            return;
        }

        DB::transaction(function () use ($commune) {

            $createdAt = Carbon::now();

            /*
             * Création du compte utilisateur
             */
            $user = User::forceCreate([
                'email' => self::EMAIL,
                'password' => Hash::make(self::PASSWORD),
                'type_compte' => 'usager',
                'email_verified_at' => $createdAt,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);

            /*
             * Relation vers le profil
             */
            $relation = $user->usager();

            $columns = Schema::getColumnListing(
                $relation->getRelated()->getTable()
            );

            /*
             * Informations du profil de l'usager
             */
            $attributes = [
                'npi' => '1234567890',
                'nom' => self::NOM,
                'prenoms' => self::PRENOMS,
                'sexe' => 'M',
                'date_naissance' => '1995-08-20',
                'lieu_naissance' => $commune->nom,
                'adresse' => 'Cotonou, Fidjrossè lot 500',
                'email_contact' => null,
                'telephone' => '+2290145000000',
                'commune_id' => $commune->id,

                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ];

            /*
             * Sécurité : On conserve uniquement les colonnes
             * qui existent réellement dans la table profil.
             */
            $attributes = array_intersect_key(
                $attributes,
                array_flip($columns)
            );

            /*
             * Création du profil usager
             */
            $relation->forceCreate($attributes);

            $this->command?->info('Usager créé avec succès.');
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
