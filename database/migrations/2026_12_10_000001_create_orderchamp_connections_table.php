<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('orderchamp_connections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('store_id')->constrained()->cascadeOnDelete();
            $table->string('mode', 20);
            $table->text('access_token')->nullable();
            $table->string('channel_id')->nullable();
            $table->string('account_name')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
            $table->unique(['store_id', 'mode']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orderchamp_connections');
    }
};
