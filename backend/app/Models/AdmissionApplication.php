<?php

namespace App\Models;

use App\Enums\AdmissionStatus;
use App\Enums\Gender;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'application_number',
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
    'application_date',
    'status',
    'remarks',
    'created_by',
    'updated_by',
])]
class AdmissionApplication extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date',
            'application_date' => 'date',
            'previous_score' => 'decimal:2',
            'gender' => Gender::class,
            'status' => AdmissionStatus::class,
        ];
    }

    public function documents(): HasMany
    {
        return $this->hasMany(AdmissionDocument::class)->orderByDesc('uploaded_at');
    }

    public function statusHistories(): HasMany
    {
        return $this->hasMany(AdmissionStatusHistory::class)
            ->orderByDesc('changed_at')
            ->orderByDesc('id');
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
