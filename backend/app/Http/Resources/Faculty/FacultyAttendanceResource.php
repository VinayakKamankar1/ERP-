<?php

namespace App\Http\Resources\Faculty;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FacultyAttendanceResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'faculty_id' => $this->faculty_id,
            'faculty_code' => $this->whenLoaded('faculty', fn () => $this->faculty->faculty_code),
            'faculty_name' => $this->whenLoaded(
                'faculty',
                fn () => $this->faculty->relationLoaded('user') ? $this->faculty->user->name : null,
            ),
            'attendance_date' => $this->attendance_date?->format('Y-m-d'),
            'status' => is_object($this->status) ? $this->status->value : (string) $this->status,
            'check_in_time' => $this->check_in_time,
            'check_out_time' => $this->check_out_time,
            'remarks' => $this->remarks,
            'recorded_by' => $this->recorded_by,
            'recorded_by_user' => $this->whenLoaded('recordedByUser', fn () => [
                'id' => $this->recordedByUser->id,
                'name' => $this->recordedByUser->name,
            ]),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
