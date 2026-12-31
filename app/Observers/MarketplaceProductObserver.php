<?php

namespace App\Observers;

use App\Models\MarketplaceListing;
use App\Models\MarketplaceSetting;
use App\Models\Product;
use Illuminate\Support\Facades\Schema;

class MarketplaceProductObserver
{
    public function updated(Product $product): void
    {
        if (! $product->wasChanged(['name', 'description', 'cover_image', 'images', 'video_url']) || ! Schema::hasTable('marketplace_listings') || ! MarketplaceSetting::current()->require_product_approval) {
            return;
        }
        MarketplaceListing::where('product_id', $product->id)->where('status', 'approved')->update(['status' => 'pending', 'reviewed_by' => null, 'reviewed_at' => null, 'review_note' => 'Product content changed; review required.']);
    }
}
