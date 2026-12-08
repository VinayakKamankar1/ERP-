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
        Schema::table('users', function (Blueprint $table) {
            $table->string('reference_code', 50)->nullable()->unique()->after('id');
            $table->string('mobile_number', 20)->nullable()->unique()->after('email');
            $table->string('status', 20)->default('active')->index()->after('password');
            $table->timestamp('last_login_at')->nullable()->after('email_verified_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['reference_code']);
            $table->dropUnique(['mobile_number']);
            $table->dropIndex(['status']);
            $table->dropColumn([
                'reference_code',
                'mobile_number',
                'status',
                'last_login_at',
            ]);
        });
    }
};
