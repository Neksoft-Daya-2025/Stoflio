<?php
namespace Tests\Feature;
use App\Models\{BusinessDocument, BusinessImportMapping, Order, Store, User};
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
class SalesInvoiceLinkTest extends TestCase {
 use RefreshDatabase;
 public function test_invoice_links_resolve_native_and_imported_orders_without_cross_store_matches(): void {
  $user=User::factory()->subscribed()->create();
  $store=Store::create(['user_id'=>$user->id,'name'=>'Invoice Links','slug'=>'invoice-links','theme'=>'default','is_active'=>true]);
  $other=Store::create(['user_id'=>$user->id,'name'=>'Other','slug'=>'other-invoices','theme'=>'default','is_active'=>true]);
  $data=['store_id'=>$store->id,'order_number'=>'TEST-LINK','customer_first_name'=>'Test','customer_last_name'=>'Customer','customer_email'=>'test@example.com','subtotal'=>'10.00','total_amount'=>'10.00','payment_method'=>'cash'];
  foreach(['shipping','billing'] as $prefix)foreach(['address','city','state','postal_code','country'] as $field)$data[$prefix.'_'.$field]='Test';
  $order=Order::create($data);
  BusinessDocument::create(['store_id'=>$other->id,'type'=>'invoice','external_id'=>'other','payload'=>['native_order_id'=>true,'reference_id'=>$order->id]]);
  $this->assertNull(BusinessDocument::forOrder($order));
  $native=BusinessDocument::create(['store_id'=>$store->id,'type'=>'invoice','external_id'=>'native','payload'=>['native_order_id'=>true,'reference_id'=>$order->id]]);
  $this->assertSame($native->id,BusinessDocument::forOrder($order)->id);
  $native->delete();
  $imported=BusinessDocument::create(['store_id'=>$store->id,'type'=>'invoice','external_id'=>'legacy','payload'=>['reference_id'=>'9876']]);
  $this->assertNull(BusinessDocument::forOrder($order));
  BusinessImportMapping::create(['store_id'=>$store->id,'source_table'=>'ec_orders','source_id'=>'9876','target_table'=>'orders','target_id'=>$order->id]);
  $this->assertSame($imported->id,BusinessDocument::forOrder($order)->id);
 }
}
