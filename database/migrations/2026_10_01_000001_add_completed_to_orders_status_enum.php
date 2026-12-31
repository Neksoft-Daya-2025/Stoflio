<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (DB::getDriverName() === 'mysql' && Schema::hasTable('orders') && Schema::hasColumn('orders', 'status')) {
            DB::statement("ALTER TABLE `orders` MODIFY COLUMN `status` ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'completed', 'cancelled', 'refunded') NOT NULL DEFAULT 'pending'");
        }
        if (DB::getDriverName() === 'sqlite' && Schema::hasTable('orders') && Schema::hasColumn('orders', 'status')) {
            Schema::table('orders', fn (Blueprint $table) => $table->enum('status', ['pending','confirmed','processing','shipped','delivered','completed','cancelled','refunded'])->default('pending')->change());
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (DB::getDriverName() === 'mysql' && Schema::hasTable('orders') && Schema::hasColumn('orders', 'status')) {
            DB::statement("ALTER TABLE `orders` MODIFY COLUMN `status` ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded') NOT NULL DEFAULT 'pending'");
        }
        if (DB::getDriverName() === 'sqlite' && Schema::hasTable('orders') && Schema::hasColumn('orders', 'status')) {
            Schema::table('orders', fn (Blueprint $table) => $table->enum('status', ['pending','confirmed','processing','shipped','delivered','cancelled','refunded'])->default('pending')->change());
        }
    }
};

