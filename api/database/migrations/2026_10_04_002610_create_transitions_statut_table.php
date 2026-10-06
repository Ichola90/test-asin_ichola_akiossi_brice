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
        Schema::create('transitions_statut', function (Blueprint $table) {
            $table->string('statut_source', 50);
            $table->string('statut_cible', 50);

            $table->primary(['statut_source', 'statut_cible']);

            $table->foreign('statut_source')
                ->references('code')
                ->on('statuts_demande')
                ->restrictOnDelete();

            $table->foreign('statut_cible')
                ->references('code')
                ->on('statuts_demande')
                ->restrictOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('transitions_statut');
    }
};
