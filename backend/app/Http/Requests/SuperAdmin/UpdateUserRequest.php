<?php

namespace App\Http\Requests\SuperAdmin;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Http\Requests\ApiFormRequest;
use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UpdateUserRequest extends ApiFormRequest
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
        $routeUser = $this->route('user');
        $userId = $routeUser instanceof User ? $routeUser->id : $routeUser;

        return [
            'name' => ['required', 'string', 'min:2', 'max:255'],
            'email' => ['required', 'string', 'email:rfc', 'max:255', Rule::unique('users', 'email')->ignore($userId)],
            'mobile_number' => ['nullable', 'string', 'regex:/^\+?[0-9]{7,15}$/', Rule::unique('users', 'mobile_number')->ignore($userId)],
            'reference_code' => ['nullable', 'string', 'max:50', 'regex:/^[A-Za-z0-9_-]+$/', Rule::unique('users', 'reference_code')->ignore($userId)],
            'role' => ['required', 'string', Rule::in(UserRole::manageableValues())],
            'status' => ['required', 'string', Rule::in([AccountStatus::ACTIVE->value, AccountStatus::INACTIVE->value])],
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
