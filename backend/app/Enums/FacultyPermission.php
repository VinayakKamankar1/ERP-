<?php

namespace App\Enums;

enum FacultyPermission: string
{
    case VIEW = 'faculty.view';
    case CREATE = 'faculty.create';
    case UPDATE = 'faculty.update';
    case STATUS = 'faculty.status';
    case DEPARTMENTS_ASSIGN = 'faculty.departments.assign';
    case SUBJECTS_ASSIGN = 'faculty.subjects.assign';
    case ATTENDANCE_VIEW = 'faculty.attendance.view';
    case ATTENDANCE_RECORD = 'faculty.attendance.record';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(static fn (self $perm): string => $perm->value, self::cases());
    }
}
