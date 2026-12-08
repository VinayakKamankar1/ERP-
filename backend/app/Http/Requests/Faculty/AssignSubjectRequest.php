<?php

namespace App\Http\Requests\Faculty;

use App\Http\Requests\ApiFormRequest;

class AssignSubjectRequest extends ApiFormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'subject_id' => ['required', 'integer', 'exists:subjects,id'],
            'department_id' => ['required', 'integer', 'exists:departments,id'],
            'academic_year' => ['required', 'string', 'max:20'],
            'assigned_from' => ['nullable', 'date'],
        ];
    }
}
