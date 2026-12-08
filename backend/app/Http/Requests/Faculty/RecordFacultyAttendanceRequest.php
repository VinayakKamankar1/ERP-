<?php

namespace App\Http\Requests\Faculty;

use App\Enums\FacultyAttendanceStatus;
use App\Http\Requests\ApiFormRequest;
use Illuminate\Validation\Rule;

class RecordFacultyAttendanceRequest extends ApiFormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'attendance_date' => ['required', 'date'],
            'status' => ['required', 'string', Rule::in(FacultyAttendanceStatus::values())],
            'check_in_time' => ['nullable', 'date_format:H:i'],
            'check_out_time' => ['nullable', 'date_format:H:i', 'after:check_in_time'],
            'remarks' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
