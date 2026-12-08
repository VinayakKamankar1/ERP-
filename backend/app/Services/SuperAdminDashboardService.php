<?php

namespace App\Services;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class SuperAdminDashboardService
{
    /**
     * Gather real-time college user counts, eight-role distribution, and recently registered users,
     * excluding Super Admin accounts.
     *
     * @return array{
     *     summary: array{total_users: int, active_users: int, inactive_users: int},
     *     role_distribution: list<array{role: string, count: int}>,
     *     recent_users: list<array{
     *         id: int,
     *         name: string,
     *         email: string,
     *         role: string|null,
     *         roles: list<string>,
     *         status: string,
     *         created_at: string|null
     *     }>,
     *     generated_at: string
     * }
     */
    public function getOverview(): array
    {
        $collegeRoles = UserRole::manageableValues();
        $superAdminRole = UserRole::SUPER_ADMIN->value;

        $summaryRow = User::query()
            ->whereDoesntHave('roles', static function ($query) use ($superAdminRole): void {
                $query->where('name', $superAdminRole);
            })
            ->selectRaw('COUNT(*) AS total_users')
            ->selectRaw(
                'COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) AS active_users',
                [AccountStatus::ACTIVE->value],
            )
            ->selectRaw(
                'COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) AS inactive_users',
                [AccountStatus::INACTIVE->value],
            )
            ->first();

        $roleCounts = DB::table('roles')
            ->leftJoin('model_has_roles', function ($join): void {
                $join->on('roles.id', '=', 'model_has_roles.role_id')
                    ->where('model_has_roles.model_type', '=', User::class);
            })
            ->whereIn('roles.name', $collegeRoles)
            ->groupBy('roles.id', 'roles.name')
            ->select('roles.name', DB::raw('COUNT(model_has_roles.model_id) AS users_count'))
            ->pluck('users_count', 'roles.name');

        $roleDistribution = array_map(
            static fn (string $roleName): array => [
                'role' => $roleName,
                'count' => (int) ($roleCounts[$roleName] ?? 0),
            ],
            $collegeRoles,
        );

        $recentUsers = User::query()
            ->select(['id', 'name', 'email', 'status', 'created_at'])
            ->whereDoesntHave('roles', static function ($query) use ($superAdminRole): void {
                $query->where('name', $superAdminRole);
            })
            ->with(['roles:id,name'])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(5)
            ->get()
            ->map(static function (User $user): array {
                $roleNames = $user->roles->pluck('name')->values()->all();

                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $roleNames[0] ?? null,
                    'roles' => $roleNames,
                    'status' => is_object($user->status) ? $user->status->value : (string) $user->status,
                    'created_at' => $user->created_at?->toIso8601String(),
                ];
            })
            ->all();

        return [
            'summary' => [
                'total_users' => (int) ($summaryRow?->total_users ?? 0),
                'active_users' => (int) ($summaryRow?->active_users ?? 0),
                'inactive_users' => (int) ($summaryRow?->inactive_users ?? 0),
            ],
            'role_distribution' => $roleDistribution,
            'recent_users' => $recentUsers,
            'generated_at' => now()->toIso8601String(),
        ];
    }
}
