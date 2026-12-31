<?php

namespace App\Providers;

use App\Models\Product;
use App\Observers\MarketplaceProductObserver;
use Illuminate\Support\ServiceProvider;

class MarketplaceServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        Product::observe(MarketplaceProductObserver::class);
    }
}
