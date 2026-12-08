<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class HealthResource extends JsonResource
{
    /**
     * Transform the health payload into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'status' => $this->resource['status'],
            'application' => $this->resource['application'],
            'environment' => $this->resource['environment'],
            'laravel_version' => $this->resource['laravel_version'],
            'php_version' => $this->resource['php_version'],
            'database' => $this->resource['database'],
            'timestamp' => $this->resource['timestamp'],
        ];
    }
}
