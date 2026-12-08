<?php

namespace Tests\Feature;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SuperAdminDashboardOverviewTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    private function createSuperAdmin(
        string $email = 'admin@college.edu',
        AccountStatus $status = AccountStatus::ACTIVE,
    ): User {
        $admin = User::query()->create([
            'name' => 'Chief Administrator',
            'email' => $email,
            'password' => 'AdminSecret#2026',
            'status' => $status,
            'email_verified_at' => now(),
        ]);
        $admin->assignRole(UserRole::SUPER_ADMIN->value);

        return $admin;
    }

    public function test_unauthenticated_user_cannot_access_dashboard_overview(): void
    {
        $this->getJson('/api/super-admin/dashboard/overview')
            ->assertStatus(401)
            ->assertJson([
                'success' => false,
                'message' => 'Unauthenticated.',
            ]);
    }

    public function test_non_super_admin_roles_cannot_access_dashboard_overview(): void
    {
        foreach ([UserRole::STUDENT, UserRole::TEACHER_FACULTY, UserRole::ACCOUNTANT] as $index => $role) {
            $user = User::query()->create([
                'name' => "{$role->value} User",
                'email' => "user{$index}@college.edu",
                'password' => 'StrongPass!123',
                'status' => AccountStatus::ACTIVE,
            ]);
            $user->assignRole($role->value);

            Sanctum::actingAs($user);

            $this->getJson('/api/super-admin/dashboard/overview')->assertStatus(403);
        }
    }

    public function test_inactive_super_admin_cannot_access_dashboard_overview(): void
    {
        $inactiveAdmin = $this->createSuperAdmin('inactive@college.edu', AccountStatus::INACTIVE);

        Sanctum::actingAs($inactiveAdmin);

        $this->getJson('/api/super-admin/dashboard/overview')->assertStatus(403);
    }

    public function test_dashboard_excludes_super_admin_and_returns_zeros_when_only_super_admin_exists(): void
    {
        $admin = $this->createSuperAdmin();
        Sanctum::actingAs($admin);

        $response = $this->getJson('/api/super-admin/dashboard/overview');

        $response
            ->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.summary.total_users', 0)
            ->assertJsonPath('data.summary.active_users', 0)
            ->assertJsonPath('data.summary.inactive_users', 0)
            ->assertJsonCount(8, 'data.role_distribution')
            ->assertJsonCount(0, 'data.recent_users')
            ->assertJsonStructure([
                'success',
                'data' => [
                    'summary' => ['total_users', 'active_users', 'inactive_users'],
                    'role_distribution' => [
                        '*' => ['role', 'count'],
                    ],
                    'recent_users',
                    'generated_at',
                ],
            ]);

        $roles = collect($response->json('data.role_distribution'))->pluck('role')->all();
        $this->assertNotContains('Super Admin', $roles);
        $this->assertEqualsCanonicalizing(UserRole::manageableValues(), $roles);
    }

    public function test_dashboard_overview_excludes_super_admins_from_all_counts_and_recent_users(): void
    {
        $admin = $this->createSuperAdmin();

        // Additional inactive Super Admin must also be excluded
        $secondAdmin = $this->createSuperAdmin('admin2@college.edu', AccountStatus::INACTIVE);
        $secondAdmin->forceFill(['created_at' => now()->addHour()])->save();

        $createdRecords = [
            ['name' => 'Faculty Alpha', 'email' => 'faculty1@college.edu', 'role' => UserRole::TEACHER_FACULTY, 'status' => AccountStatus::ACTIVE],
            ['name' => 'Student Beta', 'email' => 'student1@college.edu', 'role' => UserRole::STUDENT, 'status' => AccountStatus::ACTIVE],
            ['name' => 'Student Gamma', 'email' => 'student2@college.edu', 'role' => UserRole::STUDENT, 'status' => AccountStatus::INACTIVE],
            ['name' => 'Accountant Delta', 'email' => 'accountant@college.edu', 'role' => UserRole::ACCOUNTANT, 'status' => AccountStatus::ACTIVE],
            ['name' => 'Cashier Epsilon', 'email' => 'cashier@college.edu', 'role' => UserRole::CASHIER, 'status' => AccountStatus::INACTIVE],
            ['name' => 'HOD Zeta', 'email' => 'hod@college.edu', 'role' => UserRole::HOD, 'status' => AccountStatus::ACTIVE],
        ];

        foreach ($createdRecords as $index => $record) {
            $user = User::query()->create([
                'name' => $record['name'],
                'email' => $record['email'],
                'password' => 'StrongPass!123',
                'status' => $record['status'],
                'created_at' => now()->addMinutes($index + 1),
            ]);
            $user->assignRole($record['role']->value);
        }

        Sanctum::actingAs($admin);

        DB::enableQueryLog();
        $response = $this->getJson('/api/super-admin/dashboard/overview');
        $queries = DB::getQueryLog();
        DB::disableQueryLog();

        // Only the 6 college users are counted (4 active, 2 inactive); both Super Admins excluded
        $response
            ->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.summary.total_users', 6)
            ->assertJsonPath('data.summary.active_users', 4)
            ->assertJsonPath('data.summary.inactive_users', 2)
            ->assertJsonCount(8, 'data.role_distribution')
            ->assertJsonCount(5, 'data.recent_users');

        $roleDistribution = collect($response->json('data.role_distribution'))
            ->pluck('count', 'role');

        $this->assertFalse($roleDistribution->has('Super Admin'));
        $this->assertSame(0, $roleDistribution['Principal / Director']);
        $this->assertSame(1, $roleDistribution['HOD']);
        $this->assertSame(1, $roleDistribution['Accountant']);
        $this->assertSame(1, $roleDistribution['Cashier']);
        $this->assertSame(1, $roleDistribution['Teacher / Faculty']);
        $this->assertSame(0, $roleDistribution['Exam Controller']);
        $this->assertSame(2, $roleDistribution['Student']);
        $this->assertSame(0, $roleDistribution['HR / Staff Manager']);

        $recentUsers = $response->json('data.recent_users');
        $this->assertSame('hod@college.edu', $recentUsers[0]['email']);
        $this->assertSame('HOD', $recentUsers[0]['role']);
        $this->assertSame('student1@college.edu', $recentUsers[4]['email']);

        foreach ($recentUsers as $recentUser) {
            $this->assertNotSame('Super Admin', $recentUser['role']);
            $this->assertArrayNotHasKey('password', $recentUser);
            $this->assertArrayNotHasKey('remember_token', $recentUser);
        }

        $this->assertLessThanOrEqual(8, count($queries));
    }
}
