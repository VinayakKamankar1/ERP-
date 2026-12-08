<?php

namespace App\Http\Requests\Admissions;

use App\Enums\AdmissionStatus;
use App\Http\Requests\ApiFormRequest;
use Illuminate\Validation\Rule;

class ChangeAdmissionStatusRequest extends ApiFormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'status' => ['required', 'string', Rule::in(AdmissionStatus::values())],
            'remarks' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
