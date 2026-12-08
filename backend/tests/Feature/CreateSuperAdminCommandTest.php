<?php

namespace Tests\Feature;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class CreateSuperAdminCommandTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    public function test_command_creates_super_admin_with_hashed_password(): void
    {
        $this->artisan('app:create-super-admin')
            ->expectsQuestion('Administrator Name', 'System Super Admin')
            ->expectsQuestion('Administrator Email', 'admin@college.edu')
            ->expectsQuestion('Password (minimum 8 characters)', 'VerySecure!2026')
            ->expectsQuestion('Confirm Password', 'VerySecure!2026')
            ->assertExitCode(0);

        $admin = User::query()->where('email', 'admin@college.edu')->first();

        $this->assertNotNull($admin);
        $this->assertSame('System Super Admin', $admin->name);
        $this->assertSame(AccountStatus::ACTIVE, $admin->status);
        $this->assertTrue($admin->hasRole(UserRole::SUPER_ADMIN->value));
        $this->assertNotSame('VerySecure!2026', $admin->password);
        $this->assertTrue(Hash::check('VerySecure!2026', $admin->password));
    }

    public function test_command_prevents_duplicate_super_admin_creation(): void
    {
        $existing = User::query()->create([
            'name' => 'Existing Admin',
            'email' => 'existing@college.edu',
            'password' => 'VerySecure!2026',
            'status' => AccountStatus::ACTIVE,
        ]);
        $existing->assignRole(UserRole::SUPER_ADMIN->value);

        $this->artisan('app:create-super-admin')
            ->expectsOutput('A Super Admin account already exists. Duplicate Super Admin creation is prevented.')
            ->assertExitCode(1);

        $this->assertSame(1, User::role(UserRole::SUPER_ADMIN->value)->count());
    }

    public function test_command_rejects_mismatched_password_confirmation(): void
    {
        $this->artisan('app:create-super-admin')
            ->expectsQuestion('Administrator Name', 'System Super Admin')
            ->expectsQuestion('Administrator Email', 'admin@college.edu')
            ->expectsQuestion('Password (minimum 8 characters)', 'VerySecure!2026')
            ->expectsQuestion('Confirm Password', 'DifferentPass!2026')
            ->expectsOutput('Password confirmation does not match.')
            ->assertExitCode(1);

        $this->assertSame(0, User::query()->count());
    }

    public function test_command_prevents_duplicate_email_account(): void
    {
        $student = User::query()->create([
            'name' => 'Existing Student',
            'email' => 'taken@college.edu',
            'password' => 'StrongPass!123',
            'status' => AccountStatus::ACTIVE,
        ]);
        $student->assignRole(UserRole::STUDENT->value);

        $this->artisan('app:create-super-admin')
            ->expectsQuestion('Administrator Name', 'System Super Admin')
            ->expectsQuestion('Administrator Email', 'taken@college.edu')
            ->expectsQuestion('Password (minimum 8 characters)', 'VerySecure!2026')
            ->expectsQuestion('Confirm Password', 'VerySecure!2026')
            ->expectsOutput('An account with this email address already exists.')
            ->assertExitCode(1);

        $this->assertSame(0, User::role(UserRole::SUPER_ADMIN->value)->count());
    }
}
