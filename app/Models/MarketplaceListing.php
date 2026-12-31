<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MarketplaceListing extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['is_featured' => 'boolean', 'reviewed_at' => 'datetime'];

    public function seller()
    {
        return $this->belongsTo(MarketplaceSeller::class);
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function category()
    {
        return $this->belongsTo(MarketplaceCategory::class);
    }
}
