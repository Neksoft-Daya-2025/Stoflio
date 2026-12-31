<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::table('newsletter_subscriptions', function (Blueprint $table) {
            $table->string('phone', 20)->nullable();
            $table->date('birth_date')->nullable();
            $table->timestamp('email_consented_at')->nullable();
            $table->timestamp('sms_consented_at')->nullable();
            $table->unsignedBigInteger('welcome_coupon_id')->nullable()->index();
        });
    }
    public function down(): void {
        Schema::table('newsletter_subscriptions', function (Blueprint $table) {
            $table->dropIndex(['welcome_coupon_id']);
            $table->dropColumn(['phone', 'birth_date', 'email_consented_at', 'sms_consented_at', 'welcome_coupon_id']);
        });
    }
};
