<?php

namespace App\Enums;

enum AdmissionDocumentType: string
{
    case PHOTOGRAPH = 'Photograph';
    case IDENTITY_PROOF = 'Identity Proof';
    case BIRTH_CERTIFICATE = 'Birth Certificate';
    case MARKSHEET_10TH = '10th Marksheet';
    case MARKSHEET_12TH = '12th Marksheet';
    case TRANSFER_CERTIFICATE = 'Transfer Certificate';
    case MIGRATION_CERTIFICATE = 'Migration Certificate';
    case CATEGORY_CERTIFICATE = 'Category Certificate';
    case INCOME_CERTIFICATE = 'Income Certificate';
    case OTHER = 'Other';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(static fn (self $type): string => $type->value, self::cases());
    }
}
