<?php

namespace App\Http\Resources\Faculty;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FacultyProfileResource extends JsonResource
{
    /**
     * Transform a faculty profile without exposing user passwords or private file paths.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'faculty_code' => $this->faculty_code,
            'user_id' => $this->user_id,
            'employee_code' => $this->employee_code,
            'full_name' => $this->whenLoaded('user', fn () => $this->user->name),
            'email' => $this->whenLoaded('user', fn () => $this->user->email),
            'account_status' => $this->whenLoaded(
                'user',
                fn () => is_object($this->user->status) ? $this->user->status->value : (string) $this->user->status,
            ),
            'date_of_birth' => $this->date_of_birth?->format('Y-m-d'),
            'gender' => is_object($this->gender) ? $this->gender->value : (string) $this->gender,
            'mobile_number' => $this->mobile_number ?? ($this->relationLoaded('user') ? $this->user->mobile_number : null),
            'address' => $this->address,
            'qualification' => $this->qualification,
            'specialization' => $this->specialization,
            'experience_years' => $this->experience_years !== null ? (string) $this->experience_years : '0.0',
            'date_of_joining' => $this->date_of_joining?->format('Y-m-d'),
            'employment_type' => is_object($this->employment_type)
                ? $this->employment_type->value
                : (string) $this->employment_type,
            'designation' => $this->designation,
            'status' => is_object($this->status) ? $this->status->value : (string) $this->status,
            'emergency_contact' => $this->emergency_contact,
            'has_profile_photo' => $this->profile_photo_path !== null,
            'department_assignments' => FacultyDepartmentAssignmentResource::collection(
                $this->whenLoaded('departmentAssignments'),
            ),
            'subject_assignments' => FacultySubjectAssignmentResource::collection(
                $this->whenLoaded('subjectAssignments'),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
