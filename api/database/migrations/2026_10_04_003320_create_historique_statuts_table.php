<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('historique_statuts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('demande_id')
                ->constrained('demandes')
                ->restrictOnDelete();

            $table->string('statut_source', 50)->nullable();
            $table->string('statut_cible', 50);

            $table->foreignId('auteur_id')
                ->constrained('users')
                ->restrictOnDelete();

            $table->text('commentaire')->nullable();

            $table->timestampTz('created_at')->useCurrent();

            $table->foreign(['statut_source', 'statut_cible'])
                ->references(['statut_source', 'statut_cible'])
                ->on('transitions_statut');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('historique_statuts');
    }
};
