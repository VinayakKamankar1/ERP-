<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\User;

class UserPolicy
{
    public function viewAny(User $actor): bool
    {
        return $actor->hasRole(UserRole::SUPER_ADMIN->value);
    }

    public function view(User $actor, User $target): bool
    {
        return $actor->hasRole(UserRole::SUPER_ADMIN->value)
            && ! $target->hasRole(UserRole::SUPER_ADMIN->value);
    }

    public function create(User $actor): bool
    {
        return $actor->hasRole(UserRole::SUPER_ADMIN->value);
    }

    public function update(User $actor, User $target): bool
    {
        return $actor->hasRole(UserRole::SUPER_ADMIN->value)
            && ! $target->hasRole(UserRole::SUPER_ADMIN->value);
    }

    public function updateStatus(User $actor, User $target): bool
    {
        return $actor->hasRole(UserRole::SUPER_ADMIN->value)
            && ! $target->hasRole(UserRole::SUPER_ADMIN->value);
    }

    public function resetPassword(User $actor, User $target): bool
    {
        return $actor->hasRole(UserRole::SUPER_ADMIN->value)
            && ! $target->hasRole(UserRole::SUPER_ADMIN->value);
    }
}
