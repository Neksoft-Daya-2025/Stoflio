<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->json('homepage_sections')->nullable();
        });
        $id = DB::table('stores')->where('slug', 'bobby-suthars-store')->value('id');
        if (!$id) return;
        DB::transaction(function () use ($id) {
            foreach ([439,437,436,435,16] as $i => $productId) {
                DB::table('products')->where('store_id', $id)->where('id', $productId)->update([
                    'homepage_sections' => json_encode(['arrivals'=>$i<4,'best'=>$i<4,'edit'=>$i===4,'position'=>100]),
                ]);
            }
        });
    }
    public function down(): void
    {
        Schema::table('products', fn(Blueprint $table) => $table->dropColumn('homepage_sections'));
    }
};
