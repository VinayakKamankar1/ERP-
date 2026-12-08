<?php

namespace App\Models;

use App\Enums\AdmissionDocumentType;
use App\Enums\DocumentVerificationStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'admission_application_id',
    'document_type',
    'original_file_name',
    'storage_path',
    'mime_type',
    'file_size',
    'uploaded_at',
    'uploaded_by',
    'verification_status',
    'verification_remarks',
    'verified_by',
    'verified_at',
])]
#[Hidden(['storage_path'])]
class AdmissionDocument extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'document_type' => AdmissionDocumentType::class,
            'verification_status' => DocumentVerificationStatus::class,
            'uploaded_at' => 'datetime',
            'verified_at' => 'datetime',
            'file_size' => 'integer',
        ];
    }

    public function application(): BelongsTo
    {
        return $this->belongsTo(AdmissionApplication::class, 'admission_application_id');
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}
