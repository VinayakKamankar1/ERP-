<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('faculty_profiles', function (Blueprint $table) {
            $table->id();
            $table->string('faculty_code', 40)->unique();
            $table->foreignId('user_id')->unique()->constrained('users')->restrictOnDelete();
            $table->string('employee_code', 50)->unique();
            $table->date('date_of_birth');
            $table->string('gender', 20);
            $table->string('mobile_number', 20)->nullable()->index();
            $table->text('address');
            $table->string('qualification', 255);
            $table->string('specialization', 255);
            $table->decimal('experience_years', 4, 1)->default(0);
            $table->date('date_of_joining')->index();
            $table->string('employment_type', 30)->index();
            $table->string('designation', 150);
            $table->string('status', 20)->default('active')->index();
            $table->string('emergency_contact', 100);
            $table->string('profile_photo_path', 500)->nullable();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('faculty_profiles');
    }
};
