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
        Schema::create('documents', function (Blueprint $table) {
            $table->id();

            $table->foreignId('demande_id')
                ->constrained('demandes')
                ->restrictOnDelete();

            $table->foreignId('type_piece_id')
                ->constrained('types_piece')
                ->restrictOnDelete();

            $table->string('nom_original');
            $table->string('chemin');
            $table->string('mime_type');
            $table->unsignedBigInteger('taille_octets');
            $table->string('sha256', 64);

            $table->foreignId('depose_par')
                ->constrained('users')
                ->restrictOnDelete();

            $table->timestampTz('created_at')->useCurrent();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};
