<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up():void {Schema::table('customer_testimonials',fn(Blueprint $t)=>$t->mediumText('outfit_extra')->nullable());}
 public function down():void {Schema::table('customer_testimonials',fn(Blueprint $t)=>$t->dropColumn('outfit_extra'));}
};
