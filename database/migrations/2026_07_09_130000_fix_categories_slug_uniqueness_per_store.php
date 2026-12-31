<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (!Schema::hasTable('categories')) {
            return;
        }

        Schema::table('categories', function (Blueprint $table) {
            if (Schema::hasIndex('categories', 'categories_slug_unique')) {
                $table->dropUnique('categories_slug_unique');
            }

            if (!Schema::hasIndex('categories', 'categories_slug_store_id_unique')) {
                $table->unique(['slug', 'store_id']);
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (!Schema::hasTable('categories')) {
            return;
        }

        $hasDuplicateSlugs = DB::table('categories')
            ->select('slug')
            ->groupBy('slug')
            ->havingRaw('COUNT(*) > 1')
            ->exists();

        if ($hasDuplicateSlugs) {
            throw new RuntimeException(
                'Cannot restore the global categories slug unique index because duplicate slugs now exist across stores.'
            );
        }

        Schema::table('categories', function (Blueprint $table) {
            if (!Schema::hasIndex('categories', 'categories_slug_unique')) {
                $table->unique('slug');
            }

            if (Schema::hasIndex('categories', 'categories_slug_store_id_unique')) {
                $table->dropUnique('categories_slug_store_id_unique');
            }
        });
    }
};
