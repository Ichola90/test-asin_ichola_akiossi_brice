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
        Schema::create('usagers', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('user_type', 20)->nullable();

            $table->string('npi', 10)->unique();
            $table->string('nom');
            $table->string('prenoms');
            $table->string('sexe', 1);
            $table->date('date_naissance');
            $table->string('lieu_naissance');
            $table->foreignId('commune_id')
                ->constrained('communes')
                ->restrictOnDelete();

            $table->text('adresse')->nullable();
            $table->string('email_contact')->nullable();
            $table->string('telephone')->nullable();

            $table->timestampsTz();

            $table->unique('user_id');

            $table->foreign(['user_id', 'user_type'])
                ->references(['id', 'type_compte'])
                ->on('users');
        });
        if (DB::getDriverName() === 'pgsql') {
            DB::statement("
                ALTER TABLE usagers
                ADD CONSTRAINT usagers_user_type_check
                CHECK (user_type IS NULL OR user_type = 'usager')
            ");
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('usagers');
    }
};
