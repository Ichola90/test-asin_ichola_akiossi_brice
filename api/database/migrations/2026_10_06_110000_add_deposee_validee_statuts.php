<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('statuts_demande')->upsert([
            ['code' => 'deposee', 'libelle' => 'Déposée', 'est_final' => false, 'created_at' => now(), 'updated_at' => now()],
            ['code' => 'en_cours', 'libelle' => 'En cours de traitement', 'est_final' => false, 'created_at' => now(), 'updated_at' => now()],
            ['code' => 'validee', 'libelle' => 'Validée', 'est_final' => true, 'created_at' => now(), 'updated_at' => now()],
            ['code' => 'rejetee', 'libelle' => 'Rejetée', 'est_final' => true, 'created_at' => now(), 'updated_at' => now()],
        ], ['code'], ['libelle', 'est_final', 'updated_at']);

        DB::table('transitions_statut')->upsert([
            ['statut_source' => 'deposee', 'statut_cible' => 'en_cours'],
            ['statut_source' => 'en_cours', 'statut_cible' => 'validee'],
            ['statut_source' => 'en_cours', 'statut_cible' => 'rejetee'],
        ], ['statut_source', 'statut_cible']);
    }

    public function down(): void
    {
        DB::table('transitions_statut')->where('statut_source', 'deposee')->orWhere('statut_cible', 'validee')->delete();
        DB::table('statuts_demande')->whereIn('code', ['deposee', 'validee'])->delete();
    }
};

