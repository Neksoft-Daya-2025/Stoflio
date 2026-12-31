<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class BusinessDocumentAudit extends Model {protected $guarded=['id'];protected $casts=['before'=>'encrypted:array','after'=>'encrypted:array'];protected $hidden=['before','after'];}
