<?php

namespace App\Enums;

enum FacultyAttendanceStatus: string
{
    case PRESENT = 'Present';
    case ABSENT = 'Absent';
    case HALF_DAY = 'Half Day';
    case LEAVE = 'Leave';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(static fn (self $status): string => $status->value, self::cases());
    }
}
