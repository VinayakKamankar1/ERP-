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
        Schema::create('admission_status_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('admission_application_id')
                ->constrained('admission_applications')
                ->cascadeOnDelete();
            $table->string('previous_status', 30)->nullable();
            $table->string('new_status', 30)->index();
            $table->text('remarks')->nullable();
            $table->foreignId('changed_by')->constrained('users')->restrictOnDelete();
            $table->timestamp('changed_at')->index();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('admission_status_histories');
    }
};
