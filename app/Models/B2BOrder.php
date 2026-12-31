<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class B2BOrder extends Model
{
    protected $table = 'b2b_orders';

    protected $guarded = ['id'];

    protected $casts = ['business' => 'array', 'delivery' => 'array', 'items' => 'array'];
}
