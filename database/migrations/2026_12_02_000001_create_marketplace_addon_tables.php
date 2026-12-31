<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('marketplace_settings', function (Blueprint $t) {
            $t->id();
            $t->boolean('enabled')->default(false);
            $t->boolean('replace_homepage')->default(false);
            $t->boolean('require_product_approval')->default(true);
            $t->string('name')->default('Stoflio');
            $t->string('currency', 3)->default('EUR');
            $t->string('announcement')->default('Discover independent stores. Shop directly with the seller.');
            $t->string('hero_heading')->default('Small brands. Big finds.');
            $t->text('hero_description')->nullable();
            $t->string('hero_image', 2048)->nullable();
            $t->string('hero_button')->default('Explore the marketplace');
            $t->string('hero_category')->nullable();
            $t->timestamps();
        });
        Schema::create('marketplace_sellers', function (Blueprint $t) {
            $t->id();
            $t->foreignId('store_id')->unique()->constrained()->cascadeOnDelete();
            $t->string('status', 20)->default('pending')->index();
            $t->text('bio')->nullable();
            $t->text('review_note')->nullable();
            $t->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamp('reviewed_at')->nullable();
            $t->timestamps();
        });
        Schema::create('marketplace_categories', function (Blueprint $t) {
            $t->id();
            $t->string('name', 100);
            $t->string('slug', 120)->unique();
            $t->string('image', 2048)->nullable();
            $t->boolean('is_active')->default(true);
            $t->unsignedInteger('position')->default(0);
            $t->timestamps();
        });
        Schema::create('marketplace_listings', function (Blueprint $t) {
            $t->id();
            $t->foreignId('seller_id')->constrained('marketplace_sellers')->cascadeOnDelete();
            $t->foreignId('store_id')->constrained()->cascadeOnDelete();
            $t->foreignId('product_id')->unique()->constrained()->cascadeOnDelete();
            $t->foreignId('category_id')->nullable()->constrained('marketplace_categories')->nullOnDelete();
            $t->string('status', 20)->default('pending');
            $t->boolean('is_featured')->default(false);
            $t->text('review_note')->nullable();
            $t->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamp('reviewed_at')->nullable();
            $t->timestamps();
            $t->index(['seller_id', 'status']);
            $t->index(['status', 'category_id']);
        });
        Schema::create('marketplace_audits', function (Blueprint $t) {
            $t->id();
            $t->foreignId('actor_id')->nullable()->constrained('users')->nullOnDelete();
            $t->string('action', 80);
            $t->string('subject', 100);
            $t->json('changes');
            $t->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['marketplace_audits', 'marketplace_listings', 'marketplace_categories', 'marketplace_sellers', 'marketplace_settings'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
