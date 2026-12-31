<?php
namespace Tests\Feature;
use App\Models\{BusinessDocument, BusinessImportMapping, Product, Store, User};
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
class BusinessManagementPresentationTest extends TestCase {
 use RefreshDatabase;
 public function test_lists_resolve_product_and_supplier_names_without_changing_saved_records(): void {
  $user=User::factory()->subscribed()->create();$store=Store::create(['name'=>'Management','slug'=>'management-test','user_id'=>$user->id]);$user->update(['current_store'=>$store->id]);
  $product=Product::create(['store_id'=>$store->id,'name'=>'Original product','price'=>'15.00']);
  BusinessImportMapping::create(['store_id'=>$store->id,'source_table'=>'ec_products','source_id'=>'987','target_table'=>'products','target_id'=>$product->id]);
  BusinessDocument::create(['store_id'=>$store->id,'type'=>'supplier','external_id'=>'42','payload'=>['company_name'=>'Original supplier']]);
  $purchase=BusinessDocument::create(['store_id'=>$store->id,'type'=>'purchase','external_id'=>'pur-1','payload'=>['product_id'=>'987','supplier_id'=>'42','total'=>'125.50','quantity'=>2]]);
  $stock=BusinessDocument::create(['store_id'=>$store->id,'type'=>'stock-movement','external_id'=>'move-1','payload'=>['product_id'=>$product->id,'native_product_id'=>true,'quantity'=>-2,'balance_after'=>0]]);
  $before=[$purchase->payload,$stock->payload];
  $this->actingAs($user)->get('/business/purchase')->assertInertia(fn($p)=>$p->where('documents.data.0.data.product_name','Original product')->where('documents.data.0.data.supplier_name','Original supplier')->where('documents.data.0.data.total','125.50'));
  $this->get('/business/stock-movement')->assertInertia(fn($p)=>$p->where('documents.data.0.data.product_name','Original product')->where('documents.data.0.data.quantity',-2)->where('documents.data.0.data.balance_after',0));
  $this->get('/business/purchase/'.$purchase->id)->assertInertia(fn($p)=>$p->where('document.data.product_name','Original product')->where('document.data.supplier_name','Original supplier')->where('document.data.total','125.50'));
  $this->get('/business/stock-movement/'.$stock->id)->assertInertia(fn($p)=>$p->where('document.data.product_name','Original product')->where('document.data.quantity',-2)->where('document.data.balance_after',0));
  $this->assertSame($before,[$purchase->fresh()->payload,$stock->fresh()->payload]);
 }
}
