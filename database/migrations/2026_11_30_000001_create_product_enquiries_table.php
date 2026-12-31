<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up(): void { Schema::create('product_enquiries',function(Blueprint $t){$t->id();$t->unsignedBigInteger('store_id')->index();$t->unsignedBigInteger('product_id');$t->string('product_name');$t->string('product_url',2048);$t->json('selected_options');$t->string('name',120);$t->string('email');$t->string('phone',50)->nullable();$t->string('company',160)->nullable();$t->text('message')->nullable();$t->string('recipient');$t->timestamp('email_sent_at')->nullable();$t->string('email_status')->default('pending');$t->timestamps();$t->index(['store_id','created_at']);}); }
 public function down(): void { Schema::dropIfExists('product_enquiries'); }
};
