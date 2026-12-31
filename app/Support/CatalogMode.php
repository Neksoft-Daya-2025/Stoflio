<?php

namespace App\Support;

class CatalogMode
{
    /** Remove monetary values from public payloads, including JSON variant options. */
    public static function redact(mixed $value): mixed
    {
        if ($value instanceof \Illuminate\Contracts\Support\Arrayable) {
            $value = $value->toArray();
        }
        if (is_object($value)) {
            $value = (array) $value;
        }
        if (!is_array($value)) {
            return $value;
        }
        foreach ($value as $key => $item) {
            // Pagination totals count records; they are not monetary amounts.
            if ($key === 'pagination') continue;
            if (preg_match('/^(?:(?:sale|original|unit|compare_at|cost|min|max|base|additional|discounted)_)?price$|^(?:subtotal|total|total_amount|discount_amount|tax_amount|shipping_cost)$/i', (string) $key)) {
                $value[$key] = $key === 'sale_price' ? null : 0;
            } elseif (is_string($item) && in_array($key, ['variants', 'variant_options'], true)) {
                $decoded = json_decode($item, true);
                $value[$key] = is_array($decoded) ? json_encode(self::redact($decoded)) : $item;
            } else {
                $value[$key] = self::redact($item);
            }
        }
        return $value;
    }

    public static function blocks(string $path): bool
    {
        return (bool) preg_match('~(?:^|/)(?:cart(?:/|$)|checkout(?:/|$)|(?:customer-order|order|my-order)/place(?:/|$)|api/coupon(?:/|$)|(?:coingate|tap)/payment(?:/|$))~', $path);
    }
}
