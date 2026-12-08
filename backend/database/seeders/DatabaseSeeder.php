<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed only foundational system roles and permissions. No sample users or dummy records are created.
     */
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            AdmissionPermissionSeeder::class,
            FacultyPermissionSeeder::class,
        ]);
    }
}
