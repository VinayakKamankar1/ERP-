<?php

namespace Tests\Feature;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Models\User;
use App\Services\UserManagementService;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    private User $superAdmin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);

        $this->superAdmin = User::query()->create([
            'reference_code' => 'ADM-0001',
            'name' => 'Primary Super Admin',
            'email' => 'superadmin@college.edu',
            'mobile_number' => '+919999000001',
            'password' => 'AdminPass!2026',
            'status' => AccountStatus::ACTIVE,
            'email_verified_at' => now(),
        ]);
        $this->superAdmin->assignRole(UserRole::SUPER_ADMIN->value);
    }

    public function test_unauthenticated_and_non_super_admin_requests_are_rejected(): void
    {
        $this->getJson('/api/super-admin/users')->assertStatus(401);
        $this->postJson('/api/super-admin/users', [])->assertStatus(401);

        foreach ([UserRole::STUDENT, UserRole::TEACHER_FACULTY, UserRole::ACCOUNTANT] as $idx => $role) {
            $user = User::query()->create([
                'name' => "{$role->value} User",
                'email' => "nonadmin{$idx}@college.edu",
                'password' => 'StrongPass!2026',
                'status' => AccountStatus::ACTIVE,
            ]);
            $user->assignRole($role->value);

            Sanctum::actingAs($user);

            $this->getJson('/api/super-admin/users')->assertStatus(403);
            $this->postJson('/api/super-admin/users', [])->assertStatus(403);
            $this->getJson("/api/super-admin/users/{$this->superAdmin->id}")->assertStatus(403);
            $this->putJson("/api/super-admin/users/{$this->superAdmin->id}", [])->assertStatus(403);
            $this->patchJson("/api/super-admin/users/{$this->superAdmin->id}/status", ['status' => 'inactive'])->assertStatus(403);
            $this->patchJson("/api/super-admin/users/{$this->superAdmin->id}/password", [])->assertStatus(403);
        }
    }

    public function test_super_admin_is_excluded_from_user_management_list_and_cannot_be_created_assigned_or_targeted(): void
    {
        $collegeUser = User::query()->create([
            'reference_code' => 'FAC-001',
            'name' => 'College Faculty',
            'email' => 'faculty@college.edu',
            'password' => 'StrongPass!2026',
            'status' => AccountStatus::ACTIVE,
        ]);
        $collegeUser->assignRole(UserRole::TEACHER_FACULTY->value);

        Sanctum::actingAs($this->superAdmin);

        // User list excludes Super Admin accounts
        $listResponse = $this->getJson('/api/super-admin/users');
        $listResponse
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.users')
            ->assertJsonPath('data.meta.total', 1)
            ->assertJsonPath('data.users.0.email', 'faculty@college.edu');

        // Filtering by Super Admin role is rejected
        $this->getJson('/api/super-admin/users?role=Super+Admin')
            ->assertStatus(422)
            ->assertJsonValidationErrors(['role']);

        // Creating a user with Super Admin role is rejected
        $this->postJson('/api/super-admin/users', [
            'name' => 'Blocked Admin',
            'email' => 'blockedadmin@college.edu',
            'role' => UserRole::SUPER_ADMIN->value,
            'status' => 'active',
            'password' => 'StrongPass!2026',
            'password_confirmation' => 'StrongPass!2026',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['role']);

        // Editing a college user to assign Super Admin role is rejected
        $this->putJson("/api/super-admin/users/{$collegeUser->id}", [
            'name' => 'College Faculty',
            'email' => 'faculty@college.edu',
            'role' => UserRole::SUPER_ADMIN->value,
            'status' => 'active',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['role']);

        // Targeting a Super Admin account directly via User Management is forbidden
        $this->getJson("/api/super-admin/users/{$this->superAdmin->id}")->assertStatus(403);
        $this->putJson("/api/super-admin/users/{$this->superAdmin->id}", [
            'name' => 'Changed Admin',
            'email' => 'superadmin@college.edu',
            'role' => UserRole::HOD->value,
            'status' => 'active',
        ])->assertStatus(403);
        $this->patchJson("/api/super-admin/users/{$this->superAdmin->id}/status", [
            'status' => 'inactive',
        ])->assertStatus(403);
    }

    public function test_super_admin_can_create_users_for_each_of_the_eight_college_roles_and_reject_disallowed_roles(): void
    {
        Sanctum::actingAs($this->superAdmin);

        $collegeRoles = UserRole::manageableValues();
        $this->assertCount(8, $collegeRoles);
        $this->assertNotContains(UserRole::SUPER_ADMIN->value, $collegeRoles);

        foreach ($collegeRoles as $index => $roleName) {
            $payload = [
                'name' => "User Role {$index}",
                'email' => "roleuser{$index}@college.edu",
                'mobile_number' => '+91987654321'.$index,
                'reference_code' => "REF-10{$index}",
                'role' => $roleName,
                'status' => 'active',
                'password' => 'StrongPass!2026',
                'password_confirmation' => 'StrongPass!2026',
            ];

            $response = $this->postJson('/api/super-admin/users', $payload);

            $response
                ->assertStatus(201)
                ->assertJsonPath('success', true)
                ->assertJsonPath('data.user.email', "roleuser{$index}@college.edu")
                ->assertJsonPath('data.user.role', $roleName)
                ->assertJsonPath('data.user.status', 'active');

            $responseData = $response->json('data.user');
            $this->assertArrayNotHasKey('password', $responseData);
            $this->assertArrayNotHasKey('remember_token', $responseData);

            $created = User::query()->where('email', "roleuser{$index}@college.edu")->firstOrFail();
            $this->assertTrue(Hash::check('StrongPass!2026', $created->password));
            $this->assertTrue($created->hasRole($roleName));
        }

        // Disallowed roles must fail validation
        $badRoleResponse = $this->postJson('/api/super-admin/users', [
            'name' => 'Blocked Role User',
            'email' => 'librarian@college.edu',
            'role' => 'Librarian',
            'status' => 'active',
            'password' => 'StrongPass!2026',
            'password_confirmation' => 'StrongPass!2026',
        ]);

        $badRoleResponse
            ->assertStatus(422)
            ->assertJsonValidationErrors(['role']);
    }

    public function test_duplicate_email_and_reference_code_are_rejected_on_create_and_edit(): void
    {
        Sanctum::actingAs($this->superAdmin);

        $existing = User::query()->create([
            'reference_code' => 'EMP-500',
            'name' => 'Faculty Alpha',
            'email' => 'alpha@college.edu',
            'mobile_number' => '9876500001',
            'password' => 'StrongPass!2026',
            'status' => AccountStatus::ACTIVE,
        ]);
        $existing->assignRole(UserRole::TEACHER_FACULTY->value);

        // Case-insensitive duplicate email on create
        $this->postJson('/api/super-admin/users', [
            'name' => 'Duplicate Email',
            'email' => 'ALPHA@college.edu',
            'reference_code' => 'EMP-501',
            'role' => UserRole::STUDENT->value,
            'status' => 'active',
            'password' => 'StrongPass!2026',
            'password_confirmation' => 'StrongPass!2026',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email']);

        // Duplicate reference code on create
        $this->postJson('/api/super-admin/users', [
            'name' => 'Duplicate Ref',
            'email' => 'beta@college.edu',
            'reference_code' => 'EMP-500',
            'role' => UserRole::STUDENT->value,
            'status' => 'active',
            'password' => 'StrongPass!2026',
            'password_confirmation' => 'StrongPass!2026',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['reference_code']);

        // Duplicate email on edit against another user
        $this->putJson("/api/super-admin/users/{$existing->id}", [
            'name' => 'Faculty Alpha',
            'email' => 'superadmin@college.edu',
            'reference_code' => 'EMP-500',
            'role' => UserRole::TEACHER_FACULTY->value,
            'status' => 'active',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_super_admin_can_list_filter_and_paginate_college_users(): void
    {
        Sanctum::actingAs($this->superAdmin);

        $records = [
            ['name' => 'Ananya Verma', 'email' => 'ananya@college.edu', 'ref' => 'STU-001', 'role' => UserRole::STUDENT, 'status' => AccountStatus::ACTIVE],
            ['name' => 'Rohan Kapoor', 'email' => 'rohan@college.edu', 'ref' => 'STU-002', 'role' => UserRole::STUDENT, 'status' => AccountStatus::INACTIVE],
            ['name' => 'Dr. Meera Nair', 'email' => 'meera@college.edu', 'ref' => 'FAC-001', 'role' => UserRole::TEACHER_FACULTY, 'status' => AccountStatus::ACTIVE],
            ['name' => 'Vikram Joshi', 'email' => 'vikram@college.edu', 'ref' => 'ACC-001', 'role' => UserRole::ACCOUNTANT, 'status' => AccountStatus::ACTIVE],
            ['name' => 'Neha Kulkarni', 'email' => 'neha@college.edu', 'ref' => 'HOD-001', 'role' => UserRole::HOD, 'status' => AccountStatus::INACTIVE],
            ['name' => 'Sanjay Patel', 'email' => 'sanjay@college.edu', 'ref' => 'CSH-001', 'role' => UserRole::CASHIER, 'status' => AccountStatus::ACTIVE],
        ];

        foreach ($records as $index => $record) {
            $u = User::query()->create([
                'reference_code' => $record['ref'],
                'name' => $record['name'],
                'email' => $record['email'],
                'password' => 'StrongPass!2026',
                'status' => $record['status'],
                'created_at' => now()->addMinutes($index + 1),
            ]);
            $u->assignRole($record['role']->value);
        }

        // Pagination check (per_page = 5, total = 6 college users; Super Admin excluded)
        $page1 = $this->getJson('/api/super-admin/users?per_page=5&page=1');
        $page1
            ->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(5, 'data.users')
            ->assertJsonPath('data.meta.total', 6)
            ->assertJsonPath('data.meta.last_page', 2);

        $page2 = $this->getJson('/api/super-admin/users?per_page=5&page=2');
        $page2
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.users');

        // Search filter
        $searchRes = $this->getJson('/api/super-admin/users?search=FAC-001');
        $searchRes
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.users')
            ->assertJsonPath('data.users.0.email', 'meera@college.edu');

        // Role + status filter
        $filtered = $this->getJson('/api/super-admin/users?role=Student&status=inactive');
        $filtered
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.users')
            ->assertJsonPath('data.users.0.email', 'rohan@college.edu');
    }

    public function test_super_admin_can_view_edit_and_reset_password_without_exposing_password(): void
    {
        Sanctum::actingAs($this->superAdmin);

        $target = User::query()->create([
            'reference_code' => 'FAC-100',
            'name' => 'Dr. Suresh Rao',
            'email' => 'suresh@college.edu',
            'mobile_number' => '9876543210',
            'password' => 'InitialPass!2026',
            'status' => AccountStatus::ACTIVE,
        ]);
        $target->assignRole(UserRole::TEACHER_FACULTY->value);

        // View user details
        $showRes = $this->getJson("/api/super-admin/users/{$target->id}");
        $showRes
            ->assertStatus(200)
            ->assertJsonPath('data.user.name', 'Dr. Suresh Rao')
            ->assertJsonPath('data.user.role', UserRole::TEACHER_FACULTY->value);
        $this->assertArrayNotHasKey('password', $showRes->json('data.user'));

        // Edit user details & promote role to HOD
        $updateRes = $this->putJson("/api/super-admin/users/{$target->id}", [
            'name' => 'Dr. Suresh K. Rao',
            'email' => 'suresh.rao@college.edu',
            'mobile_number' => '9876543299',
            'reference_code' => 'HOD-100',
            'role' => UserRole::HOD->value,
            'status' => 'active',
        ]);

        $updateRes
            ->assertStatus(200)
            ->assertJsonPath('data.user.name', 'Dr. Suresh K. Rao')
            ->assertJsonPath('data.user.role', UserRole::HOD->value)
            ->assertJsonPath('data.user.reference_code', 'HOD-100');

        // Separate password reset endpoint
        $resetRes = $this->patchJson("/api/super-admin/users/{$target->id}/password", [
            'password' => 'NewResetPass!2026',
            'password_confirmation' => 'NewResetPass!2026',
        ]);
        $resetRes->assertStatus(200)->assertJsonPath('success', true);

        $this->assertTrue(Hash::check('NewResetPass!2026', $target->fresh()->password));
    }

    public function test_activate_deactivate_college_user_and_service_blocks_self_deactivation(): void
    {
        $collegeUser = User::query()->create([
            'name' => 'Principal User',
            'email' => 'principal@college.edu',
            'password' => 'PrincipalPass!2026',
            'status' => AccountStatus::ACTIVE,
        ]);
        $collegeUser->assignRole(UserRole::PRINCIPAL_DIRECTOR->value);

        Sanctum::actingAs($this->superAdmin);

        // Deactivate college user
        $this->patchJson("/api/super-admin/users/{$collegeUser->id}/status", [
            'status' => 'inactive',
        ])
            ->assertStatus(200)
            ->assertJsonPath('data.user.status', 'inactive');

        // Reactivate college user
        $this->patchJson("/api/super-admin/users/{$collegeUser->id}/status", [
            'status' => 'active',
        ])
            ->assertStatus(200)
            ->assertJsonPath('data.user.status', 'active');

        // Service-level self-deactivation safeguard remains enforced
        $this->expectException(ValidationException::class);
        app(UserManagementService::class)->updateStatus(
            $this->superAdmin,
            AccountStatus::INACTIVE->value,
            $this->superAdmin,
        );
    }

    public function test_permanent_user_deletion_endpoint_is_not_exposed_and_password_hashes_never_leak(): void
    {
        $collegeUser = User::query()->create([
            'name' => 'Exam Controller User',
            'email' => 'exam@college.edu',
            'password' => 'ExamPass!2026',
            'status' => AccountStatus::ACTIVE,
        ]);
        $collegeUser->assignRole(UserRole::EXAM_CONTROLLER->value);

        Sanctum::actingAs($this->superAdmin);

        // No DELETE route exists for permanent user deletion
        $this->deleteJson("/api/super-admin/users/{$collegeUser->id}")
            ->assertStatus(405);

        // List, show, update, and status responses never include password or remember_token
        $listUser = $this->getJson('/api/super-admin/users')->json('data.users.0');
        $this->assertArrayNotHasKey('password', $listUser);
        $this->assertArrayNotHasKey('remember_token', $listUser);

        $statusUser = $this->patchJson("/api/super-admin/users/{$collegeUser->id}/status", [
            'status' => 'inactive',
        ])->json('data.user');
        $this->assertArrayNotHasKey('password', $statusUser);
        $this->assertArrayNotHasKey('remember_token', $statusUser);
    }

    public function test_search_by_name_and_email_and_invalid_edit_data_rejected(): void
    {
        $user = User::query()->create([
            'name' => 'Kavita Deshmukh',
            'email' => 'kavita.deshmukh@college.edu',
            'password' => 'StrongPass!2026',
            'status' => AccountStatus::ACTIVE,
        ]);
        $user->assignRole(UserRole::HR_STAFF_MANAGER->value);

        Sanctum::actingAs($this->superAdmin);

        $this->getJson('/api/super-admin/users?search=Kavita')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.users')
            ->assertJsonPath('data.users.0.email', 'kavita.deshmukh@college.edu');

        $this->getJson('/api/super-admin/users?search=deshmukh@college.edu')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.users');

        // Invalid edit payload rejected
        $this->putJson("/api/super-admin/users/{$user->id}", [
            'name' => '',
            'email' => 'not-an-email',
            'role' => 'Invalid Role',
            'status' => 'unknown',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'email', 'role', 'status']);
    }
}
