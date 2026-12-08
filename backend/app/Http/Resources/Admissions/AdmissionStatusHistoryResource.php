<?php

namespace App\Http\Resources\Admissions;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdmissionStatusHistoryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'admission_application_id' => $this->admission_application_id,
            'previous_status' => is_object($this->previous_status)
                ? $this->previous_status->value
                : $this->previous_status,
            'new_status' => is_object($this->new_status)
                ? $this->new_status->value
                : (string) $this->new_status,
            'remarks' => $this->remarks,
            'changed_by' => $this->changed_by,
            'changed_by_user' => $this->whenLoaded('changedByUser', fn () => [
                'id' => $this->changedByUser->id,
                'name' => $this->changedByUser->name,
            ]),
            'changed_at' => $this->changed_at?->toIso8601String(),
        ];
    }
}
