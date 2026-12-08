<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('faculty_department_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('faculty_id')->constrained('faculty_profiles')->cascadeOnDelete();
            $table->foreignId('department_id')->constrained('departments')->restrictOnDelete();
            $table->boolean('is_primary')->default(false)->index();
            $table->string('designation', 150)->nullable();
            $table->date('assigned_from');
            $table->date('assigned_to')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->foreignId('assigned_by')->constrained('users')->restrictOnDelete();
            $table->timestamps();

            $table->index(['faculty_id', 'is_active'], 'fac_dept_active_idx');
            $table->index(['department_id', 'is_active'], 'dept_fac_active_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('faculty_department_assignments');
    }
};
