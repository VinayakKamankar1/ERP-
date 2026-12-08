<?php

namespace App\Http\Requests\Admissions;

use App\Enums\AdmissionStatus;
use App\Http\Requests\ApiFormRequest;
use Illuminate\Validation\Rule;

class ListAdmissionsRequest extends ApiFormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:100'],
            'academic_year' => ['nullable', 'string', 'max:20'],
            'department' => ['nullable', 'string', 'max:150'],
            'course' => ['nullable', 'string', 'max:150'],
            'status' => ['nullable', 'string', Rule::in(AdmissionStatus::values())],
            'per_page' => ['nullable', 'integer', 'min:5', 'max:100'],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }
}
