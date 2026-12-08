<?php

namespace App\Http\Requests\Faculty;

use App\Enums\AccountStatus;
use App\Enums\EmploymentType;
use App\Http\Requests\ApiFormRequest;
use Illuminate\Validation\Rule;

class ListFacultyRequest extends ApiFormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:100'],
            'department_id' => ['nullable', 'integer', 'exists:departments,id'],
            'designation' => ['nullable', 'string', 'max:150'],
            'employment_type' => ['nullable', 'string', Rule::in(EmploymentType::values())],
            'status' => ['nullable', 'string', Rule::in([AccountStatus::ACTIVE->value, AccountStatus::INACTIVE->value])],
            'per_page' => ['nullable', 'integer', 'min:5', 'max:100'],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }
}
