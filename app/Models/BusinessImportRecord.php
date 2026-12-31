<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class BusinessImportRecord extends Model {protected $guarded=['id'];protected $casts=['payload'=>'encrypted:array'];protected $hidden=['payload'];}
