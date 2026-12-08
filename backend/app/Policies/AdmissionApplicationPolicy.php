<?php

namespace App\Policies;

use App\Enums\AdmissionPermission;
use App\Models\AdmissionApplication;
use App\Models\User;

class AdmissionApplicationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can(AdmissionPermission::VIEW->value);
    }

    public function view(User $user, AdmissionApplication $application): bool
    {
        return $user->can(AdmissionPermission::VIEW->value);
    }

    public function create(User $user): bool
    {
        return $user->can(AdmissionPermission::CREATE->value);
    }

    public function update(User $user, AdmissionApplication $application): bool
    {
        return $user->can(AdmissionPermission::UPDATE->value);
    }

    public function submit(User $user, AdmissionApplication $application): bool
    {
        return $user->can(AdmissionPermission::SUBMIT->value);
    }

    public function review(User $user, AdmissionApplication $application): bool
    {
        return $user->can(AdmissionPermission::REVIEW->value);
    }

    public function uploadDocument(User $user, AdmissionApplication $application): bool
    {
        return $user->can(AdmissionPermission::DOCUMENTS_UPLOAD->value);
    }

    public function verifyDocument(User $user, AdmissionApplication $application): bool
    {
        return $user->can(AdmissionPermission::DOCUMENTS_VERIFY->value);
    }
}
