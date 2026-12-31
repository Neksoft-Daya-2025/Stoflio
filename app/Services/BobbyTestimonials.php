<?php

namespace App\Services;

use App\Models\ProductReview;

final class BobbyTestimonials
{
    public const DEFAULTS = [
        'visible' => true,
        'heading' => 'Customer testimonials',
        'show_demo_when_no_reviews' => true,
        'auto_play' => true,
        'demo_quote_1' => 'The skirt had just the right flare for the sangeet. I could dance all evening without having to adjust it.',
        'demo_quote_2' => 'I wore the kurta set to a family lunch. The embroidery on the cuffs was my favourite detail.',
        'demo_quote_3' => 'The dupatta caught the evening light beautifully. I kept the jewellery simple and let the outfit do the rest.',
        'demo_quote_4' => 'I wanted something light for an outdoor mehendi. The fabric felt airy even in the afternoon sun.',
        'demo_quote_5' => 'I paired the blouse with a sari for a second celebration. It felt like a completely different look.',
    ];

    public static function editor(array $settings): array
    {
        $settings['homepage_section_order'] = array_values(array_unique([
            ...$settings['homepage_section_order'], 'customer_testimonials',
        ]));
        $settings['customer_testimonials'] = self::settings($settings);
        return $settings;
    }

    public static function settings(array $content): array
    {
        return array_replace(self::DEFAULTS, array_intersect_key(
            (array) ($content['customer_testimonials'] ?? []), self::DEFAULTS
        ));
    }

    public static function slides(int $storeId, array $options)
    {
        $reviews = ProductReview::query()->where('store_id', $storeId)
            ->where('is_approved', true)->whereBetween('rating', [1, 5])
            ->whereRaw("TRIM(content) <> ''")
            ->whereHas('product', fn ($q) => $q->where('store_id', $storeId)->where('is_active', true))
            ->with('product:id,name')->latest()->limit(6)->get(['content', 'rating', 'product_id']);

        $entries = \Illuminate\Support\Facades\DB::table('customer_testimonials')
            ->where('store_id', $storeId)->where('enabled', true)
            ->orderBy('id')->get()->each(function ($entry) {
                $entry->demo = (bool)$entry->sample;
                $entry->initials = collect(preg_split('/\s+/u', trim($entry->name)))
                    ->take(2)->map(fn($part) => mb_strtoupper(mb_substr($part,0,1)))->implode('');
            });
        $published = $entries->reject(fn($entry) => $entry->demo)->reverse()->values();
        if ($published->isNotEmpty()) return $published;
        if ($reviews->isNotEmpty() || !$options['show_demo_when_no_reviews']) return $reviews;
        return $entries->values();
    }
}
