<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BusinessCustomerProfile extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['consented_at' => 'datetime'];
}
