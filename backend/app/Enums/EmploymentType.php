<?php

namespace App\Enums;

enum EmploymentType: string
{
    case PERMANENT = 'Permanent';
    case CONTRACT = 'Contract';
    case VISITING = 'Visiting';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(static fn (self $type): string => $type->value, self::cases());
    }
}
