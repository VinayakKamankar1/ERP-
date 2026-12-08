<?php

namespace Database\Seeders;

use App\Enums\AdmissionPermission;
use App\Enums\UserRole;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class AdmissionPermissionSeeder extends Seeder
{
    /**
     * Seed Spatie permissions for Admissions Management and assign them to authorized roles.
     */
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        DB::transaction(function (): void {
            foreach (AdmissionPermission::values() as $permissionName) {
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
                $superAdmin->givePermissionTo(AdmissionPermission::values());
            }

            $principal = Role::query()
                ->where('name', UserRole::PRINCIPAL_DIRECTOR->value)
                ->where('guard_name', 'web')
                ->first();

            if ($principal !== null) {
                $principal->givePermissionTo([
                    AdmissionPermission::VIEW->value,
                    AdmissionPermission::REVIEW->value,
                    AdmissionPermission::DOCUMENTS_VERIFY->value,
                ]);
            }
        });

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
