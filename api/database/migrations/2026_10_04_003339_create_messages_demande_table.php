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
        Schema::create('messages_demande', function (Blueprint $table) {
            $table->id();

            $table->foreignId('demande_id')
                ->constrained('demandes')
                ->restrictOnDelete();

            $table->foreignId('auteur_id')
                ->constrained('users')
                ->restrictOnDelete();

            $table->text('contenu');
            $table->boolean('interne')->default(false);

            $table->timestampTz('created_at')->useCurrent();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('messages_demande');
    }
};
