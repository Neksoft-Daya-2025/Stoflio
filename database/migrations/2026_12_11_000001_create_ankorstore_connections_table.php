<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ankorstore_connections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('store_id')->constrained()->cascadeOnDelete();
            $table->string('environment', 20);
            $table->text('client_id')->nullable();
            $table->text('client_secret')->nullable();
            $table->string('account_id')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
            $table->unique(['store_id', 'environment']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ankorstore_connections');
    }
};
