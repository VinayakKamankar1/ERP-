<?php

namespace App\Http\Resources\Admissions;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdmissionDocumentResource extends JsonResource
{
    /**
     * Transform an admission document record without exposing private filesystem paths.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'admission_application_id' => $this->admission_application_id,
            'document_type' => is_object($this->document_type) ? $this->document_type->value : (string) $this->document_type,
            'original_file_name' => $this->original_file_name,
            'mime_type' => $this->mime_type,
            'file_size' => $this->file_size,
            'uploaded_at' => $this->uploaded_at?->toIso8601String(),
            'uploaded_by' => $this->uploaded_by,
            'verification_status' => is_object($this->verification_status)
                ? $this->verification_status->value
                : (string) $this->verification_status,
            'verification_remarks' => $this->verification_remarks,
            'verified_by' => $this->verified_by,
            'verified_at' => $this->verified_at?->toIso8601String(),
            'download_url' => "/api/admissions/{$this->admission_application_id}/documents/{$this->id}/download",
        ];
    }
}
