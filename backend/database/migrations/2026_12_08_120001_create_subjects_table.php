<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('subjects')) {
            Schema::create('subjects', function (Blueprint $table) {
                $table->id();
                $table->foreignId('department_id')->constrained('departments')->restrictOnDelete();
                $table->string('code', 30)->unique();
                $table->string('name', 150);
                $table->string('status', 20)->default('active')->index();
                $table->timestamps();

                $table->index(['department_id', 'name'], 'subjects_dept_name_idx');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('subjects');
    }
};
