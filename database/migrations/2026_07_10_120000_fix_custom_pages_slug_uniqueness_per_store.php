<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Change slug unique index from global to per-store (slug + store_id).
     */
    public function up(): void
    {
        if (!Schema::hasTable('custom_pages')) {
            return;
        }

        Schema::table('custom_pages', function (Blueprint $table) {
            // Drop the global unique index on slug
            if (Schema::hasIndex('custom_pages', 'custom_pages_slug_unique')) {
                $table->dropUnique('custom_pages_slug_unique');
            }

            // Add composite unique index: slug + store_id
            // This allows same slug across different stores (e.g., both Store A and Store B can have "about-us")
            if (!Schema::hasIndex('custom_pages', 'custom_pages_slug_store_id_unique')) {
                $table->unique(['slug', 'store_id']);
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (!Schema::hasTable('custom_pages')) {
            return;
        }

        // Check for duplicate slugs across stores before restoring global unique index
        $hasDuplicateSlugs = DB::table('custom_pages')
            ->select('slug')
            ->groupBy('slug')
            ->havingRaw('COUNT(*) > 1')
            ->exists();

        if ($hasDuplicateSlugs) {
            throw new RuntimeException(
                'Cannot restore the global custom_pages slug unique index because duplicate slugs now exist across stores.'
            );
        }

        Schema::table('custom_pages', function (Blueprint $table) {
            if (!Schema::hasIndex('custom_pages', 'custom_pages_slug_unique')) {
                $table->unique('slug');
            }

            if (Schema::hasIndex('custom_pages', 'custom_pages_slug_store_id_unique')) {
                $table->dropUnique('custom_pages_slug_store_id_unique');
            }
        });
    }
};
