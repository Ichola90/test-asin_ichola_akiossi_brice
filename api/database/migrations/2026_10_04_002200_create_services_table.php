<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Catalogue des services (ex. "État civil", "Foncier"...) affichés sur la page "Démarches".
 *
 * Alignée sur la migration de types_demande : mots_cles pour la recherche,
 * ordre pour l'affichage, actif pour masquer un service sans le supprimer.
 */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('libelle');
            $table->text('description')->nullable();
            $table->text('mots_cles')->nullable();              // synonymes pour la recherche
            $table->string('icone', 100)->nullable();           // nom d'icône utilisé par le front
            $table->unsignedSmallInteger('ordre')->default(0);  // ordre d'affichage
            $table->boolean('actif')->default(true);            // masquer sans supprimer
            $table->timestampsTz();

            $table->index(['actif', 'ordre']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('services');
    }
};
