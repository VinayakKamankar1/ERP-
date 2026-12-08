<?php

namespace App\Http\Requests\SuperAdmin;

use App\Enums\AccountStatus;
use App\Http\Requests\ApiFormRequest;
use Illuminate\Validation\Rule;

class UpdateUserStatusRequest extends ApiFormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'status' => ['required', 'string', Rule::in([AccountStatus::ACTIVE->value, AccountStatus::INACTIVE->value])],
        ];
    }
}
