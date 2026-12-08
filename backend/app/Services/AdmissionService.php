<?php

namespace App\Services;

use App\Enums\AdmissionStatus;
use App\Enums\DocumentVerificationStatus;
use App\Models\AdmissionApplication;
use App\Models\AdmissionDocument;
use App\Models\AdmissionStatusHistory;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AdmissionService
{
    /**
     * Aggregate real-time admission application counts by status.
     *
     * @return array{
     *     total: int,
     *     draft: int,
     *     submitted: int,
     *     under_review: int,
     *     documents_pending: int,
     *     approved: int,
     *     rejected: int,
     *     enrolled: int
     * }
     */
    public function getOverviewStats(): array
    {
        $row = AdmissionApplication::query()
            ->selectRaw('COUNT(*) AS total')
            ->selectRaw('COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) AS draft', [AdmissionStatus::DRAFT->value])
            ->selectRaw('COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) AS submitted', [AdmissionStatus::SUBMITTED->value])
            ->selectRaw('COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) AS under_review', [AdmissionStatus::UNDER_REVIEW->value])
            ->selectRaw('COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) AS documents_pending', [AdmissionStatus::DOCUMENTS_PENDING->value])
            ->selectRaw('COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) AS approved', [AdmissionStatus::APPROVED->value])
            ->selectRaw('COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) AS rejected', [AdmissionStatus::REJECTED->value])
            ->selectRaw('COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) AS enrolled', [AdmissionStatus::ENROLLED->value])
            ->first();

        return [
            'total' => (int) ($row?->total ?? 0),
            'draft' => (int) ($row?->draft ?? 0),
            'submitted' => (int) ($row?->submitted ?? 0),
            'under_review' => (int) ($row?->under_review ?? 0),
            'documents_pending' => (int) ($row?->documents_pending ?? 0),
            'approved' => (int) ($row?->approved ?? 0),
            'rejected' => (int) ($row?->rejected ?? 0),
            'enrolled' => (int) ($row?->enrolled ?? 0),
        ];
    }

    /**
     * Paginate, search, and filter admission applications.
     *
     * @param  array{
     *     search?: string|null,
     *     academic_year?: string|null,
     *     department?: string|null,
     *     course?: string|null,
     *     status?: string|null,
     *     per_page?: int|null
     * }  $filters
     */
    public function listApplications(array $filters): LengthAwarePaginator
    {
        $perPage = (int) ($filters['per_page'] ?? 10);
        $search = isset($filters['search']) ? Str::lower(trim((string) $filters['search'])) : '';
        $academicYear = isset($filters['academic_year']) ? trim((string) $filters['academic_year']) : '';
        $department = isset($filters['department']) ? trim((string) $filters['department']) : '';
        $course = isset($filters['course']) ? trim((string) $filters['course']) : '';
        $status = isset($filters['status']) ? trim((string) $filters['status']) : '';

        $query = AdmissionApplication::query();

        if ($search !== '') {
            $like = '%'.$search.'%';
            $query->where(static function ($subQuery) use ($like): void {
                $subQuery
                    ->whereRaw('LOWER(applicant_name) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(email) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(application_number) LIKE ?', [$like]);
            });
        }

        if ($academicYear !== '') {
            $query->where('applied_academic_year', $academicYear);
        }

        if ($department !== '') {
            $query->where('applied_department', $department);
        }

        if ($course !== '') {
            $query->where('applied_course', $course);
        }

        if ($status !== '') {
            $query->where('status', $status);
        }

        return $query
            ->orderByDesc('application_date')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new Draft admission application with auto-generated unique application number.
     *
     * @param  array<string, mixed>  $data
     */
    public function createApplication(array $data, User $actor): AdmissionApplication
    {
        return DB::transaction(function () use ($data, $actor): AdmissionApplication {
            $applicationNumber = $this->generateUniqueApplicationNumber();

            $application = AdmissionApplication::query()->create([
                'application_number' => $applicationNumber,
                'applicant_name' => $data['applicant_name'],
                'date_of_birth' => $data['date_of_birth'],
                'gender' => $data['gender'],
                'email' => $data['email'],
                'mobile_number' => $data['mobile_number'],
                'address' => $data['address'],
                'state' => $data['state'],
                'city' => $data['city'],
                'previous_qualification' => $data['previous_qualification'],
                'previous_institution' => $data['previous_institution'],
                'previous_score' => $data['previous_score'],
                'applied_academic_year' => $data['applied_academic_year'],
                'applied_department' => $data['applied_department'],
                'applied_course' => $data['applied_course'],
                'application_date' => $data['application_date'] ?? now()->toDateString(),
                'status' => AdmissionStatus::DRAFT,
                'remarks' => $data['remarks'] ?? null,
                'created_by' => $actor->id,
                'updated_by' => $actor->id,
            ]);

            AdmissionStatusHistory::query()->create([
                'admission_application_id' => $application->id,
                'previous_status' => null,
                'new_status' => AdmissionStatus::DRAFT,
                'remarks' => $data['remarks'] ?? 'Application drafted.',
                'changed_by' => $actor->id,
                'changed_at' => now(),
            ]);

            return $application->fresh(['documents', 'statusHistories.changedByUser']);
        });
    }

    /**
     * Update an editable admission application (Draft or Documents Pending).
     *
     * @param  array<string, mixed>  $data
     *
     * @throws ValidationException
     */
    public function updateApplication(
        AdmissionApplication $application,
        array $data,
        User $actor,
    ): AdmissionApplication {
        if (! in_array($application->status, [AdmissionStatus::DRAFT, AdmissionStatus::DOCUMENTS_PENDING], true)) {
            throw ValidationException::withMessages([
                'status' => ["Applications in {$application->status->value} status cannot be edited."],
            ]);
        }

        return DB::transaction(function () use ($application, $data, $actor): AdmissionApplication {
            $application->forceFill([
                'applicant_name' => $data['applicant_name'],
                'date_of_birth' => $data['date_of_birth'],
                'gender' => $data['gender'],
                'email' => $data['email'],
                'mobile_number' => $data['mobile_number'],
                'address' => $data['address'],
                'state' => $data['state'],
                'city' => $data['city'],
                'previous_qualification' => $data['previous_qualification'],
                'previous_institution' => $data['previous_institution'],
                'previous_score' => $data['previous_score'],
                'applied_academic_year' => $data['applied_academic_year'],
                'applied_department' => $data['applied_department'],
                'applied_course' => $data['applied_course'],
                'application_date' => $data['application_date'] ?? $application->application_date,
                'remarks' => $data['remarks'] ?? $application->remarks,
                'updated_by' => $actor->id,
            ])->save();

            return $application->fresh(['documents', 'statusHistories.changedByUser']);
        });
    }

    /**
     * Submit a Draft application. Does not auto-create any student account.
     *
     * @throws ValidationException
     */
    public function submitApplication(
        AdmissionApplication $application,
        User $actor,
        ?string $remarks = null,
    ): AdmissionApplication {
        return $this->changeStatus(
            application: $application,
            nextStatus: AdmissionStatus::SUBMITTED,
            actor: $actor,
            remarks: $remarks ?? 'Application submitted for review.',
        );
    }

    /**
     * Transition an application status along permitted transitions and record status history.
     *
     * @throws ValidationException
     */
    public function changeStatus(
        AdmissionApplication $application,
        AdmissionStatus $nextStatus,
        User $actor,
        ?string $remarks = null,
    ): AdmissionApplication {
        $currentStatus = $application->status;

        if (! $currentStatus->canTransitionTo($nextStatus)) {
            throw ValidationException::withMessages([
                'status' => ["Cannot transition application from {$currentStatus->value} to {$nextStatus->value}."],
            ]);
        }

        return DB::transaction(function () use ($application, $currentStatus, $nextStatus, $actor, $remarks): AdmissionApplication {
            $application->forceFill([
                'status' => $nextStatus,
                'remarks' => $remarks ?? $application->remarks,
                'updated_by' => $actor->id,
            ])->save();

            AdmissionStatusHistory::query()->create([
                'admission_application_id' => $application->id,
                'previous_status' => $currentStatus,
                'new_status' => $nextStatus,
                'remarks' => $remarks,
                'changed_by' => $actor->id,
                'changed_at' => now(),
            ]);

            return $application->fresh(['documents', 'statusHistories.changedByUser']);
        });
    }

    /**
     * Store an uploaded admission document in private storage and record metadata.
     */
    public function uploadDocument(
        AdmissionApplication $application,
        string $documentType,
        UploadedFile $file,
        User $actor,
    ): AdmissionDocument {
        $storedPath = $file->store("admissions/{$application->id}", 'local');

        return DB::transaction(function () use ($application, $documentType, $file, $storedPath, $actor): AdmissionDocument {
            return AdmissionDocument::query()->create([
                'admission_application_id' => $application->id,
                'document_type' => $documentType,
                'original_file_name' => $file->getClientOriginalName(),
                'storage_path' => $storedPath,
                'mime_type' => $file->getClientMimeType(),
                'file_size' => $file->getSize(),
                'uploaded_at' => now(),
                'uploaded_by' => $actor->id,
                'verification_status' => DocumentVerificationStatus::PENDING,
            ]);
        });
    }

    /**
     * Verify or reject an uploaded document.
     */
    public function verifyDocument(
        AdmissionApplication $application,
        AdmissionDocument $document,
        string $verificationStatus,
        ?string $remarks,
        User $actor,
    ): AdmissionDocument {
        if ($document->admission_application_id !== $application->id) {
            abort(404, 'Document not found for this application.');
        }

        return DB::transaction(function () use ($document, $verificationStatus, $remarks, $actor): AdmissionDocument {
            $document->forceFill([
                'verification_status' => DocumentVerificationStatus::from($verificationStatus),
                'verification_remarks' => $remarks,
                'verified_by' => $actor->id,
                'verified_at' => now(),
            ])->save();

            return $document->fresh();
        });
    }

    /**
     * Resolve a private stored document path safely.
     */
    public function getDocumentFilePath(
        AdmissionApplication $application,
        AdmissionDocument $document,
    ): string {
        if ($document->admission_application_id !== $application->id) {
            abort(404, 'Document not found for this application.');
        }

        if (! Storage::disk('local')->exists($document->storage_path)) {
            abort(404, 'Stored document file not found.');
        }

        return Storage::disk('local')->path($document->storage_path);
    }

    /**
     * Generate a unique sequential application number in ADM-YYYY-NNNNN format.
     */
    private function generateUniqueApplicationNumber(): string
    {
        $year = now()->format('Y');
        $prefix = "ADM-{$year}-";

        $latestNumber = AdmissionApplication::query()
            ->where('application_number', 'like', "{$prefix}%")
            ->orderByDesc('id')
            ->value('application_number');

        $nextSequence = 1;
        if (is_string($latestNumber) && str_starts_with($latestNumber, $prefix)) {
            $suffix = (int) substr($latestNumber, strlen($prefix));
            $nextSequence = $suffix + 1;
        }

        do {
            $candidate = sprintf('%s%05d', $prefix, $nextSequence);
            $nextSequence++;
        } while (AdmissionApplication::query()->where('application_number', $candidate)->exists());

        return $candidate;
    }
}
