<?php

namespace Tests\Feature;

use App\Enums\AccountStatus;
use App\Enums\AdmissionDocumentType;
use App\Enums\AdmissionPermission;
use App\Enums\AdmissionStatus;
use App\Enums\DocumentVerificationStatus;
use App\Enums\UserRole;
use App\Models\AdmissionApplication;
use App\Models\AdmissionDocument;
use App\Models\AdmissionStatusHistory;
use App\Models\User;
use Database\Seeders\AdmissionPermissionSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdmissionManagementTest extends TestCase
{
    use RefreshDatabase;

    private User $superAdmin;

    private User $principal;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RoleSeeder::class, AdmissionPermissionSeeder::class]);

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
    }

    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'applicant_name' => 'Aarav Kulkarni',
            'date_of_birth' => '2007-05-14',
            'gender' => 'Male',
            'email' => 'aarav.kulkarni@example.com',
            'mobile_number' => '+919876543210',
            'address' => '12 University Road',
            'state' => 'Maharashtra',
            'city' => 'Pune',
            'previous_qualification' => '12th Science',
            'previous_institution' => 'Fergusson Junior College',
            'previous_score' => 91.50,
            'applied_academic_year' => '2026-2027',
            'applied_department' => 'Computer Science',
            'applied_course' => 'B.Sc. Computer Science',
            'remarks' => 'Initial application',
        ], $overrides);
    }

    public function test_permissions_are_assigned_correctly_and_unauthorized_roles_are_rejected(): void
    {
        $this->getJson('/api/admissions')->assertStatus(401);

        $this->assertTrue($this->superAdmin->can(AdmissionPermission::CREATE->value));
        $this->assertTrue($this->superAdmin->can(AdmissionPermission::REVIEW->value));
        $this->assertTrue($this->principal->can(AdmissionPermission::VIEW->value));
        $this->assertTrue($this->principal->can(AdmissionPermission::REVIEW->value));
        $this->assertTrue($this->principal->can(AdmissionPermission::DOCUMENTS_VERIFY->value));
        $this->assertFalse($this->principal->can(AdmissionPermission::CREATE->value));

        foreach ([UserRole::STUDENT, UserRole::TEACHER_FACULTY, UserRole::ACCOUNTANT] as $idx => $role) {
            $user = User::query()->create([
                'name' => "{$role->value} User",
                'email' => "unauth{$idx}@college.edu",
                'password' => 'StrongPass!2026',
                'status' => AccountStatus::ACTIVE,
            ]);
            $user->assignRole($role->value);

            Sanctum::actingAs($user);

            $this->getJson('/api/admissions')->assertStatus(403);
            $this->postJson('/api/admissions', $this->validPayload())->assertStatus(403);
        }

        // Principal cannot create applications
        Sanctum::actingAs($this->principal);
        $this->postJson('/api/admissions', $this->validPayload())->assertStatus(403);
    }

    public function test_create_validate_and_update_admission_application_with_unique_number(): void
    {
        Sanctum::actingAs($this->superAdmin);

        // Required-field validation
        $this->postJson('/api/admissions', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'applicant_name',
                'date_of_birth',
                'gender',
                'email',
                'mobile_number',
                'address',
                'state',
                'city',
                'previous_qualification',
                'previous_institution',
                'previous_score',
                'applied_academic_year',
                'applied_department',
                'applied_course',
            ]);

        $res1 = $this->postJson('/api/admissions', $this->validPayload());
        $res1
            ->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.application.status', AdmissionStatus::DRAFT->value);

        $res2 = $this->postJson('/api/admissions', $this->validPayload([
            'applicant_name' => 'Diya Nair',
            'email' => 'diya.nair@example.com',
        ]));
        $res2->assertStatus(201);

        $num1 = $res1->json('data.application.application_number');
        $num2 = $res2->json('data.application.application_number');
        $this->assertNotSame($num1, $num2);

        // Update Draft application
        $appId = $res1->json('data.application.id');
        $updateRes = $this->putJson("/api/admissions/{$appId}", $this->validPayload([
            'applicant_name' => 'Aarav S. Kulkarni',
            'previous_score' => 93.25,
        ]));

        $updateRes
            ->assertStatus(200)
            ->assertJsonPath('data.application.applicant_name', 'Aarav S. Kulkarni');

        // Database unique constraint on application_number
        $this->expectException(QueryException::class);
        AdmissionApplication::query()->create(array_merge($this->validPayload(), [
            'application_number' => $num1,
            'application_date' => now()->toDateString(),
            'status' => AdmissionStatus::DRAFT,
            'created_by' => $this->superAdmin->id,
        ]));
    }

    public function test_status_transitions_status_history_and_no_auto_student_account_or_delete(): void
    {
        $initialUserCount = User::query()->count();
        Sanctum::actingAs($this->superAdmin);

        $createRes = $this->postJson('/api/admissions', $this->validPayload());
        $appId = $createRes->json('data.application.id');

        // Invalid transition: Draft -> Approved directly is rejected
        $this->patchJson("/api/admissions/{$appId}/status", [
            'status' => AdmissionStatus::APPROVED->value,
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['status']);

        // Submit Draft -> Submitted (does not create any Student user)
        $this->postJson("/api/admissions/{$appId}/submit", [
            'remarks' => 'Submitted by office',
        ])
            ->assertStatus(200)
            ->assertJsonPath('data.application.status', AdmissionStatus::SUBMITTED->value);

        $this->assertSame($initialUserCount, User::query()->count());

        // Submitted applications cannot be permanently deleted
        $this->deleteJson("/api/admissions/{$appId}")->assertStatus(405);

        // Submitted application cannot be edited directly
        $this->putJson("/api/admissions/{$appId}", $this->validPayload())
            ->assertStatus(422);

        // Principal reviews: Submitted -> Under Review -> Documents Pending -> Approved -> Enrolled
        Sanctum::actingAs($this->principal);

        $this->patchJson("/api/admissions/{$appId}/status", [
            'status' => AdmissionStatus::UNDER_REVIEW->value,
            'remarks' => 'Under academic review',
        ])->assertStatus(200)->assertJsonPath('data.application.status', AdmissionStatus::UNDER_REVIEW->value);

        $this->patchJson("/api/admissions/{$appId}/status", [
            'status' => AdmissionStatus::DOCUMENTS_PENDING->value,
            'remarks' => 'Need 12th marksheet',
        ])->assertStatus(200)->assertJsonPath('data.application.status', AdmissionStatus::DOCUMENTS_PENDING->value);

        $this->patchJson("/api/admissions/{$appId}/status", [
            'status' => AdmissionStatus::APPROVED->value,
            'remarks' => 'Approved by Principal',
        ])->assertStatus(200)->assertJsonPath('data.application.status', AdmissionStatus::APPROVED->value);

        $this->patchJson("/api/admissions/{$appId}/status", [
            'status' => AdmissionStatus::ENROLLED->value,
            'remarks' => 'Marked enrolled',
        ])->assertStatus(200)->assertJsonPath('data.application.status', AdmissionStatus::ENROLLED->value);

        // Verify history endpoint & entries (Draft + Submitted + Under Review + Documents Pending + Approved + Enrolled = 6)
        $historyRes = $this->getJson("/api/admissions/{$appId}/history");
        $historyRes
            ->assertStatus(200)
            ->assertJsonCount(6, 'data.history');

        $this->assertSame($initialUserCount, User::query()->count());
    }

    public function test_document_upload_verification_and_private_storage_security(): void
    {
        Storage::fake('local');
        Sanctum::actingAs($this->superAdmin);

        $createRes = $this->postJson('/api/admissions', $this->validPayload());
        $appId = $createRes->json('data.application.id');

        // Reject unsupported file type
        $badFile = UploadedFile::fake()->create('script.exe', 100, 'application/octet-stream');
        $this->postJson("/api/admissions/{$appId}/documents", [
            'document_type' => AdmissionDocumentType::MARKSHEET_12TH->value,
            'document' => $badFile,
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['document']);

        // Valid PDF upload
        $pdf = UploadedFile::fake()->create('marksheet_12th.pdf', 512, 'application/pdf');
        $uploadRes = $this->postJson("/api/admissions/{$appId}/documents", [
            'document_type' => AdmissionDocumentType::MARKSHEET_12TH->value,
            'document' => $pdf,
        ]);

        $uploadRes
            ->assertStatus(201)
            ->assertJsonPath('data.document.document_type', AdmissionDocumentType::MARKSHEET_12TH->value)
            ->assertJsonPath('data.document.verification_status', DocumentVerificationStatus::PENDING->value);

        $docPayload = $uploadRes->json('data.document');
        $this->assertArrayNotHasKey('storage_path', $docPayload);

        $docId = $docPayload['id'];
        $docModel = AdmissionDocument::query()->findOrFail($docId);
        Storage::disk('local')->assertExists($docModel->storage_path);

        // View documents list
        $listDocs = $this->getJson("/api/admissions/{$appId}/documents");
        $listDocs
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.documents');
        $this->assertArrayNotHasKey('storage_path', $listDocs->json('data.documents.0'));

        // Download private document securely
        $this->get("/api/admissions/{$appId}/documents/{$docId}/download")
            ->assertStatus(200);

        // Principal verifies document
        Sanctum::actingAs($this->principal);
        $verifyRes = $this->patchJson("/api/admissions/{$appId}/documents/{$docId}/verify", [
            'verification_status' => DocumentVerificationStatus::VERIFIED->value,
            'verification_remarks' => 'Verified against original copy',
        ]);

        $verifyRes
            ->assertStatus(200)
            ->assertJsonPath('data.document.verification_status', DocumentVerificationStatus::VERIFIED->value)
            ->assertJsonPath('data.document.verified_by', $this->principal->id);
    }

    public function test_search_filter_pagination_and_relationships(): void
    {
        Sanctum::actingAs($this->superAdmin);

        $app1 = $this->postJson('/api/admissions', $this->validPayload([
            'applicant_name' => 'Rohan Deshmukh',
            'email' => 'rohan@example.com',
            'applied_academic_year' => '2026-2027',
            'applied_department' => 'Computer Science',
            'applied_course' => 'B.Sc. Computer Science',
        ]))->json('data.application');

        $this->postJson('/api/admissions', $this->validPayload([
            'applicant_name' => 'Sneha Iyer',
            'email' => 'sneha@example.com',
            'applied_academic_year' => '2026-2027',
            'applied_department' => 'Commerce',
            'applied_course' => 'B.Com',
        ]));

        // Search by application_number
        $this->getJson("/api/admissions?search={$app1['application_number']}")
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.applications')
            ->assertJsonPath('data.applications.0.email', 'rohan@example.com');

        // Filter by department & course
        $this->getJson('/api/admissions?academic_year=2026-2027&department=Commerce&course=B.Com')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.applications')
            ->assertJsonPath('data.applications.0.applicant_name', 'Sneha Iyer');

        // Pagination check
        $this->getJson('/api/admissions?per_page=5&page=1')
            ->assertStatus(200)
            ->assertJsonPath('data.meta.total', 2);

        // Overview stats check
        $this->getJson('/api/admissions/overview')
            ->assertStatus(200)
            ->assertJsonPath('data.stats.total', 2)
            ->assertJsonPath('data.stats.draft', 2)
            ->assertJsonPath('data.stats.submitted', 0);

        // Eloquent relationships check
        $model = AdmissionApplication::query()->findOrFail($app1['id']);
        $this->assertSame($this->superAdmin->id, $model->creator->id);
        $this->assertCount(1, $model->statusHistories);
        $this->assertInstanceOf(AdmissionStatusHistory::class, $model->statusHistories->first());
    }

    public function test_terminal_status_transitions_edit_preservation_and_mass_assignment_protection(): void
    {
        Sanctum::actingAs($this->superAdmin);

        // Passing status/application_number/permissions in create payload must not bypass Draft or elevate privileges
        $createRes = $this->postJson('/api/admissions', $this->validPayload([
            'status' => AdmissionStatus::APPROVED->value,
            'application_number' => 'ADM-FORGED-999',
            'permissions' => ['admissions.review'],
        ]));

        $createRes->assertStatus(201);
        $appId = $createRes->json('data.application.id');
        $originalNumber = $createRes->json('data.application.application_number');

        $this->assertNotSame('ADM-FORGED-999', $originalNumber);
        $this->assertSame(AdmissionStatus::DRAFT->value, $createRes->json('data.application.status'));

        // Editing Draft updates specified fields without altering application_number or status
        $this->putJson("/api/admissions/{$appId}", $this->validPayload([
            'city' => 'Mumbai',
            'status' => AdmissionStatus::ENROLLED->value,
        ]))
            ->assertStatus(200)
            ->assertJsonPath('data.application.city', 'Mumbai')
            ->assertJsonPath('data.application.application_number', $originalNumber)
            ->assertJsonPath('data.application.status', AdmissionStatus::DRAFT->value);

        // Submit -> Rejected -> cannot transition further
        $this->postJson("/api/admissions/{$appId}/submit")->assertStatus(200);
        $this->patchJson("/api/admissions/{$appId}/status", [
            'status' => AdmissionStatus::REJECTED->value,
            'remarks' => 'Incomplete eligibility',
        ])->assertStatus(200);

        $this->patchJson("/api/admissions/{$appId}/status", [
            'status' => AdmissionStatus::APPROVED->value,
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['status']);

        // Overview stats reflect exact transitions (1 total, 1 rejected, 0 draft)
        $this->getJson('/api/admissions/overview')
            ->assertStatus(200)
            ->assertJsonPath('data.stats.total', 1)
            ->assertJsonPath('data.stats.draft', 0)
            ->assertJsonPath('data.stats.rejected', 1);
    }

    public function test_oversized_document_rejection_document_reject_action_and_unauthorized_download(): void
    {
        Storage::fake('local');
        Sanctum::actingAs($this->superAdmin);

        $app1Id = $this->postJson('/api/admissions', $this->validPayload())->json('data.application.id');
        $app2Id = $this->postJson('/api/admissions', $this->validPayload([
            'applicant_name' => 'Second Applicant',
            'email' => 'second@example.com',
        ]))->json('data.application.id');

        // Oversized (> 5120 KB) file rejected
        $oversizedPdf = UploadedFile::fake()->create('huge.pdf', 6000, 'application/pdf');
        $this->postJson("/api/admissions/{$app1Id}/documents", [
            'document_type' => AdmissionDocumentType::IDENTITY_PROOF->value,
            'document' => $oversizedPdf,
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['document']);

        // Upload valid PDF to app1
        $docFile = UploadedFile::fake()->create('photo.pdf', 100, 'application/pdf');
        $docId = $this->postJson("/api/admissions/{$app1Id}/documents", [
            'document_type' => AdmissionDocumentType::PHOTOGRAPH->value,
            'document' => $docFile,
        ])->json('data.document.id');

        // Cross-application download mismatch returns 404
        $this->get("/api/admissions/{$app2Id}/documents/{$docId}/download")
            ->assertStatus(404);

        // Principal rejects document with remarks
        Sanctum::actingAs($this->principal);
        $this->patchJson("/api/admissions/{$app1Id}/documents/{$docId}/verify", [
            'verification_status' => DocumentVerificationStatus::REJECTED->value,
            'verification_remarks' => 'Blurry photograph',
        ])
            ->assertStatus(200)
            ->assertJsonPath('data.document.verification_status', DocumentVerificationStatus::REJECTED->value)
            ->assertJsonPath('data.document.verification_remarks', 'Blurry photograph');

        // Unauthorized role (Student) cannot download private document
        $student = User::query()->create([
            'name' => 'Student User',
            'email' => 'student_dl@college.edu',
            'password' => 'StrongPass!2026',
            'status' => AccountStatus::ACTIVE,
        ]);
        $student->assignRole(UserRole::STUDENT->value);
        Sanctum::actingAs($student);

        $this->get("/api/admissions/{$app1Id}/documents/{$docId}/download")
            ->assertStatus(403);
    }
}
