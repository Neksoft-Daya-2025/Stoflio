<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up():void {
  Schema::create('business_import_batches',function(Blueprint $t){$t->id();$t->unsignedBigInteger('store_id')->index();$t->string('source');$t->string('snapshot_hash',64);$t->string('status')->default('archived');$t->timestamp('captured_at')->nullable();$t->json('manifest');$t->json('reconciliation')->nullable();$t->timestamps();$t->unique(['store_id','snapshot_hash']);});
  Schema::create('business_import_records',function(Blueprint $t){$t->id();$t->unsignedBigInteger('store_id')->index();$t->foreignId('batch_id')->constrained('business_import_batches');$t->string('source_table',100);$t->string('source_id',100);$t->longText('payload');$t->timestamps();$t->unique(['batch_id','source_table','source_id'],'business_import_record_source_unique');});
  Schema::create('business_import_mappings',function(Blueprint $t){$t->id();$t->unsignedBigInteger('store_id')->index();$t->string('source_table',100);$t->string('source_id',100);$t->string('target_table',100);$t->unsignedBigInteger('target_id');$t->timestamps();$t->unique(['store_id','source_table','source_id'],'business_import_mapping_source_unique');});
  Schema::table('customers',function(Blueprint $t){$t->string('email')->nullable()->change();});
  Schema::table('order_items',function(Blueprint $t){$t->unsignedBigInteger('product_id')->nullable()->change();});
  Schema::table('pos_transaction_items',function(Blueprint $t){$t->unsignedBigInteger('product_id')->nullable()->change();});
  Schema::table('pos_transactions',function(Blueprint $t){$t->foreignId('source_order_id')->nullable()->constrained('orders')->nullOnDelete();});
 }
 public function down():void {
  // Historical records can legitimately lack emails or deleted-product references.
  Schema::table('pos_transactions',function(Blueprint $t){$t->dropConstrainedForeignId('source_order_id');});
  Schema::dropIfExists('business_import_mappings');Schema::dropIfExists('business_import_records');Schema::dropIfExists('business_import_batches');
 }
};
