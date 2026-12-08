<?php

namespace App\Enums;

enum AdmissionStatus: string
{
    case DRAFT = 'Draft';
    case SUBMITTED = 'Submitted';
    case UNDER_REVIEW = 'Under Review';
    case DOCUMENTS_PENDING = 'Documents Pending';
    case APPROVED = 'Approved';
    case REJECTED = 'Rejected';
    case ENROLLED = 'Enrolled';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(static fn (self $status): string => $status->value, self::cases());
    }

    /**
     * Valid next statuses for a given current status.
     *
     * @return list<self>
     */
    public function allowedNext(): array
    {
        return match ($this) {
            self::DRAFT => [self::SUBMITTED],
            self::SUBMITTED => [self::UNDER_REVIEW, self::DOCUMENTS_PENDING, self::APPROVED, self::REJECTED],
            self::UNDER_REVIEW => [self::DOCUMENTS_PENDING, self::APPROVED, self::REJECTED],
            self::DOCUMENTS_PENDING => [self::UNDER_REVIEW, self::APPROVED, self::REJECTED],
            self::APPROVED => [self::ENROLLED, self::REJECTED],
            self::REJECTED => [],
            self::ENROLLED => [],
        };
    }

    public function canTransitionTo(self $next): bool
    {
        return in_array($next, $this->allowedNext(), true);
    }
}
