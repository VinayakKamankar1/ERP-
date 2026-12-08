<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DashboardOverviewResource extends JsonResource
{
    /**
     * Transform the dashboard overview data into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'summary' => $this->resource['summary'],
            'role_distribution' => $this->resource['role_distribution'],
            'recent_users' => $this->resource['recent_users'],
            'generated_at' => $this->resource['generated_at'],
        ];
    }
}
