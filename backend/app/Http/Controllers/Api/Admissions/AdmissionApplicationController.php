<?php

namespace App\Http\Controllers\Api\Admissions;

use App\Enums\AdmissionStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admissions\ChangeAdmissionStatusRequest;
use App\Http\Requests\Admissions\ListAdmissionsRequest;
use App\Http\Requests\Admissions\StoreAdmissionRequest;
use App\Http\Requests\Admissions\UpdateAdmissionRequest;
use App\Http\Resources\Admissions\AdmissionApplicationResource;
use App\Http\Resources\Admissions\AdmissionStatusHistoryResource;
use App\Models\AdmissionApplication;
use App\Services\AdmissionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class AdmissionApplicationController extends Controller
{
    public function __construct(
        private readonly AdmissionService $admissionService,
    ) {}

    public function overview(): JsonResponse
    {
        Gate::authorize('viewAny', AdmissionApplication::class);

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => $this->admissionService->getOverviewStats(),
            ],
        ]);
    }

    public function index(ListAdmissionsRequest $request): JsonResponse
    {
        Gate::authorize('viewAny', AdmissionApplication::class);

        $paginator = $this->admissionService->listApplications($request->validated());

        return response()->json([
            'success' => true,
            'data' => [
                'applications' => AdmissionApplicationResource::collection($paginator->items())->resolve($request),
                'meta' => [
                    'current_page' => $paginator->currentPage(),
                    'last_page' => $paginator->lastPage(),
                    'per_page' => $paginator->perPage(),
                    'total' => $paginator->total(),
                    'from' => $paginator->firstItem(),
                    'to' => $paginator->lastItem(),
                ],
            ],
        ]);
    }

    public function store(StoreAdmissionRequest $request): JsonResponse
    {
        Gate::authorize('create', AdmissionApplication::class);

        $application = $this->admissionService->createApplication(
            data: $request->validated(),
            actor: $request->user(),
        );

        return response()->json([
            'success' => true,
            'message' => 'Admission application created successfully.',
            'data' => [
                'application' => (new AdmissionApplicationResource($application))->resolve($request),
            ],
        ], 201);
    }

    public function show(Request $request, AdmissionApplication $application): JsonResponse
    {
        Gate::authorize('view', $application);

        $application->load(['documents', 'statusHistories.changedByUser']);

        return response()->json([
            'success' => true,
            'data' => [
                'application' => (new AdmissionApplicationResource($application))->resolve($request),
            ],
        ]);
    }

    public function update(UpdateAdmissionRequest $request, AdmissionApplication $application): JsonResponse
    {
        Gate::authorize('update', $application);

        $updated = $this->admissionService->updateApplication(
            application: $application,
            data: $request->validated(),
            actor: $request->user(),
        );

        return response()->json([
            'success' => true,
            'message' => 'Admission application updated successfully.',
            'data' => [
                'application' => (new AdmissionApplicationResource($updated))->resolve($request),
            ],
        ]);
    }

    public function submit(Request $request, AdmissionApplication $application): JsonResponse
    {
        Gate::authorize('submit', $application);

        $remarks = is_string($request->input('remarks')) ? trim($request->input('remarks')) : null;

        $submitted = $this->admissionService->submitApplication(
            application: $application,
            actor: $request->user(),
            remarks: $remarks,
        );

        return response()->json([
            'success' => true,
            'message' => 'Admission application submitted successfully.',
            'data' => [
                'application' => (new AdmissionApplicationResource($submitted))->resolve($request),
            ],
        ]);
    }

    public function changeStatus(
        ChangeAdmissionStatusRequest $request,
        AdmissionApplication $application,
    ): JsonResponse {
        Gate::authorize('review', $application);

        $validated = $request->validated();

        $updated = $this->admissionService->changeStatus(
            application: $application,
            nextStatus: AdmissionStatus::from($validated['status']),
            actor: $request->user(),
            remarks: $validated['remarks'] ?? null,
        );

        return response()->json([
            'success' => true,
            'message' => "Application status updated to {$updated->status->value}.",
            'data' => [
                'application' => (new AdmissionApplicationResource($updated))->resolve($request),
            ],
        ]);
    }

    public function history(Request $request, AdmissionApplication $application): JsonResponse
    {
        Gate::authorize('view', $application);

        $histories = $application->statusHistories()->with('changedByUser:id,name')->get();

        return response()->json([
            'success' => true,
            'data' => [
                'history' => AdmissionStatusHistoryResource::collection($histories)->resolve($request),
            ],
        ]);
    }
}
