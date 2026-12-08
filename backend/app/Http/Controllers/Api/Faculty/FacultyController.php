<?php

namespace App\Http\Controllers\Api\Faculty;

use App\Http\Controllers\Controller;
use App\Http\Requests\Faculty\AssignDepartmentRequest;
use App\Http\Requests\Faculty\AssignSubjectRequest;
use App\Http\Requests\Faculty\ListFacultyAttendanceRequest;
use App\Http\Requests\Faculty\ListFacultyRequest;
use App\Http\Requests\Faculty\RecordFacultyAttendanceRequest;
use App\Http\Requests\Faculty\StoreFacultyRequest;
use App\Http\Requests\Faculty\UpdateFacultyRequest;
use App\Http\Requests\Faculty\UpdateFacultyStatusRequest;
use App\Http\Resources\Faculty\FacultyAttendanceResource;
use App\Http\Resources\Faculty\FacultyDepartmentAssignmentResource;
use App\Http\Resources\Faculty\FacultyProfileResource;
use App\Http\Resources\Faculty\FacultySubjectAssignmentResource;
use App\Models\FacultyProfile;
use App\Models\FacultySubjectAssignment;
use App\Services\FacultyService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class FacultyController extends Controller
{
    public function __construct(
        private readonly FacultyService $facultyService,
    ) {}

    public function overview(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', FacultyProfile::class);

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => $this->facultyService->getOverviewStats($request->user()),
            ],
        ]);
    }

    public function options(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', FacultyProfile::class);

        return response()->json([
            'success' => true,
            'data' => $this->facultyService->getFormOptions($request->user()),
        ]);
    }

    public function allAttendance(ListFacultyAttendanceRequest $request): JsonResponse
    {
        Gate::authorize('viewAny', FacultyProfile::class);

        $paginator = $this->facultyService->listAllAttendance(
            filters: $request->validated(),
            actor: $request->user(),
        );

        return response()->json([
            'success' => true,
            'data' => [
                'attendance' => FacultyAttendanceResource::collection($paginator->items())->resolve($request),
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

    public function index(ListFacultyRequest $request): JsonResponse
    {
        Gate::authorize('viewAny', FacultyProfile::class);

        $paginator = $this->facultyService->listFaculty(
            filters: $request->validated(),
            actor: $request->user(),
        );

        return response()->json([
            'success' => true,
            'data' => [
                'faculty' => FacultyProfileResource::collection($paginator->items())->resolve($request),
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

    public function store(StoreFacultyRequest $request): JsonResponse
    {
        Gate::authorize('create', FacultyProfile::class);

        $profile = $this->facultyService->createFacultyProfile(
            data: $request->validated(),
            photo: $request->file('profile_photo'),
            actor: $request->user(),
        );

        return response()->json([
            'success' => true,
            'message' => 'Faculty profile created successfully.',
            'data' => [
                'faculty' => (new FacultyProfileResource($profile))->resolve($request),
            ],
        ], 201);
    }

    public function show(Request $request, FacultyProfile $faculty): JsonResponse
    {
        Gate::authorize('view', $faculty);

        $faculty->load([
            'user:id,name,email,mobile_number,status',
            'departmentAssignments.department:id,code,name',
            'subjectAssignments.subject:id,code,name',
            'subjectAssignments.department:id,code,name',
        ]);

        return response()->json([
            'success' => true,
            'data' => [
                'faculty' => (new FacultyProfileResource($faculty))->resolve($request),
            ],
        ]);
    }

    public function update(UpdateFacultyRequest $request, FacultyProfile $faculty): JsonResponse
    {
        Gate::authorize('update', $faculty);

        $updated = $this->facultyService->updateFacultyProfile(
            faculty: $faculty,
            data: $request->validated(),
            photo: $request->file('profile_photo'),
            actor: $request->user(),
        );

        return response()->json([
            'success' => true,
            'message' => 'Faculty profile updated successfully.',
            'data' => [
                'faculty' => (new FacultyProfileResource($updated))->resolve($request),
            ],
        ]);
    }

    public function updateStatus(UpdateFacultyStatusRequest $request, FacultyProfile $faculty): JsonResponse
    {
        Gate::authorize('updateStatus', $faculty);

        $updated = $this->facultyService->updateStatus(
            faculty: $faculty,
            status: $request->validated('status'),
            actor: $request->user(),
        );

        return response()->json([
            'success' => true,
            'message' => "Faculty profile status updated to {$updated->status->value}.",
            'data' => [
                'faculty' => (new FacultyProfileResource($updated))->resolve($request),
            ],
        ]);
    }

    public function departments(Request $request, FacultyProfile $faculty): JsonResponse
    {
        Gate::authorize('view', $faculty);

        $assignments = $faculty->departmentAssignments()
            ->with('department:id,code,name')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'departments' => FacultyDepartmentAssignmentResource::collection($assignments)->resolve($request),
            ],
        ]);
    }

    public function assignDepartment(AssignDepartmentRequest $request, FacultyProfile $faculty): JsonResponse
    {
        Gate::authorize('assignDepartment', $faculty);

        $assignment = $this->facultyService->assignDepartment(
            faculty: $faculty,
            data: $request->validated(),
            actor: $request->user(),
        );

        return response()->json([
            'success' => true,
            'message' => 'Department assigned successfully.',
            'data' => [
                'assignment' => (new FacultyDepartmentAssignmentResource($assignment))->resolve($request),
            ],
        ], 201);
    }

    public function subjects(Request $request, FacultyProfile $faculty): JsonResponse
    {
        Gate::authorize('view', $faculty);

        $assignments = $faculty->subjectAssignments()
            ->with(['subject:id,code,name', 'department:id,code,name'])
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'subjects' => FacultySubjectAssignmentResource::collection($assignments)->resolve($request),
            ],
        ]);
    }

    public function assignSubject(AssignSubjectRequest $request, FacultyProfile $faculty): JsonResponse
    {
        Gate::authorize('assignSubject', $faculty);

        $assignment = $this->facultyService->assignSubject(
            faculty: $faculty,
            data: $request->validated(),
            actor: $request->user(),
        );

        return response()->json([
            'success' => true,
            'message' => 'Subject assigned successfully.',
            'data' => [
                'assignment' => (new FacultySubjectAssignmentResource($assignment))->resolve($request),
            ],
        ], 201);
    }

    public function deactivateSubject(
        Request $request,
        FacultyProfile $faculty,
        FacultySubjectAssignment $assignment,
    ): JsonResponse {
        Gate::authorize('assignSubject', $faculty);

        $updated = $this->facultyService->deactivateSubjectAssignment($faculty, $assignment);

        return response()->json([
            'success' => true,
            'message' => 'Subject assignment deactivated successfully.',
            'data' => [
                'assignment' => (new FacultySubjectAssignmentResource($updated))->resolve($request),
            ],
        ]);
    }

    public function attendance(ListFacultyAttendanceRequest $request, FacultyProfile $faculty): JsonResponse
    {
        Gate::authorize('viewAttendance', $faculty);

        $paginator = $this->facultyService->listAttendance($faculty, $request->validated());

        return response()->json([
            'success' => true,
            'data' => [
                'attendance' => FacultyAttendanceResource::collection($paginator->items())->resolve($request),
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

    public function recordAttendance(RecordFacultyAttendanceRequest $request, FacultyProfile $faculty): JsonResponse
    {
        Gate::authorize('recordAttendance', $faculty);

        $attendance = $this->facultyService->recordAttendance(
            faculty: $faculty,
            data: $request->validated(),
            actor: $request->user(),
        );

        return response()->json([
            'success' => true,
            'message' => 'Faculty attendance recorded successfully.',
            'data' => [
                'attendance' => (new FacultyAttendanceResource($attendance))->resolve($request),
            ],
        ], 201);
    }
}
