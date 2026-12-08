<?php

namespace App\Http\Requests\Admissions;

use App\Enums\DocumentVerificationStatus;
use App\Http\Requests\ApiFormRequest;
use Illuminate\Validation\Rule;

class VerifyAdmissionDocumentRequest extends ApiFormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'verification_status' => [
                'required',
                'string',
                Rule::in([
                    DocumentVerificationStatus::VERIFIED->value,
                    DocumentVerificationStatus::REJECTED->value,
                ]),
            ],
            'verification_remarks' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
