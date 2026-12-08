<?php

namespace App\Policies;

use App\Enums\FacultyPermission;
use App\Enums\UserRole;
use App\Models\FacultyProfile;
use App\Models\User;

class FacultyProfilePolicy
{
    public function viewAny(User $actor): bool
    {
        return $actor->can(FacultyPermission::VIEW->value);
    }

    public function view(User $actor, FacultyProfile $faculty): bool
    {
        if (! $actor->can(FacultyPermission::VIEW->value)) {
            return false;
        }

        return $this->canAccessFacultyScope($actor, $faculty);
    }

    public function create(User $actor): bool
    {
        return $actor->can(FacultyPermission::CREATE->value);
    }

    public function update(User $actor, FacultyProfile $faculty): bool
    {
        return $actor->can(FacultyPermission::UPDATE->value);
    }

    public function updateStatus(User $actor, FacultyProfile $faculty): bool
    {
        return $actor->can(FacultyPermission::STATUS->value);
    }

    public function assignDepartment(User $actor, FacultyProfile $faculty): bool
    {
        return $actor->can(FacultyPermission::DEPARTMENTS_ASSIGN->value);
    }

    public function assignSubject(User $actor, FacultyProfile $faculty): bool
    {
        return $actor->can(FacultyPermission::SUBJECTS_ASSIGN->value);
    }

    public function viewAttendance(User $actor, FacultyProfile $faculty): bool
    {
        if (! $actor->can(FacultyPermission::ATTENDANCE_VIEW->value)) {
            return false;
        }

        return $this->canAccessFacultyScope($actor, $faculty);
    }

    public function recordAttendance(User $actor, FacultyProfile $faculty): bool
    {
        return $actor->can(FacultyPermission::ATTENDANCE_RECORD->value);
    }

    private function canAccessFacultyScope(User $actor, FacultyProfile $faculty): bool
    {
        if ($actor->hasAnyRole([
            UserRole::SUPER_ADMIN->value,
            UserRole::PRINCIPAL_DIRECTOR->value,
        ])) {
            return true;
        }

        if ($actor->hasRole(UserRole::HOD->value)) {
            return $faculty->departmentAssignments()
                ->where('is_active', true)
                ->whereHas('department', static function ($deptQuery) use ($actor): void {
                    $deptQuery->where('hod_user_id', $actor->id);
                })
                ->exists();
        }

        return false;
    }
}
