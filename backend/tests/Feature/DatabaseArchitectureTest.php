<?php

namespace Tests\Feature;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class DatabaseArchitectureTest extends TestCase
{
    use RefreshDatabase;

    public function test_database_connection_and_query_execution(): void
    {
        $result = DB::select('SELECT 1 AS ok');

        $this->assertNotEmpty($result);
        $this->assertSame(1, (int) $result[0]->ok);
    }

    public function test_users_table_has_expected_common_erp_columns(): void
    {
        $this->assertTrue(Schema::hasTable('users'));
        $this->assertTrue(Schema::hasColumns('users', [
            'id',
            'reference_code',
            'name',
            'email',
            'mobile_number',
            'password',
            'status',
            'email_verified_at',
            'last_login_at',
            'created_at',
            'updated_at',
        ]));
    }

    public function test_spatie_role_and_permission_tables_exist(): void
    {
        $this->assertTrue(Schema::hasTable('roles'));
        $this->assertTrue(Schema::hasTable('permissions'));
        $this->assertTrue(Schema::hasTable('model_has_roles'));
        $this->assertTrue(Schema::hasTable('model_has_permissions'));
        $this->assertTrue(Schema::hasTable('role_has_permissions'));
    }

    public function test_role_seeder_creates_exact_nine_roles_without_users(): void
    {
        $this->seed(RoleSeeder::class);

        $expectedRoles = [
            'Super Admin',
            'Principal / Director',
            'HOD',
            'Accountant',
            'Cashier',
            'Teacher / Faculty',
            'Exam Controller',
            'Student',
            'HR / Staff Manager',
        ];

        $actualRoles = Role::query()->pluck('name')->all();

        $this->assertCount(9, $actualRoles);
        $this->assertEqualsCanonicalizing($expectedRoles, $actualRoles);
        $this->assertNotContains('Parent / Guardian', $actualRoles);
        $this->assertNotContains('Librarian', $actualRoles);
        $this->assertNotContains('Hostel Warden', $actualRoles);
        $this->assertSame(0, User::query()->count());
    }

    public function test_unique_email_and_identifier_constraints_are_enforced(): void
    {
        User::query()->create([
            'reference_code' => 'EMP-0001',
            'name' => 'Faculty One',
            'email' => 'faculty1@example.edu',
            'mobile_number' => '9876543210',
            'password' => 'StrongPass!123',
            'status' => AccountStatus::ACTIVE,
        ]);

        $this->expectException(QueryException::class);

        User::query()->create([
            'reference_code' => 'EMP-0002',
            'name' => 'Duplicate Email',
            'email' => 'faculty1@example.edu',
            'mobile_number' => '9876543211',
            'password' => 'StrongPass!123',
            'status' => AccountStatus::ACTIVE,
        ]);
    }

    public function test_password_is_hashed_and_not_stored_in_plaintext(): void
    {
        $plaintext = 'CollegeErp#2026!';

        $user = User::query()->create([
            'name' => 'Security Check',
            'email' => 'security@example.edu',
            'password' => $plaintext,
            'status' => AccountStatus::ACTIVE,
        ]);

        $this->assertNotSame($plaintext, $user->password);
        $this->assertTrue(Hash::check($plaintext, $user->password));
    }

    public function test_database_read_write_and_role_assignment_in_transaction(): void
    {
        $this->seed(RoleSeeder::class);

        $createdUser = DB::transaction(function (): User {
            $user = User::query()->create([
                'reference_code' => 'STU-2026-001',
                'name' => 'Student Record',
                'email' => 'student1@example.edu',
                'mobile_number' => '9000000001',
                'password' => 'SecurePass!123',
                'status' => AccountStatus::ACTIVE,
            ]);

            $user->assignRole(UserRole::STUDENT->value);

            return $user;
        });

        $fetched = User::query()->findOrFail($createdUser->id);

        $this->assertSame('STU-2026-001', $fetched->reference_code);
        $this->assertSame(AccountStatus::ACTIVE, $fetched->status);
        $this->assertTrue($fetched->hasRole(UserRole::STUDENT->value));
    }

    public function test_foreign_key_constraints_reject_invalid_role_permission_link(): void
    {
        $permission = Permission::query()->create([
            'name' => 'view system health',
            'guard_name' => 'web',
        ]);

        $this->expectException(QueryException::class);

        DB::table('role_has_permissions')->insert([
            'permission_id' => $permission->id,
            'role_id' => 999999,
        ]);
    }
}
