<?php

namespace App\Models;

use App\Enums\FacultyAttendanceStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'faculty_id',
    'attendance_date',
    'status',
    'check_in_time',
    'check_out_time',
    'remarks',
    'recorded_by',
])]
class FacultyAttendance extends Model
{
    protected function casts(): array
    {
        return [
            'attendance_date' => 'date',
            'status' => FacultyAttendanceStatus::class,
        ];
    }

    public function faculty(): BelongsTo
    {
        return $this->belongsTo(FacultyProfile::class, 'faculty_id');
    }

    public function recordedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
