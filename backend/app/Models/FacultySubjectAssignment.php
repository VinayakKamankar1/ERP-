<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'faculty_id',
    'subject_id',
    'department_id',
    'academic_year',
    'assigned_from',
    'assigned_to',
    'is_active',
    'assigned_by',
])]
class FacultySubjectAssignment extends Model
{
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'assigned_from' => 'date',
            'assigned_to' => 'date',
        ];
    }

    public function faculty(): BelongsTo
    {
        return $this->belongsTo(FacultyProfile::class, 'faculty_id');
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function assignedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_by');
    }
}
