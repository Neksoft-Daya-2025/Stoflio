<?php
namespace App\Http\Controllers;
use App\Models\{Store,BusinessImportBatch,BusinessImportRecord,BusinessImportMapping};
use Illuminate\Http\Request;
use Inertia\Inertia;
class BusinessRecordController extends Controller {
 private const TABLES=[
  'ec_invoices'=>'Invoices','ec_invoice_items'=>'Invoice items','payments'=>'Order payments','ec_orders'=>'Orders','ec_order_product'=>'Order items','ec_order_histories'=>'Order history','ec_order_returns'=>'Customer returns','ec_order_return_items'=>'Customer return items','ec_shipments'=>'Shipments',
  'ec_customers'=>'Customers','ec_customer_addresses'=>'Customer addresses','mp_stores'=>'Vendor stores','mp_vendor_info'=>'Vendor profiles',
  'vicky_pos_sales'=>'POS sales','vicky_pos_sale_payments'=>'POS payments','vicky_pos_holds'=>'Held sales','vicky_pos_register_sessions'=>'Register sessions','vicky_pos_purchases'=>'Purchases','vicky_pos_purchase_returns'=>'Purchase returns','vicky_pos_suppliers'=>'Suppliers','vicky_pos_stock_movements'=>'Stock movements',
  'va_accounts'=>'Chart of accounts','va_journal_entries'=>'Journal entries','va_journal_lines'=>'Journal lines','va_events'=>'Accounting events','va_sources'=>'Accounting sources','va_companies'=>'Accounting company','va_audit_logs'=>'Accounting audit history',
  'contacts'=>'Contact messages','contact_replies'=>'Contact replies','newsletters'=>'Original newsletter records','pages'=>'Original pages','faqs'=>'FAQs','faq_categories'=>'FAQ categories','galleries'=>'Galleries','gallery_meta'=>'Gallery content','testimonials'=>'Testimonials','ads'=>'Advertisements','menus'=>'Menus','menu_nodes'=>'Menu entries','widgets'=>'Widgets','simple_sliders'=>'Sliders','simple_slider_items'=>'Slides',
  'ec_products'=>'Original products','ec_brands'=>'Brands','ec_product_categories'=>'Categories','ec_product_collections'=>'Collections','ec_product_tags'=>'Product tags','ec_product_attributes'=>'Product attributes','ec_product_attribute_sets'=>'Attribute sets','ec_discounts'=>'Discounts','ec_taxes'=>'Tax definitions','ec_shipping_rules'=>'Shipping rules','media_files'=>'Original media records','media_folders'=>'Media folders'
 ];
 private function store(Request $request):Store {abort_unless($request->user()?->type==='company',403);return Store::where('user_id',$request->user()->id)->findOrFail(getCurrentStoreId($request->user()));}
 public function index(Request $request){$store=$this->store($request);$batch=BusinessImportBatch::where('store_id',$store->id)->latest('id')->first();$table=$request->query('table','ec_invoices');abort_unless(isset(self::TABLES[$table]),404);
  $records=$batch?BusinessImportRecord::where('store_id',$store->id)->where('batch_id',$batch->id)->where('source_table',$table)->orderBy('id')->paginate(25)->withQueryString():null;
  $mapped=BusinessImportMapping::where('store_id',$store->id)->where('source_table',$table)->pluck('target_id','source_id');
  $rows=$records?->through(function($r)use($mapped){$p=$r->payload;return ['id'=>$r->id,'source_id'=>$r->source_id,'label'=>$p['code']??$p['receipt_number']??$p['reference']??$p['name']??$p['title']??$p['email']??('#'.$r->source_id),'status'=>$p['status']??null,'date'=>$p['sale_date']??$p['entry_date']??$p['created_at']??null,'amount'=>$p['amount']??$p['total']??null,'native_id'=>$mapped[$r->source_id]??null];});
  $tables=[];foreach(self::TABLES as $name=>$label)$tables[]=['name'=>$name,'label'=>$label,'count'=>$batch?->manifest[$name]['rows']??0];
  return Inertia::render('business-records/index',['tables'=>$tables,'selectedTable'=>$table,'records'=>$rows,'batch'=>$batch?['id'=>$batch->id,'captured_at'=>$batch->captured_at,'status'=>$batch->status,'table_count'=>count($batch->manifest),'row_count'=>array_sum(array_column($batch->manifest,'rows')),'reconciliation'=>$batch->reconciliation]:null]);
 }
 public function show(Request $request,$id){$store=$this->store($request);$r=BusinessImportRecord::where('store_id',$store->id)->findOrFail($id);abort_unless(isset(self::TABLES[$r->source_table]),404);$payload=$this->safe($r->payload);$mapping=BusinessImportMapping::where('store_id',$store->id)->where('source_table',$r->source_table)->where('source_id',$r->source_id)->first();
  $native=$mapping?match($mapping->target_table){'customers'=>'/customers/'.$mapping->target_id,'orders'=>'/orders/'.$mapping->target_id,'pos_transactions'=>'/pos/receipt/'.$mapping->target_id,'products'=>'/products/'.$mapping->target_id,'business_documents'=>'/business/'.\App\Models\BusinessDocument::find($mapping->target_id)?->type.'/'.$mapping->target_id,default=>null}:null;
  return Inertia::render('business-records/show',['record'=>['id'=>$r->id,'table'=>$r->source_table,'label'=>self::TABLES[$r->source_table],'source_id'=>$r->source_id,'payload'=>$payload,'native_url'=>$native]]);
 }
 private function safe(array $payload):array {foreach($payload as $key=>&$value){if(preg_match('/password|token|secret|api_key|remember_token|government_id_file/i',(string)$key))$value='[private — retained in protected migration archive]';elseif(is_array($value))$value=$this->safe($value);}return $payload;}
}
