<?php

namespace App\Http\Requests\Admissions;

use App\Enums\AdmissionDocumentType;
use App\Http\Requests\ApiFormRequest;
use Illuminate\Validation\Rule;

class UploadAdmissionDocumentRequest extends ApiFormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'document_type' => ['required', 'string', Rule::in(AdmissionDocumentType::values())],
            'document' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ];
    }
}
