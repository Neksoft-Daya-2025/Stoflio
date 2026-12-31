<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('marketplace_settings', fn (Blueprint $t) => $t->json('hero_slides')->nullable());
    }

    public function down(): void
    {
        Schema::table('marketplace_settings', fn (Blueprint $t) => $t->dropColumn('hero_slides'));
    }
};
