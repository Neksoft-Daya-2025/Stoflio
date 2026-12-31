<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;

class MarketplaceSetting extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['enabled' => 'boolean', 'replace_homepage' => 'boolean', 'require_product_approval' => 'boolean', 'hero_slides' => 'array'];

    protected $attributes = ['enabled' => false, 'replace_homepage' => false, 'require_product_approval' => true, 'name' => 'Stoflio', 'currency' => 'EUR', 'announcement' => 'Discover independent stores. Shop directly with the seller.', 'hero_heading' => 'Small brands. Big finds.', 'hero_description' => 'Discover thoughtfully made products and the independent stores behind them.', 'hero_image' => '/marketplace-assets/editorial-hero.webp', 'hero_button' => 'Explore the marketplace'];

    public static function current(): self
    {
        return Schema::hasTable('marketplace_settings') ? (static::find(1) ?? new static) : new static;
    }

    public function publicData(): array
    {
        return $this->only(['name', 'currency', 'announcement', 'hero_heading', 'hero_description', 'hero_image', 'hero_button', 'hero_category', 'hero_slides']);
    }
}
