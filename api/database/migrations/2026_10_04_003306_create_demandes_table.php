<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('demandes', function (Blueprint $table) {
            $table->id();
            $table->string('reference')->unique();

            $table->foreignId('usager_id')
                ->constrained('usagers')
                ->restrictOnDelete();

            $table->foreignId('type_demande_id')
                ->constrained('types_demande')
                ->restrictOnDelete();

            $table->string('statut', 50);

            $table->foreignId('agent_id')
                ->nullable()
                ->constrained('agents')
                ->nullOnDelete();

            $table->string('objet');
            $table->jsonb('donnees')->nullable();
            $table->text('motif_rejet')->nullable();

            $table->timestampTz('soumise_le')->nullable();
            $table->timestampTz('traitee_le')->nullable();

            $table->foreign('statut')
                ->references('code')
                ->on('statuts_demande')
                ->restrictOnDelete();

            $table->index(['statut', 'created_at']);
            $table->timestampsTz();
        });
        if (DB::getDriverName() === 'pgsql') {
            DB::statement("
                ALTER TABLE demandes
                ADD CONSTRAINT demandes_rejet_motif_check
                CHECK (
                    statut <> 'rejetee'
                    OR motif_rejet IS NOT NULL
                )
            ");
            DB::statement("
                ALTER TABLE demandes
                ADD CONSTRAINT demandes_soumission_check
                CHECK (
                    statut = 'brouillon'
                    OR soumise_le IS NOT NULL
                )
            ");
            DB::statement("
                CREATE UNIQUE INDEX demandes_une_seule_ouverte
                ON demandes (usager_id, type_demande_id)
                WHERE statut NOT IN ('traitee', 'rejetee', 'annulee')
            ");
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('demandes');
    }
};
