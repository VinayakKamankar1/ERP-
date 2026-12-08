<?php

namespace App\Http\Resources\Admissions;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdmissionApplicationResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'application_number' => $this->application_number,
            'applicant_name' => $this->applicant_name,
            'date_of_birth' => $this->date_of_birth?->format('Y-m-d'),
            'gender' => is_object($this->gender) ? $this->gender->value : (string) $this->gender,
            'email' => $this->email,
            'mobile_number' => $this->mobile_number,
            'address' => $this->address,
            'state' => $this->state,
            'city' => $this->city,
            'previous_qualification' => $this->previous_qualification,
            'previous_institution' => $this->previous_institution,
            'previous_score' => $this->previous_score !== null ? (string) $this->previous_score : null,
            'applied_academic_year' => $this->applied_academic_year,
            'applied_department' => $this->applied_department,
            'applied_course' => $this->applied_course,
            'application_date' => $this->application_date?->format('Y-m-d'),
            'status' => is_object($this->status) ? $this->status->value : (string) $this->status,
            'remarks' => $this->remarks,
            'created_by' => $this->created_by,
            'updated_by' => $this->updated_by,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
            'documents' => AdmissionDocumentResource::collection($this->whenLoaded('documents')),
            'status_histories' => AdmissionStatusHistoryResource::collection($this->whenLoaded('statusHistories')),
        ];
    }
}
