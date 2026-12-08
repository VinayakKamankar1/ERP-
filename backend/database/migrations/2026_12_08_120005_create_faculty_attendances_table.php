<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('faculty_attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('faculty_id')->constrained('faculty_profiles')->cascadeOnDelete();
            $table->date('attendance_date')->index();
            $table->string('status', 30)->index();
            $table->time('check_in_time')->nullable();
            $table->time('check_out_time')->nullable();
            $table->text('remarks')->nullable();
            $table->foreignId('recorded_by')->constrained('users')->restrictOnDelete();
            $table->timestamps();

            $table->unique(['faculty_id', 'attendance_date'], 'faculty_attendance_unique_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('faculty_attendances');
    }
};
