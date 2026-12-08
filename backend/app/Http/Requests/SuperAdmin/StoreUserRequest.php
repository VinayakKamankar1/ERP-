<?php

namespace App\Http\Requests\SuperAdmin;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Http\Requests\ApiFormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class StoreUserRequest extends ApiFormRequest
{
    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => is_string($this->name) ? trim($this->name) : $this->name,
            'email' => is_string($this->email) ? Str::lower(trim($this->email)) : $this->email,
            'mobile_number' => is_string($this->mobile_number) && trim($this->mobile_number) !== ''
                ? trim($this->mobile_number)
                : null,
            'reference_code' => is_string($this->reference_code) && trim($this->reference_code) !== ''
                ? trim($this->reference_code)
                : null,
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:255'],
            'email' => ['required', 'string', 'email:rfc', 'max:255', 'unique:users,email'],
            'mobile_number' => ['nullable', 'string', 'regex:/^\+?[0-9]{7,15}$/', 'unique:users,mobile_number'],
            'reference_code' => ['nullable', 'string', 'max:50', 'regex:/^[A-Za-z0-9_-]+$/', 'unique:users,reference_code'],
            'role' => ['required', 'string', Rule::in(UserRole::manageableValues())],
            'status' => ['required', 'string', Rule::in([AccountStatus::ACTIVE->value, AccountStatus::INACTIVE->value])],
            'password' => [
                'required',
                'string',
                Password::min(8)->letters()->mixedCase()->numbers()->symbols(),
                'confirmed',
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'email.unique' => 'A user with this email address already exists.',
            'mobile_number.regex' => 'Mobile number must contain 7 to 15 digits (optional leading +).',
            'mobile_number.unique' => 'A user with this mobile number already exists.',
            'reference_code.regex' => 'Identification reference may only contain letters, numbers, hyphens, and underscores.',
            'reference_code.unique' => 'This identification reference is already assigned.',
            'role.in' => 'Selected role is not permitted.',
            'status.in' => 'Account status must be active or inactive.',
        ];
    }
}
