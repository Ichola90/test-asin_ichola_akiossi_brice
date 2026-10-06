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
        Schema::create('types_demande_pieces', function (Blueprint $table) {
            $table->foreignId('type_demande_id')
                ->constrained('types_demande')
                ->restrictOnDelete();

            $table->foreignId('type_piece_id')
                ->constrained('types_piece')
                ->restrictOnDelete();

            $table->boolean('obligatoire')->default(false);

            $table->primary([
                'type_demande_id',
                'type_piece_id'
            ]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('types_demande_pieces');
    }
};
