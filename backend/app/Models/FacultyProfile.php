<?php

namespace App\Models;

use App\Enums\AccountStatus;
use App\Enums\EmploymentType;
use App\Enums\Gender;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'faculty_code',
    'user_id',
    'employee_code',
    'date_of_birth',
    'gender',
    'mobile_number',
    'address',
    'qualification',
    'specialization',
    'experience_years',
    'date_of_joining',
    'employment_type',
    'designation',
    'status',
    'emergency_contact',
    'profile_photo_path',
    'created_by',
    'updated_by',
])]
#[Hidden(['profile_photo_path'])]
class FacultyProfile extends Model
{
    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date',
            'date_of_joining' => 'date',
            'experience_years' => 'decimal:1',
            'gender' => Gender::class,
            'employment_type' => EmploymentType::class,
            'status' => AccountStatus::class,
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function departmentAssignments(): HasMany
    {
        return $this->hasMany(FacultyDepartmentAssignment::class, 'faculty_id')
            ->orderByDesc('is_active')
            ->orderByDesc('is_primary')
            ->orderByDesc('assigned_from');
    }

    public function subjectAssignments(): HasMany
    {
        return $this->hasMany(FacultySubjectAssignment::class, 'faculty_id')
            ->orderByDesc('is_active')
            ->orderByDesc('assigned_from');
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(FacultyAttendance::class, 'faculty_id')
            ->orderByDesc('attendance_date');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
