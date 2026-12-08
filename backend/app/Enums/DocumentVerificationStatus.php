<?php

namespace App\Enums;

enum DocumentVerificationStatus: string
{
    case PENDING = 'Pending';
    case VERIFIED = 'Verified';
    case REJECTED = 'Rejected';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(static fn (self $status): string => $status->value, self::cases());
    }
}
