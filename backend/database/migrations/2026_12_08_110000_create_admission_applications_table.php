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
        Schema::create('admission_applications', function (Blueprint $table) {
            $table->id();
            $table->string('application_number', 40)->unique();
            $table->string('applicant_name', 255);
            $table->date('date_of_birth');
            $table->string('gender', 20);
            $table->string('email', 255)->index();
            $table->string('mobile_number', 20)->index();
            $table->text('address');
            $table->string('state', 100);
            $table->string('city', 100);
            $table->string('previous_qualification', 150);
            $table->string('previous_institution', 255);
            $table->decimal('previous_score', 6, 2);
            $table->string('applied_academic_year', 20)->index();
            $table->string('applied_department', 150)->index();
            $table->string('applied_course', 150)->index();
            $table->date('application_date')->index();
            $table->string('status', 30)->default('Draft')->index();
            $table->text('remarks')->nullable();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['applied_academic_year', 'status'], 'adm_year_status_idx');
            $table->index(['applied_department', 'applied_course'], 'adm_dept_course_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('admission_applications');
    }
};
