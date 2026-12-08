<?php

namespace App\Http\Requests\Admissions;

use App\Enums\Gender;
use App\Http\Requests\ApiFormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class StoreAdmissionRequest extends ApiFormRequest
{
    protected function prepareForValidation(): void
    {
        $this->merge([
            'applicant_name' => is_string($this->applicant_name) ? trim($this->applicant_name) : $this->applicant_name,
            'email' => is_string($this->email) ? Str::lower(trim($this->email)) : $this->email,
            'mobile_number' => is_string($this->mobile_number) ? trim($this->mobile_number) : $this->mobile_number,
            'applied_academic_year' => is_string($this->applied_academic_year) ? trim($this->applied_academic_year) : $this->applied_academic_year,
            'applied_department' => is_string($this->applied_department) ? trim($this->applied_department) : $this->applied_department,
            'applied_course' => is_string($this->applied_course) ? trim($this->applied_course) : $this->applied_course,
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'applicant_name' => ['required', 'string', 'min:2', 'max:255'],
            'date_of_birth' => ['required', 'date', 'before:today'],
            'gender' => ['required', 'string', Rule::in(Gender::values())],
            'email' => ['required', 'string', 'email:rfc', 'max:255'],
            'mobile_number' => ['required', 'string', 'regex:/^\+?[0-9]{7,15}$/'],
            'address' => ['required', 'string', 'max:1000'],
            'state' => ['required', 'string', 'max:100'],
            'city' => ['required', 'string', 'max:100'],
            'previous_qualification' => ['required', 'string', 'max:150'],
            'previous_institution' => ['required', 'string', 'max:255'],
            'previous_score' => ['required', 'numeric', 'min:0', 'max:100'],
            'applied_academic_year' => ['required', 'string', 'max:20'],
            'applied_department' => ['required', 'string', 'max:150'],
            'applied_course' => ['required', 'string', 'max:150'],
            'application_date' => ['nullable', 'date'],
            'remarks' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
