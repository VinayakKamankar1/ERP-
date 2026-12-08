<?php

namespace App\Http\Resources\Faculty;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FacultyDepartmentAssignmentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'faculty_id' => $this->faculty_id,
            'department_id' => $this->department_id,
            'department' => $this->whenLoaded('department', fn () => [
                'id' => $this->department->id,
                'code' => $this->department->code,
                'name' => $this->department->name,
            ]),
            'is_primary' => $this->is_primary,
            'designation' => $this->designation,
            'assigned_from' => $this->assigned_from?->format('Y-m-d'),
            'assigned_to' => $this->assigned_to?->format('Y-m-d'),
            'is_active' => $this->is_active,
            'assigned_by' => $this->assigned_by,
        ];
    }
}
