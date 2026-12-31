<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class ProductEnquiry extends Model {
 protected $guarded=['id'];
 protected $casts=['selected_options'=>'array','email_sent_at'=>'datetime'];
}
