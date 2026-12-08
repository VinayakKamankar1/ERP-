<?php

namespace App\Services;

use App\Enums\AccountStatus;
use App\Enums\EmploymentType;
use App\Enums\UserRole;
use App\Models\Department;
use App\Models\FacultyAttendance;
use App\Models\FacultyDepartmentAssignment;
use App\Models\FacultyProfile;
use App\Models\FacultySubjectAssignment;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class FacultyService
{
    /**
     * Aggregate real-time faculty statistics and department-wise counts.
     *
     * @return array{
     *     total: int,
     *     active: int,
     *     inactive: int,
     *     permanent: int,
     *     contract: int,
     *     visiting: int,
     *     department_counts: list<array{department_id: int, department_code: string, department_name: string, count: int}>
     * }
     */
    public function getOverviewStats(User $actor): array
    {
        $baseQuery = FacultyProfile::query();
        $this->applyHodScope($baseQuery, $actor);

        $row = (clone $baseQuery)
            ->selectRaw('COUNT(*) AS total')
            ->selectRaw('COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) AS active', [AccountStatus::ACTIVE->value])
            ->selectRaw('COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) AS inactive', [AccountStatus::INACTIVE->value])
            ->selectRaw('COALESCE(SUM(CASE WHEN employment_type = ? THEN 1 ELSE 0 END), 0) AS permanent', [EmploymentType::PERMANENT->value])
            ->selectRaw('COALESCE(SUM(CASE WHEN employment_type = ? THEN 1 ELSE 0 END), 0) AS contract', [EmploymentType::CONTRACT->value])
            ->selectRaw('COALESCE(SUM(CASE WHEN employment_type = ? THEN 1 ELSE 0 END), 0) AS visiting', [EmploymentType::VISITING->value])
            ->first();

        $deptQuery = Department::query()
            ->leftJoin('faculty_department_assignments', static function ($join): void {
                $join->on('departments.id', '=', 'faculty_department_assignments.department_id')
                    ->where('faculty_department_assignments.is_active', '=', true);
            })
            ->where('departments.status', AccountStatus::ACTIVE->value);

        if ($this->isScopedHod($actor)) {
            $deptQuery->where('departments.hod_user_id', $actor->id);
        }

        $departmentCounts = $deptQuery
            ->groupBy('departments.id', 'departments.code', 'departments.name')
            ->orderBy('departments.name')
            ->select(
                'departments.id AS department_id',
                'departments.code AS department_code',
                'departments.name AS department_name',
                DB::raw('COUNT(DISTINCT faculty_department_assignments.faculty_id) AS faculty_count'),
            )
            ->get()
            ->map(static fn ($dept): array => [
                'department_id' => (int) $dept->department_id,
                'department_code' => (string) $dept->department_code,
                'department_name' => (string) $dept->department_name,
                'count' => (int) $dept->faculty_count,
            ])
            ->all();

        return [
            'total' => (int) ($row?->total ?? 0),
            'active' => (int) ($row?->active ?? 0),
            'inactive' => (int) ($row?->inactive ?? 0),
            'permanent' => (int) ($row?->permanent ?? 0),
            'contract' => (int) ($row?->contract ?? 0),
            'visiting' => (int) ($row?->visiting ?? 0),
            'department_counts' => $departmentCounts,
        ];
    }

    /**
     * Return database-backed options for faculty creation, assignments, and filters.
     *
     * @return array{
     *     eligible_users: list<array{id: int, name: string, email: string, reference_code: string|null}>,
     *     departments: list<array{id: int, code: string, name: string}>,
     *     subjects: list<array{id: int, department_id: int, code: string, name: string}>,
     *     faculty_list: list<array{id: int, faculty_code: string, full_name: string}>
     * }
     */
    public function getFormOptions(User $actor): array
    {
        $eligibleUsers = User::query()
            ->select(['id', 'name', 'email', 'reference_code'])
            ->where('status', AccountStatus::ACTIVE->value)
            ->whereHas('roles', static function ($q): void {
                $q->where('name', UserRole::TEACHER_FACULTY->value);
            })
            ->whereDoesntHave('facultyProfile')
            ->orderBy('name')
            ->get()
            ->map(static fn (User $u): array => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'reference_code' => $u->reference_code,
            ])
            ->all();

        $departmentsQuery = Department::query()
            ->select(['id', 'code', 'name'])
            ->where('status', AccountStatus::ACTIVE->value)
            ->orderBy('name');

        if ($this->isScopedHod($actor)) {
            $departmentsQuery->where('hod_user_id', $actor->id);
        }

        $departments = $departmentsQuery->get()->map(static fn (Department $d): array => [
            'id' => $d->id,
            'code' => $d->code,
            'name' => $d->name,
        ])->all();

        $subjects = Subject::query()
            ->select(['id', 'department_id', 'code', 'name'])
            ->where('status', AccountStatus::ACTIVE->value)
            ->orderBy('name')
            ->get()
            ->map(static fn (Subject $s): array => [
                'id' => $s->id,
                'department_id' => $s->department_id,
                'code' => $s->code,
                'name' => $s->name,
            ])
            ->all();

        $facultyQuery = FacultyProfile::query()
            ->with('user:id,name')
            ->orderBy('faculty_code');
        $this->applyHodScope($facultyQuery, $actor);

        $facultyList = $facultyQuery->get()->map(static fn (FacultyProfile $f): array => [
            'id' => $f->id,
            'faculty_code' => $f->faculty_code,
            'full_name' => $f->user?->name ?? $f->faculty_code,
        ])->all();

        return [
            'eligible_users' => $eligibleUsers,
            'departments' => $departments,
            'subjects' => $subjects,
            'faculty_list' => $facultyList,
        ];
    }
    /**
     * Paginate, search, and filter faculty profiles with HOD department scoping.
     *
     * @param  array{
     *     search?: string|null,
     *     department_id?: int|null,
     *     employment_type?: string|null,
     *     status?: string|null,
     *     per_page?: int|null
     * }  $filters
     */
    public function listFaculty(array $filters, User $actor): LengthAwarePaginator
    {
        $perPage = (int) ($filters['per_page'] ?? 10);
        $search = isset($filters['search']) ? Str::lower(trim((string) $filters['search'])) : '';
        $departmentId = isset($filters['department_id']) ? (int) $filters['department_id'] : null;
        $designation = isset($filters['designation']) ? Str::lower(trim((string) $filters['designation'])) : '';
        $employmentType = isset($filters['employment_type']) ? trim((string) $filters['employment_type']) : '';
        $status = isset($filters['status']) ? trim((string) $filters['status']) : '';

        $query = FacultyProfile::query()
            ->with([
                'user:id,name,email,mobile_number,status',
                'departmentAssignments' => static function ($q): void {
                    $q->where('is_active', true)->with('department:id,code,name');
                },
            ]);

        $this->applyHodScope($query, $actor);

        if ($search !== '') {
            $like = '%'.$search.'%';
            $query->where(static function ($subQuery) use ($like): void {
                $subQuery
                    ->whereRaw('LOWER(faculty_code) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(employee_code) LIKE ?', [$like])
                    ->orWhereHas('user', static function ($userQuery) use ($like): void {
                        $userQuery
                            ->whereRaw('LOWER(name) LIKE ?', [$like])
                            ->orWhereRaw('LOWER(email) LIKE ?', [$like]);
                    });
            });
        }

        if ($departmentId !== null && $departmentId > 0) {
            $query->whereHas('departmentAssignments', static function ($assignQuery) use ($departmentId): void {
                $assignQuery
                    ->where('is_active', true)
                    ->where('department_id', $departmentId);
            });
        }

        if ($designation !== '') {
            $query->whereRaw('LOWER(designation) LIKE ?', ['%'.$designation.'%']);
        }

        if ($employmentType !== '') {
            $query->where('employment_type', $employmentType);
        }

        if ($status !== '') {
            $query->where('status', $status);
        }

        return $query
            ->orderByDesc('date_of_joining')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a faculty profile linked to an existing Teacher / Faculty user account.
     *
     * @param  array<string, mixed>  $data
     *
     * @throws ValidationException
     */
    public function createFacultyProfile(
        array $data,
        ?UploadedFile $photo,
        User $actor,
    ): FacultyProfile {
        $linkedUser = User::query()->findOrFail($data['user_id']);

        if (! $linkedUser->hasRole(UserRole::TEACHER_FACULTY->value)) {
            throw ValidationException::withMessages([
                'user_id' => ['Only users with the Teacher / Faculty role can be linked to a faculty profile.'],
            ]);
        }

        $photoPath = $photo !== null ? $photo->store('faculty-photos', 'local') : null;

        return DB::transaction(function () use ($data, $photoPath, $actor): FacultyProfile {
            $facultyCode = $this->generateUniqueFacultyCode();

            $profile = FacultyProfile::query()->create([
                'faculty_code' => $facultyCode,
                'user_id' => $data['user_id'],
                'employee_code' => $data['employee_code'],
                'date_of_birth' => $data['date_of_birth'],
                'gender' => $data['gender'],
                'mobile_number' => $data['mobile_number'] ?? null,
                'address' => $data['address'],
                'qualification' => $data['qualification'],
                'specialization' => $data['specialization'],
                'experience_years' => $data['experience_years'],
                'date_of_joining' => $data['date_of_joining'],
                'employment_type' => $data['employment_type'],
                'designation' => $data['designation'],
                'status' => AccountStatus::from($data['status'] ?? AccountStatus::ACTIVE->value),
                'emergency_contact' => $data['emergency_contact'],
                'profile_photo_path' => $photoPath,
                'created_by' => $actor->id,
                'updated_by' => $actor->id,
            ]);

            return $profile->fresh([
                'user:id,name,email,mobile_number,status',
                'departmentAssignments.department:id,code,name',
                'subjectAssignments.subject:id,code,name',
                'subjectAssignments.department:id,code,name',
            ]);
        });
    }

    /**
     * Update an existing faculty profile without altering linked user auth details.
     *
     * @param  array<string, mixed>  $data
     */
    public function updateFacultyProfile(
        FacultyProfile $faculty,
        array $data,
        ?UploadedFile $photo,
        User $actor,
    ): FacultyProfile {
        $photoPath = $photo !== null
            ? $photo->store('faculty-photos', 'local')
            : $faculty->profile_photo_path;

        return DB::transaction(function () use ($faculty, $data, $photoPath, $actor): FacultyProfile {
            $faculty->forceFill([
                'employee_code' => $data['employee_code'],
                'date_of_birth' => $data['date_of_birth'],
                'gender' => $data['gender'],
                'mobile_number' => $data['mobile_number'] ?? null,
                'address' => $data['address'],
                'qualification' => $data['qualification'],
                'specialization' => $data['specialization'],
                'experience_years' => $data['experience_years'],
                'date_of_joining' => $data['date_of_joining'],
                'employment_type' => $data['employment_type'],
                'designation' => $data['designation'],
                'status' => isset($data['status']) ? AccountStatus::from($data['status']) : $faculty->status,
                'emergency_contact' => $data['emergency_contact'],
                'profile_photo_path' => $photoPath,
                'updated_by' => $actor->id,
            ])->save();

            return $faculty->fresh([
                'user:id,name,email,mobile_number,status',
                'departmentAssignments.department:id,code,name',
                'subjectAssignments.subject:id,code,name',
                'subjectAssignments.department:id,code,name',
            ]);
        });
    }

    /**
     * Activate or deactivate a faculty profile.
     */
    public function updateStatus(
        FacultyProfile $faculty,
        string $status,
        User $actor,
    ): FacultyProfile {
        return DB::transaction(function () use ($faculty, $status, $actor): FacultyProfile {
            $faculty->forceFill([
                'status' => AccountStatus::from($status),
                'updated_by' => $actor->id,
            ])->save();

            return $faculty->fresh(['user:id,name,email,mobile_number,status']);
        });
    }

    /**
     * Assign a department to a faculty member while enforcing one active primary department
     * and preserving assignment history.
     *
     * @param  array{department_id: int, is_primary?: bool, designation?: string|null, assigned_from?: string|null}  $data
     *
     * @throws ValidationException
     */
    public function assignDepartment(
        FacultyProfile $faculty,
        array $data,
        User $actor,
    ): FacultyDepartmentAssignment {
        $departmentId = (int) $data['department_id'];
        $isPrimary = (bool) ($data['is_primary'] ?? false);
        $assignedFrom = $data['assigned_from'] ?? now()->toDateString();

        $duplicateActive = FacultyDepartmentAssignment::query()
            ->where('faculty_id', $faculty->id)
            ->where('department_id', $departmentId)
            ->where('is_active', true)
            ->exists();

        if ($duplicateActive) {
            throw ValidationException::withMessages([
                'department_id' => ['This faculty member already has an active assignment in the selected department.'],
            ]);
        }

        return DB::transaction(function () use ($faculty, $departmentId, $isPrimary, $data, $assignedFrom, $actor): FacultyDepartmentAssignment {
            if ($isPrimary) {
                FacultyDepartmentAssignment::query()
                    ->where('faculty_id', $faculty->id)
                    ->where('is_primary', true)
                    ->where('is_active', true)
                    ->update([
                        'is_active' => false,
                        'assigned_to' => $assignedFrom,
                    ]);
            }

            $assignment = FacultyDepartmentAssignment::query()->create([
                'faculty_id' => $faculty->id,
                'department_id' => $departmentId,
                'is_primary' => $isPrimary,
                'designation' => $data['designation'] ?? $faculty->designation,
                'assigned_from' => $assignedFrom,
                'is_active' => true,
                'assigned_by' => $actor->id,
            ]);

            return $assignment->fresh(['department:id,code,name']);
        });
    }

    /**
     * Assign a subject to a faculty member for a department and academic year,
     * preventing duplicate active assignments.
     *
     * @param  array{subject_id: int, department_id: int, academic_year: string, assigned_from?: string|null}  $data
     *
     * @throws ValidationException
     */
    public function assignSubject(
        FacultyProfile $faculty,
        array $data,
        User $actor,
    ): FacultySubjectAssignment {
        $subjectId = (int) $data['subject_id'];
        $departmentId = (int) $data['department_id'];
        $academicYear = trim($data['academic_year']);
        $assignedFrom = $data['assigned_from'] ?? now()->toDateString();

        $subject = Subject::query()->findOrFail($subjectId);
        if ((int) $subject->department_id !== $departmentId) {
            throw ValidationException::withMessages([
                'subject_id' => ['Selected subject does not belong to the specified department.'],
            ]);
        }

        $duplicateActive = FacultySubjectAssignment::query()
            ->where('faculty_id', $faculty->id)
            ->where('subject_id', $subjectId)
            ->where('academic_year', $academicYear)
            ->where('is_active', true)
            ->exists();

        if ($duplicateActive) {
            throw ValidationException::withMessages([
                'subject_id' => ['This subject is already actively assigned to the faculty member for this academic year.'],
            ]);
        }

        return DB::transaction(function () use ($faculty, $subjectId, $departmentId, $academicYear, $assignedFrom, $actor): FacultySubjectAssignment {
            $assignment = FacultySubjectAssignment::query()->create([
                'faculty_id' => $faculty->id,
                'subject_id' => $subjectId,
                'department_id' => $departmentId,
                'academic_year' => $academicYear,
                'assigned_from' => $assignedFrom,
                'is_active' => true,
                'assigned_by' => $actor->id,
            ]);

            return $assignment->fresh([
                'subject:id,code,name',
                'department:id,code,name',
            ]);
        });
    }

    /**
     * Deactivate an active subject assignment while preserving assignment history.
     */
    public function deactivateSubjectAssignment(
        FacultyProfile $faculty,
        FacultySubjectAssignment $assignment,
    ): FacultySubjectAssignment {
        if ((int) $assignment->faculty_id !== (int) $faculty->id) {
            abort(404, 'Subject assignment not found for this faculty member.');
        }

        return DB::transaction(static function () use ($assignment): FacultySubjectAssignment {
            $assignment->forceFill([
                'is_active' => false,
                'assigned_to' => now()->toDateString(),
            ])->save();

            return $assignment->fresh([
                'subject:id,code,name',
                'department:id,code,name',
            ]);
        });
    }

    /**
     * Paginate attendance records across all accessible faculty members.
     *
     * @param  array{faculty_id?: int|null, department_id?: int|null, from_date?: string|null, to_date?: string|null, status?: string|null, per_page?: int|null}  $filters
     */
    public function listAllAttendance(array $filters, User $actor): LengthAwarePaginator
    {
        $perPage = (int) ($filters['per_page'] ?? 15);
        $query = FacultyAttendance::query()
            ->with([
                'faculty.user:id,name',
                'recordedByUser:id,name',
            ]);

        if ($this->isScopedHod($actor)) {
            $query->whereHas('faculty.departmentAssignments', static function ($assignQuery) use ($actor): void {
                $assignQuery
                    ->where('is_active', true)
                    ->whereHas('department', static function ($deptQuery) use ($actor): void {
                        $deptQuery->where('hod_user_id', $actor->id);
                    });
            });
        }

        if (! empty($filters['faculty_id'])) {
            $query->where('faculty_id', (int) $filters['faculty_id']);
        }
        if (! empty($filters['department_id'])) {
            $deptId = (int) $filters['department_id'];
            $query->whereHas('faculty.departmentAssignments', static function ($q) use ($deptId): void {
                $q->where('is_active', true)->where('department_id', $deptId);
            });
        }
        if (! empty($filters['from_date'])) {
            $query->whereDate('attendance_date', '>=', $filters['from_date']);
        }
        if (! empty($filters['to_date'])) {
            $query->whereDate('attendance_date', '<=', $filters['to_date']);
        }
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return $query
            ->orderByDesc('attendance_date')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Paginate attendance records for a faculty member.
     *
     * @param  array{from_date?: string|null, to_date?: string|null, status?: string|null, per_page?: int|null}  $filters
     */
    public function listAttendance(FacultyProfile $faculty, array $filters): LengthAwarePaginator
    {
        $perPage = (int) ($filters['per_page'] ?? 15);
        $query = $faculty->attendances()->with('recordedByUser:id,name');

        if (! empty($filters['from_date'])) {
            $query->whereDate('attendance_date', '>=', $filters['from_date']);
        }
        if (! empty($filters['to_date'])) {
            $query->whereDate('attendance_date', '<=', $filters['to_date']);
        }
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return $query->paginate($perPage);
    }

    /**
     * Record faculty attendance while preventing duplicate records for the same date.
     *
     * @param  array<string, mixed>  $data
     *
     * @throws ValidationException
     */
    public function recordAttendance(
        FacultyProfile $faculty,
        array $data,
        User $actor,
    ): FacultyAttendance {
        $exists = FacultyAttendance::query()
            ->where('faculty_id', $faculty->id)
            ->whereDate('attendance_date', $data['attendance_date'])
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'attendance_date' => ['Attendance has already been recorded for this faculty member on the selected date.'],
            ]);
        }

        return DB::transaction(function () use ($faculty, $data, $actor): FacultyAttendance {
            $attendance = FacultyAttendance::query()->create([
                'faculty_id' => $faculty->id,
                'attendance_date' => $data['attendance_date'],
                'status' => $data['status'],
                'check_in_time' => $data['check_in_time'] ?? null,
                'check_out_time' => $data['check_out_time'] ?? null,
                'remarks' => $data['remarks'] ?? null,
                'recorded_by' => $actor->id,
            ]);

            return $attendance->fresh(['recordedByUser:id,name']);
        });
    }

    private function generateUniqueFacultyCode(): string
    {
        $year = now()->format('Y');
        $prefix = "FAC-{$year}-";

        $latest = FacultyProfile::query()
            ->where('faculty_code', 'like', "{$prefix}%")
            ->orderByDesc('id')
            ->value('faculty_code');

        $nextSeq = 1;
        if (is_string($latest) && str_starts_with($latest, $prefix)) {
            $nextSeq = ((int) substr($latest, strlen($prefix))) + 1;
        }

        do {
            $candidate = sprintf('%s%05d', $prefix, $nextSeq);
            $nextSeq++;
        } while (FacultyProfile::query()->where('faculty_code', $candidate)->exists());

        return $candidate;
    }

    private function isScopedHod(User $actor): bool
    {
        return $actor->hasRole(UserRole::HOD->value) &&
            ! $actor->hasAnyRole([UserRole::SUPER_ADMIN->value, UserRole::PRINCIPAL_DIRECTOR->value]);
    }

    private function applyHodScope(Builder $query, User $actor): void
    {
        if (! $this->isScopedHod($actor)) {
            return;
        }

        $query->whereHas('departmentAssignments', static function ($assignQuery) use ($actor): void {
            $assignQuery
                ->where('is_active', true)
                ->whereHas('department', static function ($deptQuery) use ($actor): void {
                    $deptQuery->where('hod_user_id', $actor->id);
                });
        });
    }
}
