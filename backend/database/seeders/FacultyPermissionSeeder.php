<?php

namespace Database\Seeders;

use App\Enums\FacultyPermission;
use App\Enums\UserRole;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class FacultyPermissionSeeder extends Seeder
{
    /**
     * Seed Spatie permissions for Faculty Management and assign them to authorized roles.
     */
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        DB::transaction(function (): void {
            foreach (FacultyPermission::values() as $permissionName) {
                Permission::firstOrCreate([
                    'name' => $permissionName,
                    'guard_name' => 'web',
                ]);
            }

            $superAdmin = Role::query()
                ->where('name', UserRole::SUPER_ADMIN->value)
                ->where('guard_name', 'web')
                ->first();

            if ($superAdmin !== null) {
                $superAdmin->givePermissionTo(FacultyPermission::values());
            }

            $principal = Role::query()
                ->where('name', UserRole::PRINCIPAL_DIRECTOR->value)
                ->where('guard_name', 'web')
                ->first();

            if ($principal !== null) {
                $principal->givePermissionTo(FacultyPermission::values());
            }

            $hod = Role::query()
                ->where('name', UserRole::HOD->value)
                ->where('guard_name', 'web')
                ->first();

            if ($hod !== null) {
                $hod->givePermissionTo([
                    FacultyPermission::VIEW->value,
                    FacultyPermission::ATTENDANCE_VIEW->value,
                ]);
            }
        });

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
