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
        Schema::create('agents', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('user_type', 20)->nullable();

            $table->string('matricule')->unique();
            $table->string('nom');
            $table->string('prenoms');
            $table->string('niveau');

            $table->foreignId('service_id')
                ->constrained('services')
                ->restrictOnDelete();

            $table->string('telephone')->nullable();

            $table->unique('user_id');

            $table->foreign(['user_id', 'user_type'])
                ->references(['id', 'type_compte'])
                ->on('users');

            $table->timestampsTz();
        });
        if (DB::getDriverName() === 'pgsql') {
            DB::statement("
                ALTER TABLE agents
                ADD CONSTRAINT agents_user_type_check
                CHECK (user_type IS NULL OR user_type = 'agent')
            ");
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('agents');
    }
};
