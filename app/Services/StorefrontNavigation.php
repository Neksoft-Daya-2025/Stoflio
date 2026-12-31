<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Store;

class StorefrontNavigation
{
    public static function categories(Store $store, bool $includeNested = false): array
    {
        $catalog = $store->enable_custom_domain || $store->enable_custom_subdomain
            ? '/product-list'
            : route('store.products', ['storeSlug' => $store->slug]);

        return Category::where('store_id', $store->id)
            ->where('is_active', true)
            ->when(!$includeNested, fn ($query) => $query->whereNull('parent_id'))
            ->orderBy('sort_order')->orderBy('name')->limit(12)
            ->get(['id', 'name', 'slug'])
            ->map(fn ($category) => [
                'id' => $category->id, 'name' => $category->name, 'slug' => $category->slug,
                'href' => $catalog.'?category='.$category->id,
            ])->all();
    }
}
