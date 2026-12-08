<?php

namespace App\Http\Requests\Faculty;

use App\Enums\FacultyAttendanceStatus;
use App\Http\Requests\ApiFormRequest;
use Illuminate\Validation\Rule;

class ListFacultyAttendanceRequest extends ApiFormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'faculty_id' => ['nullable', 'integer', 'exists:faculty_profiles,id'],
            'department_id' => ['nullable', 'integer', 'exists:departments,id'],
            'from_date' => ['nullable', 'date'],
            'to_date' => ['nullable', 'date', 'after_or_equal:from_date'],
            'status' => ['nullable', 'string', Rule::in(FacultyAttendanceStatus::values())],
            'per_page' => ['nullable', 'integer', 'min:5', 'max:100'],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }
}
