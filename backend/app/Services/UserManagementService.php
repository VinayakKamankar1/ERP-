<?php

namespace App\Services;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class UserManagementService
{
    /**
     * Paginate and filter users for the Super Admin user directory.
     *
     * @param  array{search?: string|null, role?: string|null, status?: string|null, per_page?: int|null}  $filters
     */
    public function listUsers(array $filters): LengthAwarePaginator
    {
        $perPage = (int) ($filters['per_page'] ?? 10);
        $search = isset($filters['search']) ? Str::lower(trim((string) $filters['search'])) : '';
        $role = isset($filters['role']) ? trim((string) $filters['role']) : '';
        $status = isset($filters['status']) ? trim((string) $filters['status']) : '';

        $superAdminRole = UserRole::SUPER_ADMIN->value;

        $query = User::query()
            ->select([
                'id',
                'reference_code',
                'name',
                'email',
                'mobile_number',
                'status',
                'email_verified_at',
                'last_login_at',
                'created_at',
                'updated_at',
            ])
            ->whereDoesntHave('roles', static function ($roleQuery) use ($superAdminRole): void {
                $roleQuery->where('name', $superAdminRole);
            })
            ->with(['roles:id,name']);

        if ($search !== '') {
            $likePattern = '%'.$search.'%';
            $query->where(function ($subQuery) use ($likePattern): void {
                $subQuery
                    ->whereRaw('LOWER(name) LIKE ?', [$likePattern])
                    ->orWhereRaw('LOWER(email) LIKE ?', [$likePattern])
                    ->orWhereRaw("LOWER(COALESCE(reference_code, '')) LIKE ?", [$likePattern])
                    ->orWhereRaw("LOWER(COALESCE(mobile_number, '')) LIKE ?", [$likePattern]);
            });
        }

        if ($role !== '') {
            $query->whereHas('roles', static function ($roleQuery) use ($role): void {
                $roleQuery->where('name', $role);
            });
        }

        if ($status !== '') {
            $query->where('status', $status);
        }

        return $query
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new user account with a single sanctioned role inside a transaction.
     *
     * @param  array{
     *     name: string,
     *     email: string,
     *     mobile_number?: string|null,
     *     reference_code?: string|null,
     *     role: string,
     *     status: string,
     *     password: string
     * }  $data
     */
    public function createUser(array $data): User
    {
        if ($data['role'] === UserRole::SUPER_ADMIN->value) {
            throw ValidationException::withMessages([
                'role' => ['The Super Admin role cannot be assigned through User Management.'],
            ]);
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();

        return DB::transaction(function () use ($data): User {
            $role = Role::query()
                ->where('name', $data['role'])
                ->where('guard_name', 'web')
                ->firstOrFail();

            $user = User::query()->create([
                'reference_code' => $data['reference_code'] ?? null,
                'name' => $data['name'],
                'email' => $data['email'],
                'mobile_number' => $data['mobile_number'] ?? null,
                'password' => $data['password'],
                'status' => AccountStatus::from($data['status']),
                'email_verified_at' => now(),
            ]);

            $user->syncRoles([$role]);

            return $user->fresh(['roles:id,name']);
        });
    }

    /**
     * Update user profile details, role assignment, and account status.
     *
     * @param  array{
     *     name: string,
     *     email: string,
     *     mobile_number?: string|null,
     *     reference_code?: string|null,
     *     role: string,
     *     status: string
     * }  $data
     *
     * @throws ValidationException
     */
    public function updateUser(User $targetUser, array $data, User $actor): User
    {
        if ($targetUser->hasRole(UserRole::SUPER_ADMIN->value)) {
            throw ValidationException::withMessages([
                'user' => ['Super Admin accounts cannot be modified through User Management.'],
            ]);
        }

        if ($data['role'] === UserRole::SUPER_ADMIN->value) {
            throw ValidationException::withMessages([
                'role' => ['The Super Admin role cannot be assigned through User Management.'],
            ]);
        }

        if ($targetUser->id === $actor->id && $data['status'] === AccountStatus::INACTIVE->value) {
            throw ValidationException::withMessages([
                'status' => ['You cannot deactivate your own account.'],
            ]);
        }

        if ($targetUser->id === $actor->id && $data['role'] !== UserRole::SUPER_ADMIN->value) {
            throw ValidationException::withMessages([
                'role' => ['You cannot remove your own Super Admin role.'],
            ]);
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();

        return DB::transaction(function () use ($targetUser, $data): User {
            $role = Role::query()
                ->where('name', $data['role'])
                ->where('guard_name', 'web')
                ->firstOrFail();

            $targetUser->forceFill([
                'reference_code' => $data['reference_code'] ?? null,
                'name' => $data['name'],
                'email' => $data['email'],
                'mobile_number' => $data['mobile_number'] ?? null,
                'status' => AccountStatus::from($data['status']),
            ])->save();

            $targetUser->syncRoles([$role]);

            if ($data['status'] === AccountStatus::INACTIVE->value) {
                $this->revokeUserSessions($targetUser);
            }

            return $targetUser->fresh(['roles:id,name']);
        });
    }

    /**
     * Toggle or set a user's active/inactive status while preventing self-deactivation.
     *
     * @throws ValidationException
     */
    public function updateStatus(User $targetUser, string $status, User $actor): User
    {
        if ($targetUser->id === $actor->id && $status === AccountStatus::INACTIVE->value) {
            throw ValidationException::withMessages([
                'status' => ['You cannot deactivate your own account.'],
            ]);
        }

        return DB::transaction(function () use ($targetUser, $status): User {
            $targetUser->forceFill([
                'status' => AccountStatus::from($status),
            ])->save();

            if ($status === AccountStatus::INACTIVE->value) {
                $this->revokeUserSessions($targetUser);
            }

            return $targetUser->fresh(['roles:id,name']);
        });
    }

    /**
     * Securely reset a user's password and invalidate active tokens/sessions.
     */
    public function resetPassword(User $targetUser, string $password): User
    {
        return DB::transaction(function () use ($targetUser, $password): User {
            $targetUser->forceFill([
                'password' => $password,
            ])->save();

            $this->revokeUserSessions($targetUser);

            return $targetUser->fresh(['roles:id,name']);
        });
    }

    /**
     * Invalidate persisted Sanctum tokens and database sessions for a user.
     */
    private function revokeUserSessions(User $user): void
    {
        $user->tokens()->delete();

        DB::table('sessions')
            ->where('user_id', $user->id)
            ->delete();
    }
}
