<?php

namespace App\Http\Controllers\Api\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SuperAdmin\ListUsersRequest;
use App\Http\Requests\SuperAdmin\ResetUserPasswordRequest;
use App\Http\Requests\SuperAdmin\StoreUserRequest;
use App\Http\Requests\SuperAdmin\UpdateUserRequest;
use App\Http\Requests\SuperAdmin\UpdateUserStatusRequest;
use App\Http\Resources\ManagedUserResource;
use App\Models\User;
use App\Services\UserManagementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class UserManagementController extends Controller
{
    public function __construct(
        private readonly UserManagementService $userService,
    ) {}

    public function index(ListUsersRequest $request): JsonResponse
    {
        Gate::authorize('viewAny', User::class);

        $paginator = $this->userService->listUsers($request->validated());

        return response()->json([
            'success' => true,
            'data' => [
                'users' => ManagedUserResource::collection($paginator->items())->resolve($request),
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

    public function store(StoreUserRequest $request): JsonResponse
    {
        Gate::authorize('create', User::class);

        $user = $this->userService->createUser($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'User account created successfully.',
            'data' => [
                'user' => (new ManagedUserResource($user))->resolve($request),
            ],
        ], 201);
    }

    public function show(Request $request, User $user): JsonResponse
    {
        Gate::authorize('view', $user);

        $user->load(['roles:id,name']);

        return response()->json([
            'success' => true,
            'data' => [
                'user' => (new ManagedUserResource($user))->resolve($request),
            ],
        ]);
    }

    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        Gate::authorize('update', $user);

        $updated = $this->userService->updateUser(
            targetUser: $user,
            data: $request->validated(),
            actor: $request->user(),
        );

        return response()->json([
            'success' => true,
            'message' => 'User account updated successfully.',
            'data' => [
                'user' => (new ManagedUserResource($updated))->resolve($request),
            ],
        ]);
    }

    public function updateStatus(UpdateUserStatusRequest $request, User $user): JsonResponse
    {
        Gate::authorize('updateStatus', $user);

        $updated = $this->userService->updateStatus(
            targetUser: $user,
            status: $request->validated('status'),
            actor: $request->user(),
        );

        return response()->json([
            'success' => true,
            'message' => "User account status updated to {$updated->status->value}.",
            'data' => [
                'user' => (new ManagedUserResource($updated))->resolve($request),
            ],
        ]);
    }

    public function resetPassword(ResetUserPasswordRequest $request, User $user): JsonResponse
    {
        Gate::authorize('resetPassword', $user);

        $this->userService->resetPassword(
            targetUser: $user,
            password: $request->validated('password'),
        );

        return response()->json([
            'success' => true,
            'message' => 'User password reset successfully.',
        ]);
    }
}
