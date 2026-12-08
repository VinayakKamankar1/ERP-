<?php

namespace Tests\Feature;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SuperAdminAuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    private function createUserWithRole(
        UserRole $role,
        AccountStatus $status = AccountStatus::ACTIVE,
        string $email = 'user@college.edu',
        string $password = 'StrongPass!123',
    ): User {
        $user = User::query()->create([
            'name' => "{$role->value} User",
            'email' => $email,
            'password' => $password,
            'status' => $status,
            'email_verified_at' => now(),
        ]);

        $user->assignRole($role->value);

        return $user;
    }

    public function test_super_admin_can_login_and_fetch_current_user_and_logout(): void
    {
        $admin = $this->createUserWithRole(
            UserRole::SUPER_ADMIN,
            AccountStatus::ACTIVE,
            'superadmin@college.edu',
            'AdminSecret#2026',
        );

        $statefulHeaders = ['Referer' => 'http://localhost:5173'];

        $loginResponse = $this->withHeaders($statefulHeaders)->postJson('/api/login', [
            'email' => 'superadmin@college.edu',
            'password' => 'AdminSecret#2026',
            'remember' => true,
        ]);

        $loginResponse
            ->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.email', 'superadmin@college.edu')
            ->assertJsonPath('data.user.roles.0', UserRole::SUPER_ADMIN->value);

        $this->assertNotNull($admin->fresh()->last_login_at);

        // Simulate page refresh fetching authenticated user via session cookie
        $userResponse = $this->withHeaders($statefulHeaders)->getJson('/api/user');

        $userResponse
            ->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.id', $admin->id)
            ->assertJsonPath('data.user.roles.0', UserRole::SUPER_ADMIN->value)
            ->assertJsonStructure([
                'success',
                'data' => [
                    'user' => ['id', 'name', 'email', 'status', 'roles', 'permissions'],
                ],
            ]);

        // Logout invalidates session
        $logoutResponse = $this->withHeaders($statefulHeaders)->postJson('/api/logout');
        $logoutResponse
            ->assertStatus(200)
            ->assertJsonPath('success', true);

        // Logged-out user cannot access protected route
        $afterLogoutResponse = $this->withHeaders($statefulHeaders)->getJson('/api/user');
        $afterLogoutResponse->assertStatus(401);
    }

    public function test_login_fails_with_incorrect_password(): void
    {
        $this->createUserWithRole(
            UserRole::SUPER_ADMIN,
            AccountStatus::ACTIVE,
            'superadmin@college.edu',
            'AdminSecret#2026',
        );

        $response = $this->postJson('/api/login', [
            'email' => 'superadmin@college.edu',
            'password' => 'WrongPassword!',
        ]);

        $response
            ->assertStatus(401)
            ->assertJson([
                'success' => false,
                'message' => 'Invalid email address or password.',
            ]);
    }

    public function test_login_fails_with_unknown_email_without_revealing_account_existence(): void
    {
        $response = $this->postJson('/api/login', [
            'email' => 'nonexistent@college.edu',
            'password' => 'SomePassword!123',
        ]);

        $response
            ->assertStatus(401)
            ->assertJson([
                'success' => false,
                'message' => 'Invalid email address or password.',
            ]);
    }

    public function test_login_validation_rejects_empty_and_invalid_inputs(): void
    {
        $emptyResponse = $this->postJson('/api/login', [
            'email' => '',
            'password' => '',
        ]);

        $emptyResponse
            ->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonValidationErrors(['email', 'password']);

        $invalidEmailResponse = $this->postJson('/api/login', [
            'email' => 'not-an-email',
            'password' => 'Secret123!',
        ]);

        $invalidEmailResponse
            ->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_non_super_admin_roles_cannot_login_as_super_admin(): void
    {
        $student = $this->createUserWithRole(UserRole::STUDENT, AccountStatus::ACTIVE, 'student@college.edu');
        $faculty = $this->createUserWithRole(UserRole::TEACHER_FACULTY, AccountStatus::ACTIVE, 'faculty@college.edu');
        $accountant = $this->createUserWithRole(UserRole::ACCOUNTANT, AccountStatus::ACTIVE, 'accountant@college.edu');

        foreach ([$student, $faculty, $accountant] as $user) {
            $response = $this->postJson('/api/login', [
                'email' => $user->email,
                'password' => 'StrongPass!123',
            ]);

            $response
                ->assertStatus(403)
                ->assertJson([
                    'success' => false,
                    'message' => 'Access denied. Super Admin privileges are required.',
                ]);
        }
    }

    public function test_non_super_admin_roles_cannot_access_protected_user_route(): void
    {
        foreach ([UserRole::STUDENT, UserRole::TEACHER_FACULTY, UserRole::ACCOUNTANT] as $index => $role) {
            $user = $this->createUserWithRole(
                $role,
                AccountStatus::ACTIVE,
                "role{$index}@college.edu",
            );

            Sanctum::actingAs($user);

            $this->getJson('/api/user')->assertStatus(403);
        }
    }

    public function test_inactive_super_admin_cannot_login_or_access_protected_route(): void
    {
        $inactiveAdmin = $this->createUserWithRole(
            UserRole::SUPER_ADMIN,
            AccountStatus::INACTIVE,
            'inactive@college.edu',
            'AdminSecret#2026',
        );

        $loginResponse = $this->postJson('/api/login', [
            'email' => 'inactive@college.edu',
            'password' => 'AdminSecret#2026',
        ]);

        $loginResponse
            ->assertStatus(403)
            ->assertJson([
                'success' => false,
                'message' => 'Your account is not active. Please contact an administrator.',
            ]);

        Sanctum::actingAs($inactiveAdmin);

        $this->getJson('/api/user')->assertStatus(403);
    }

    public function test_unauthenticated_users_cannot_access_protected_routes(): void
    {
        $this->getJson('/api/user')->assertStatus(401);
        $this->postJson('/api/logout')->assertStatus(401);
    }

    public function test_login_rate_limiting_blocks_repeated_failed_attempts(): void
    {
        $this->createUserWithRole(
            UserRole::SUPER_ADMIN,
            AccountStatus::ACTIVE,
            'ratelimit@college.edu',
            'AdminSecret#2026',
        );

        for ($attempt = 1; $attempt <= 5; $attempt++) {
            $this->postJson('/api/login', [
                'email' => 'ratelimit@college.edu',
                'password' => 'WrongPassword!',
            ])->assertStatus(401);
        }

        $blockedResponse = $this->postJson('/api/login', [
            'email' => 'ratelimit@college.edu',
            'password' => 'WrongPassword!',
        ]);

        $blockedResponse
            ->assertStatus(429)
            ->assertJsonPath('success', false);
    }

    public function test_password_is_stored_as_hash_on_super_admin_account(): void
    {
        $plaintext = 'UniqueAdminPass#99';
        $admin = $this->createUserWithRole(
            UserRole::SUPER_ADMIN,
            AccountStatus::ACTIVE,
            'hashcheck@college.edu',
            $plaintext,
        );

        $this->assertNotSame($plaintext, $admin->password);
        $this->assertTrue(Hash::check($plaintext, $admin->password));
    }
}
