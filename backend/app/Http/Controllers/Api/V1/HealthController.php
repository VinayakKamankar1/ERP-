<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\HealthResource;
use App\Services\SystemHealthService;
use Illuminate\Http\JsonResponse;

class HealthController extends Controller
{
    public function __construct(
        private readonly SystemHealthService $healthService,
    ) {}

    /**
     * Return backend and PostgreSQL connectivity status.
     */
    public function __invoke(): JsonResponse
    {
        $status = $this->healthService->getStatus();
        $httpCode = $status['database']['connected'] ? 200 : 503;

        return (new HealthResource($status))
            ->additional([
                'success' => $status['database']['connected'],
                'message' => $status['database']['connected']
                    ? 'System is operational.'
                    : 'Database connection unavailable.',
            ])
            ->response()
            ->setStatusCode($httpCode);
    }
}
