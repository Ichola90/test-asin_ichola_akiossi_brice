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
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->string('action');
            $table->string('entite_type');
            $table->unsignedBigInteger('entite_id');

            $table->ipAddress('ip')->nullable();
            $table->text('user_agent')->nullable();
            $table->jsonb('payload')->nullable();

            $table->timestampTz('created_at')->useCurrent();

            $table->index([
                'entite_type',
                'entite_id'
            ]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
