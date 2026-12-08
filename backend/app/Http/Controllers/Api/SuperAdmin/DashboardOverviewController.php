<?php

namespace App\Http\Controllers\Api\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Http\Resources\DashboardOverviewResource;
use App\Services\SuperAdminDashboardService;
use Illuminate\Http\JsonResponse;

class DashboardOverviewController extends Controller
{
    public function __construct(
        private readonly SuperAdminDashboardService $dashboardService,
    ) {}

    /**
     * Return real-time user statistics, role distribution, and recently registered users.
     */
    public function __invoke(): JsonResponse
    {
        $overview = $this->dashboardService->getOverview();

        return (new DashboardOverviewResource($overview))
            ->additional([
                'success' => true,
            ])
            ->response()
            ->setStatusCode(200);
    }
}
