<?php

namespace App\Models;

use App\Enums\AccountStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['code', 'name', 'hod_user_id', 'status'])]
class Department extends Model
{
    protected function casts(): array
    {
        return [
            'status' => AccountStatus::class,
        ];
    }

    public function hod(): BelongsTo
    {
        return $this->belongsTo(User::class, 'hod_user_id');
    }

    public function subjects(): HasMany
    {
        return $this->hasMany(Subject::class);
    }

    public function facultyAssignments(): HasMany
    {
        return $this->hasMany(FacultyDepartmentAssignment::class);
    }
}
