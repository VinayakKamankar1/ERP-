<?php

namespace App\Enums;

enum AdmissionPermission: string
{
    case VIEW = 'admissions.view';
    case CREATE = 'admissions.create';
    case UPDATE = 'admissions.update';
    case SUBMIT = 'admissions.submit';
    case REVIEW = 'admissions.review';
    case DOCUMENTS_UPLOAD = 'admissions.documents.upload';
    case DOCUMENTS_VERIFY = 'admissions.documents.verify';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(static fn (self $perm): string => $perm->value, self::cases());
    }
}
