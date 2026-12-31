<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class BusinessImportBatch extends Model {protected $guarded=['id'];protected $casts=['manifest'=>'array','reconciliation'=>'array','captured_at'=>'datetime'];}
