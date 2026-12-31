<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {public function up():void{Schema::create('business_documents',function(Blueprint $t){$t->id();$t->unsignedBigInteger('store_id')->index();$t->string('type',60);$t->string('external_id',100);$t->longText('payload');$t->string('origin')->default('native');$t->unsignedBigInteger('created_by')->nullable();$t->timestamps();$t->unique(['store_id','type','external_id']);});Schema::create('business_document_audits',function(Blueprint $t){$t->id();$t->unsignedBigInteger('store_id')->index();$t->unsignedBigInteger('document_id');$t->unsignedBigInteger('user_id');$t->string('action');$t->longText('before')->nullable();$t->longText('after');$t->timestamps();});}public function down():void{Schema::dropIfExists('business_document_audits');Schema::dropIfExists('business_documents');}};
