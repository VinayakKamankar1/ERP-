<?php

namespace App\Http\Requests\Faculty;

use App\Http\Requests\ApiFormRequest;

class AssignDepartmentRequest extends ApiFormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'department_id' => ['required', 'integer', 'exists:departments,id'],
            'is_primary' => ['sometimes', 'boolean'],
            'designation' => ['nullable', 'string', 'max:150'],
            'assigned_from' => ['nullable', 'date'],
        ];
    }
}
