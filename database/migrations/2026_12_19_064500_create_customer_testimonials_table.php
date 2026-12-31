<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use App\Services\BobbyTestimonials;
use App\Models\StoreSetting;

return new class extends Migration {
    public function up(): void
    {
        $id = DB::table('stores')->where('slug', 'bobby-suthars-store')->value('id');
        $rows = [];
        if ($id) {
            $options = BobbyTestimonials::settings(StoreSetting::getSettings($id,'heritage'));
            $names = ['Aanya Mehta','Ishita Rao','Meera Shah','Kavya Roy','Riya Kapoor'];
            foreach ($names as $i => $name) {
                $content = trim((string)$options['demo_quote_'.($i+1)]);
                if ($content !== '') {
                    $rows[] = ['store_id'=>$id,'name'=>$name,'content'=>$content,'rating'=>$i===3?4:5,
                        'sample'=>true,'enabled'=>true,'created_at'=>now(),'updated_at'=>now()];
                }
            }
        }
        Schema::create('customer_testimonials', function(Blueprint $t) {
            $t->id();
            $t->unsignedBigInteger('store_id');
            $t->string('name',100);
            $t->text('content');
            $t->unsignedTinyInteger('rating');
            $t->boolean('sample')->default(false);
            $t->boolean('enabled')->default(false);
            $t->timestamps();
            $t->index(['store_id','enabled']);
        });
        if ($rows) DB::table('customer_testimonials')->insert($rows);
    }
    public function down(): void { Schema::dropIfExists('customer_testimonials'); }
};
