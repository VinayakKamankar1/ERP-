<?php

namespace App\Http\Requests\Faculty;

use App\Enums\AccountStatus;
use App\Enums\EmploymentType;
use App\Enums\Gender;
use App\Http\Requests\ApiFormRequest;
use App\Models\FacultyProfile;
use Illuminate\Validation\Rule;

class UpdateFacultyRequest extends ApiFormRequest
{
    protected function prepareForValidation(): void
    {
        $this->merge([
            'employee_code' => is_string($this->employee_code) ? trim($this->employee_code) : $this->employee_code,
            'mobile_number' => is_string($this->mobile_number) && trim($this->mobile_number) !== ''
                ? trim($this->mobile_number)
                : null,
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $routeFaculty = $this->route('faculty');
        $facultyId = $routeFaculty instanceof FacultyProfile ? $routeFaculty->id : $routeFaculty;

        return [
            'employee_code' => ['required', 'string', 'max:50', 'regex:/^[A-Za-z0-9_-]+$/', Rule::unique('faculty_profiles', 'employee_code')->ignore($facultyId)],
            'date_of_birth' => ['required', 'date', 'before:today'],
            'gender' => ['required', 'string', Rule::in(Gender::values())],
            'mobile_number' => ['nullable', 'string', 'regex:/^\+?[0-9]{7,15}$/'],
            'address' => ['required', 'string', 'max:1000'],
            'qualification' => ['required', 'string', 'max:255'],
            'specialization' => ['required', 'string', 'max:255'],
            'experience_years' => ['required', 'numeric', 'min:0', 'max:60'],
            'date_of_joining' => ['required', 'date'],
            'employment_type' => ['required', 'string', Rule::in(EmploymentType::values())],
            'designation' => ['required', 'string', 'max:150'],
            'status' => ['sometimes', 'string', Rule::in([AccountStatus::ACTIVE->value, AccountStatus::INACTIVE->value])],
            'emergency_contact' => ['required', 'string', 'max:100'],
            'profile_photo' => ['nullable', 'file', 'mimes:jpg,jpeg,png', 'max:2048'],
        ];
    }
}
