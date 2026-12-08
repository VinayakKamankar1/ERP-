<?php

namespace App\Enums;

enum UserRole: string
{
    case SUPER_ADMIN = 'Super Admin';
    case PRINCIPAL_DIRECTOR = 'Principal / Director';
    case HOD = 'HOD';
    case ACCOUNTANT = 'Accountant';
    case CASHIER = 'Cashier';
    case TEACHER_FACULTY = 'Teacher / Faculty';
    case EXAM_CONTROLLER = 'Exam Controller';
    case STUDENT = 'Student';
    case HR_STAFF_MANAGER = 'HR / Staff Manager';

    /**
     * Return all nine sanctioned role names.
     *
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(static fn (self $role): string => $role->value, self::cases());
    }

    /**
     * Return the eight college role names managed under User Management and Dashboard Statistics.
     *
     * @return list<string>
     */
    public static function manageableValues(): array
    {
        return array_values(array_filter(
            self::values(),
            static fn (string $role): bool => $role !== self::SUPER_ADMIN->value,
        ));
    }
}
