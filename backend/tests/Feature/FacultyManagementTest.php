<?php

namespace Tests\Feature;

use App\Enums\AccountStatus;
use App\Enums\EmploymentType;
use App\Enums\FacultyAttendanceStatus;
use App\Enums\FacultyPermission;
use App\Enums\UserRole;
use App\Models\Department;
use App\Models\FacultyProfile;
use App\Models\Subject;
use App\Models\User;
use Database\Seeders\FacultyPermissionSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class FacultyManagementTest extends TestCase
{
    use RefreshDatabase;

    private User $superAdmin;

    private User $principal;

    private User $hodCs;

    private User $teacherUser1;

    private User $teacherUser2;

    private Department $deptCs;

    private Department $deptCommerce;

    private Subject $subjectAlgorithms;

    private Subject $subjectDbms;

    private Subject $subjectAccounting;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RoleSeeder::class, FacultyPermissionSeeder::class]);

        $this->superAdmin = User::query()->create([
            'name' => 'Super Admin',
            'email' => 'superadmin@college.edu',
            'password' => 'AdminPass!2026',
            'status' => AccountStatus::ACTIVE,
        ]);
        $this->superAdmin->assignRole(UserRole::SUPER_ADMIN->value);

        $this->principal = User::query()->create([
            'name' => 'Principal Director',
            'email' => 'principal@college.edu',
            'password' => 'PrincipalPass!2026',
            'status' => AccountStatus::ACTIVE,
        ]);
        $this->principal->assignRole(UserRole::PRINCIPAL_DIRECTOR->value);

        $this->hodCs = User::query()->create([
            'name' => 'CS HOD',
            'email' => 'hod.cs@college.edu',
            'password' => 'HodPass!2026',
            'status' => AccountStatus::ACTIVE,
        ]);
        $this->hodCs->assignRole(UserRole::HOD->value);

        $this->teacherUser1 = User::query()->create([
            'name' => 'Dr. Arjun Mehta',
            'email' => 'arjun.mehta@college.edu',
            'mobile_number' => '+919876543210',
            'password' => 'FacultyPass!2026',
            'status' => AccountStatus::ACTIVE,
        ]);
        $this->teacherUser1->assignRole(UserRole::TEACHER_FACULTY->value);

        $this->teacherUser2 = User::query()->create([
            'name' => 'Prof. Meera Nair',
            'email' => 'meera.nair@college.edu',
            'mobile_number' => '+919876543211',
            'password' => 'FacultyPass!2026',
            'status' => AccountStatus::ACTIVE,
        ]);
        $this->teacherUser2->assignRole(UserRole::TEACHER_FACULTY->value);

        $this->deptCs = Department::query()->create([
            'code' => 'CS',
            'name' => 'Computer Science',
            'hod_user_id' => $this->hodCs->id,
            'status' => AccountStatus::ACTIVE,
        ]);

        $this->deptCommerce = Department::query()->create([
            'code' => 'COM',
            'name' => 'Commerce',
            'status' => AccountStatus::ACTIVE,
        ]);

        $this->subjectAlgorithms = Subject::query()->create([
            'department_id' => $this->deptCs->id,
            'code' => 'CS-301',
            'name' => 'Design & Analysis of Algorithms',
            'status' => AccountStatus::ACTIVE,
        ]);

        $this->subjectDbms = Subject::query()->create([
            'department_id' => $this->deptCs->id,
            'code' => 'CS-302',
            'name' => 'Database Management Systems',
            'status' => AccountStatus::ACTIVE,
        ]);

        $this->subjectAccounting = Subject::query()->create([
            'department_id' => $this->deptCommerce->id,
            'code' => 'COM-101',
            'name' => 'Financial Accounting',
            'status' => AccountStatus::ACTIVE,
        ]);
    }

    private function validPayload(int $userId, string $employeeCode = 'EMP-FAC-001', array $overrides = []): array
    {
        return array_merge([
            'user_id' => $userId,
            'employee_code' => $employeeCode,
            'date_of_birth' => '1986-04-12',
            'gender' => 'Male',
            'mobile_number' => '+919876543210',
            'address' => '42 Academic Quarters',
            'qualification' => 'Ph.D. Computer Science',
            'specialization' => 'Distributed Systems',
            'experience_years' => 11.5,
            'date_of_joining' => '2021-07-01',
            'employment_type' => EmploymentType::PERMANENT->value,
            'designation' => 'Associate Professor',
            'status' => 'active',
            'emergency_contact' => '+919800000001',
        ], $overrides);
    }

    public function test_faculty_profile_creation_user_role_enforcement_and_duplicate_prevention(): void
    {
        Sanctum::actingAs($this->superAdmin);

        // Non-Teacher/Faculty user cannot have a faculty profile
        $studentUser = User::query()->create([
            'name' => 'Student User',
            'email' => 'student@college.edu',
            'password' => 'StrongPass!2026',
            'status' => AccountStatus::ACTIVE,
        ]);
        $studentUser->assignRole(UserRole::STUDENT->value);

        $this->postJson('/api/faculty', $this->validPayload($studentUser->id, 'EMP-BAD-01'))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['user_id']);

        // Valid Teacher / Faculty user profile creation
        $res = $this->postJson('/api/faculty', $this->validPayload($this->teacherUser1->id, 'EMP-FAC-001'));
        $res
            ->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.faculty.full_name', 'Dr. Arjun Mehta')
            ->assertJsonPath('data.faculty.email', 'arjun.mehta@college.edu')
            ->assertJsonPath('data.faculty.employee_code', 'EMP-FAC-001');

        $payload = $res->json('data.faculty');
        $this->assertArrayNotHasKey('password', $payload);
        $this->assertArrayNotHasKey('profile_photo_path', $payload);

        // Duplicate user_id rejected
        $this->postJson('/api/faculty', $this->validPayload($this->teacherUser1->id, 'EMP-FAC-002'))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['user_id']);

        // Duplicate employee_code rejected
        $this->postJson('/api/faculty', $this->validPayload($this->teacherUser2->id, 'EMP-FAC-001'))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['employee_code']);
    }

    public function test_faculty_profile_update_and_status_toggle(): void
    {
        Sanctum::actingAs($this->principal);

        $facultyId = $this->postJson('/api/faculty', $this->validPayload($this->teacherUser1->id, 'EMP-FAC-001'))
            ->json('data.faculty.id');

        $this->putJson("/api/faculty/{$facultyId}", [
            'employee_code' => 'EMP-FAC-001',
            'date_of_birth' => '1986-04-12',
            'gender' => 'Male',
            'mobile_number' => '+919876543299',
            'address' => '45 Academic Quarters',
            'qualification' => 'Ph.D. Computer Science',
            'specialization' => 'Cloud Architecture',
            'experience_years' => 12.0,
            'date_of_joining' => '2021-07-01',
            'employment_type' => EmploymentType::PERMANENT->value,
            'designation' => 'Professor',
            'emergency_contact' => '+919800000001',
        ])
            ->assertStatus(200)
            ->assertJsonPath('data.faculty.designation', 'Professor')
            ->assertJsonPath('data.faculty.specialization', 'Cloud Architecture');

        $this->patchJson("/api/faculty/{$facultyId}/status", ['status' => 'inactive'])
            ->assertStatus(200)
            ->assertJsonPath('data.faculty.status', 'inactive');

        $this->patchJson("/api/faculty/{$facultyId}/status", ['status' => 'active'])
            ->assertStatus(200)
            ->assertJsonPath('data.faculty.status', 'active');
    }

    public function test_department_and_subject_assignments_and_duplicate_prevention(): void
    {
        Sanctum::actingAs($this->superAdmin);

        $facultyId = $this->postJson('/api/faculty', $this->validPayload($this->teacherUser1->id, 'EMP-FAC-001'))
            ->json('data.faculty.id');

        // Assign primary department CS
        $this->postJson("/api/faculty/{$facultyId}/departments", [
            'department_id' => $this->deptCs->id,
            'is_primary' => true,
            'designation' => 'Associate Professor',
        ])->assertStatus(201)->assertJsonPath('data.assignment.is_primary', true);

        // Duplicate active assignment in same department rejected
        $this->postJson("/api/faculty/{$facultyId}/departments", [
            'department_id' => $this->deptCs->id,
            'is_primary' => false,
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['department_id']);

        // Assign additional primary department Commerce -> closes previous primary while preserving history
        $this->postJson("/api/faculty/{$facultyId}/departments", [
            'department_id' => $this->deptCommerce->id,
            'is_primary' => true,
            'designation' => 'Visiting Faculty',
        ])->assertStatus(201);

        $deptHistory = $this->getJson("/api/faculty/{$facultyId}/departments");
        $deptHistory->assertStatus(200)->assertJsonCount(2, 'data.departments');

        // Subject belonging to wrong department rejected
        $this->postJson("/api/faculty/{$facultyId}/subjects", [
            'subject_id' => $this->subjectAccounting->id,
            'department_id' => $this->deptCs->id,
            'academic_year' => '2026-2027',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['subject_id']);

        // Assign multiple subjects to same faculty
        $this->postJson("/api/faculty/{$facultyId}/subjects", [
            'subject_id' => $this->subjectAlgorithms->id,
            'department_id' => $this->deptCs->id,
            'academic_year' => '2026-2027',
        ])->assertStatus(201);

        $this->postJson("/api/faculty/{$facultyId}/subjects", [
            'subject_id' => $this->subjectDbms->id,
            'department_id' => $this->deptCs->id,
            'academic_year' => '2026-2027',
        ])->assertStatus(201);

        // Duplicate active subject assignment in same academic year rejected
        $this->postJson("/api/faculty/{$facultyId}/subjects", [
            'subject_id' => $this->subjectAlgorithms->id,
            'department_id' => $this->deptCs->id,
            'academic_year' => '2026-2027',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['subject_id']);

        $this->getJson("/api/faculty/{$facultyId}/subjects")
            ->assertStatus(200)
            ->assertJsonCount(2, 'data.subjects');
    }

    public function test_faculty_attendance_recording_and_duplicate_date_prevention(): void
    {
        Sanctum::actingAs($this->superAdmin);

        $facultyId = $this->postJson('/api/faculty', $this->validPayload($this->teacherUser1->id, 'EMP-FAC-001'))
            ->json('data.faculty.id');

        $this->postJson("/api/faculty/{$facultyId}/attendance", [
            'attendance_date' => '2026-12-08',
            'status' => FacultyAttendanceStatus::PRESENT->value,
            'check_in_time' => '09:00',
            'check_out_time' => '17:00',
            'remarks' => 'Full day on campus',
        ])->assertStatus(201)->assertJsonPath('data.attendance.status', 'Present');

        // Duplicate attendance for same faculty and date rejected
        $this->postJson("/api/faculty/{$facultyId}/attendance", [
            'attendance_date' => '2026-12-08',
            'status' => FacultyAttendanceStatus::ABSENT->value,
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['attendance_date']);

        $this->getJson("/api/faculty/{$facultyId}/attendance?status=Present")
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.attendance');
    }

    public function test_search_filter_pagination_and_role_based_hod_scoping(): void
    {
        Sanctum::actingAs($this->superAdmin);

        $fac1Id = $this->postJson('/api/faculty', $this->validPayload($this->teacherUser1->id, 'EMP-CS-01'))
            ->json('data.faculty.id');
        $fac2Id = $this->postJson('/api/faculty', $this->validPayload($this->teacherUser2->id, 'EMP-COM-01', [
            'gender' => 'Female',
            'employment_type' => EmploymentType::CONTRACT->value,
        ]))->json('data.faculty.id');

        $this->postJson("/api/faculty/{$fac1Id}/departments", [
            'department_id' => $this->deptCs->id,
            'is_primary' => true,
        ])->assertStatus(201);

        $this->postJson("/api/faculty/{$fac2Id}/departments", [
            'department_id' => $this->deptCommerce->id,
            'is_primary' => true,
        ])->assertStatus(201);

        // Super Admin searches by name, employee_code, and filters by department
        $this->getJson('/api/faculty?search=Arjun')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.faculty');

        $this->getJson("/api/faculty?department_id={$this->deptCommerce->id}&employment_type=Contract")
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.faculty')
            ->assertJsonPath('data.faculty.0.employee_code', 'EMP-COM-01');

        // HOD sees ONLY faculty in CS department
        Sanctum::actingAs($this->hodCs);

        $this->assertTrue($this->hodCs->can(FacultyPermission::VIEW->value));
        $this->getJson('/api/faculty')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.faculty')
            ->assertJsonPath('data.faculty.0.id', $fac1Id);

        $this->getJson("/api/faculty/{$fac1Id}")->assertStatus(200);
        $this->getJson("/api/faculty/{$fac2Id}")->assertStatus(403);
        $this->postJson('/api/faculty', [])->assertStatus(403);

        // Unauthorized role (Accountant / Student / Teacher) gets 403
        Sanctum::actingAs($this->teacherUser1);
        $this->getJson('/api/faculty')->assertStatus(403);

        // Unauthenticated gets 401
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/faculty')->assertStatus(401);

        $this->assertSame(2, FacultyProfile::query()->count());
    }

    public function test_overview_options_designation_filter_subject_deactivation_and_global_attendance(): void
    {
        Sanctum::actingAs($this->superAdmin);

        // Before creating profiles, options show both Teacher / Faculty users as eligible
        $this->getJson('/api/faculty/options')
            ->assertStatus(200)
            ->assertJsonCount(2, 'data.eligible_users')
            ->assertJsonCount(2, 'data.departments')
            ->assertJsonCount(3, 'data.subjects');

        $fac1Id = $this->postJson('/api/faculty', $this->validPayload($this->teacherUser1->id, 'EMP-CS-01'))
            ->json('data.faculty.id');

        $this->postJson("/api/faculty/{$fac1Id}/departments", [
            'department_id' => $this->deptCs->id,
            'is_primary' => true,
        ])->assertStatus(201);

        $subjAssignId = $this->postJson("/api/faculty/{$fac1Id}/subjects", [
            'subject_id' => $this->subjectAlgorithms->id,
            'department_id' => $this->deptCs->id,
            'academic_year' => '2026-2027',
        ])->json('data.assignment.id');

        // Deactivate subject assignment preserves history
        $this->patchJson("/api/faculty/{$fac1Id}/subjects/{$subjAssignId}/deactivate")
            ->assertStatus(200)
            ->assertJsonPath('data.assignment.is_active', false);

        // Check-out before check-in rejected
        $this->postJson("/api/faculty/{$fac1Id}/attendance", [
            'attendance_date' => '2026-12-08',
            'status' => FacultyAttendanceStatus::PRESENT->value,
            'check_in_time' => '17:00',
            'check_out_time' => '09:00',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['check_out_time']);

        // Valid attendance recorded & visible in global attendance list
        $this->postJson("/api/faculty/{$fac1Id}/attendance", [
            'attendance_date' => '2026-12-08',
            'status' => FacultyAttendanceStatus::HALF_DAY->value,
            'check_in_time' => '09:00',
            'check_out_time' => '13:00',
        ])->assertStatus(201);

        $this->getJson('/api/faculty/attendance?status=Half+Day')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.attendance')
            ->assertJsonPath('data.attendance.0.faculty_name', 'Dr. Arjun Mehta');

        // Designation filter
        $this->getJson('/api/faculty?designation=Associate')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.faculty');

        // Overview stats (ordered alphabetically: Commerce [0] = 0, Computer Science [1] = 1)
        $this->getJson('/api/faculty/overview')
            ->assertStatus(200)
            ->assertJsonPath('data.stats.total', 1)
            ->assertJsonPath('data.stats.active', 1)
            ->assertJsonPath('data.stats.permanent', 1)
            ->assertJsonPath('data.stats.department_counts.0.department_code', 'COM')
            ->assertJsonPath('data.stats.department_counts.0.count', 0)
            ->assertJsonPath('data.stats.department_counts.1.department_code', 'CS')
            ->assertJsonPath('data.stats.department_counts.1.count', 1);

        // HOD overview is scoped to CS department only
        Sanctum::actingAs($this->hodCs);
        $this->getJson('/api/faculty/overview')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.stats.department_counts')
            ->assertJsonPath('data.stats.department_counts.0.department_code', 'CS');
    }
}
