<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MarketplaceSeller extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['reviewed_at' => 'datetime'];

    public function store()
    {
        return $this->belongsTo(Store::class);
    }

    public function listings()
    {
        return $this->hasMany(MarketplaceListing::class, 'seller_id');
    }
}
