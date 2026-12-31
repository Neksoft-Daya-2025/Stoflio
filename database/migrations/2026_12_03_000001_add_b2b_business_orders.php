<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('business_customer_profiles', function (Blueprint $t) {
            $t->id();
            $t->foreignId('customer_id')->unique()->constrained()->cascadeOnDelete();
            $t->string('company', 160);
            $t->string('kvk', 8);
            $t->string('vat', 24);
            $t->timestamp('consented_at');
            $t->timestamps();
        });
        Schema::create('b2b_orders', function (Blueprint $t) {
            $t->id();
            $t->uuid('reference')->unique();
            $t->foreignId('store_id')->constrained()->cascadeOnDelete();
            $t->foreignId('customer_id')->constrained()->restrictOnDelete();
            $t->uuid('request_key');
            $t->string('status', 20)->default('pending');
            $t->json('business');
            $t->json('delivery');
            $t->json('items');
            $t->text('notes')->nullable();
            $t->timestamps();
            $t->unique(['store_id', 'customer_id', 'request_key']);
            $t->index(['store_id', 'status']);
        });
        $store = DB::table('stores')->where('slug', 'vicky-fashion')->first();
        if ($store) {
            foreach (['b2b_enabled' => 'true', 'b2b_whatsapp_phone' => '+31652381406'] as $key => $value) {
                if (! DB::table('store_configurations')->where('store_id', $store->id)->where('key', $key)->exists()) {
                    DB::table('store_configurations')->insert(['store_id' => $store->id, 'key' => $key, 'value' => $value, 'created_at' => now(), 'updated_at' => now()]);
                }
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('b2b_orders');
        Schema::dropIfExists('business_customer_profiles');
    }
};
