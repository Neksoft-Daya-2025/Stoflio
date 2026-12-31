<?php
namespace App\Http\Controllers;
use App\Models\{BusinessDocument,Store};
use Illuminate\Http\Request;
use Inertia\Inertia;
class BusinessDocumentController extends Controller {
 protected function store(Request $r):Store {abort_unless($r->user()?->type==='company',403);return Store::where('user_id',$r->user()->id)->findOrFail(getCurrentStoreId($r->user()));}
 protected function document(Store $store,string $type,$id):BusinessDocument {abort_unless(isset(BusinessDocument::TYPES[$type]),404);return BusinessDocument::where('store_id',$store->id)->where('type',$type)->findOrFail($id);}
 public function index(Request $r,string $type){
  $s=$this->store($r);abort_unless(isset(BusinessDocument::TYPES[$type]),404);
  $query=BusinessDocument::where('store_id',$s->id)->where('type',$type);
  if($type==='invoice'){
   // Match the original system's record sequence, including backdated/manual invoices.
   // The preserved source ID is encrypted; sort before pagination, never by import insertion ID.
   $ordered=$query->get()->sortByDesc(fn($d)=>(int)($d->payload['id']??$d->id))->values();
   $page=\Illuminate\Pagination\LengthAwarePaginator::resolveCurrentPage();
   $docs=new \Illuminate\Pagination\LengthAwarePaginator($ordered->forPage($page,25)->values(),$ordered->count(),25,$page,['path'=>$r->url(),'query'=>$r->except('page')]);
  }else{
   $docs=$query->latest('id')->paginate(25);
  }
  $products=collect();$productMap=collect();$suppliers=collect();
  if(in_array($type,['purchase','stock-movement'],true)){
   $productMap=\App\Models\BusinessImportMapping::where('store_id',$s->id)->where('source_table','ec_products')->where('target_table','products')->pluck('target_id','source_id');
   $ids=$docs->getCollection()->map(fn($d)=>!empty($d->payload['native_product_id'])?($d->payload['product_id']??null):$productMap->get($d->payload['product_id']??''))->filter();
   $products=\App\Models\Product::where('store_id',$s->id)->whereIn('id',$ids)->pluck('name','id');
   if($type==='purchase')$suppliers=BusinessDocument::where('store_id',$s->id)->where('type','supplier')->get()->mapWithKeys(fn($d)=>[$d->external_id=>$d->payload['company_name']??$d->payload['name']??null]);
  }
  $docs->through(function($d)use($products,$productMap,$suppliers,$type){
   $p=$d->payload;
   if(in_array($type,['purchase','stock-movement'],true)&&isset($p['product_id'])){$id=!empty($p['native_product_id'])?$p['product_id']:$productMap->get($p['product_id']);$p['product_name']=$p['product_name']??$products->get($id);}
   if($type==='purchase'&&isset($p['supplier_id']))$p['supplier_name']=$p['supplier_name']??$suppliers->get($p['supplier_id']);
   return ['id'=>$d->id,'reference'=>$d->external_id,'data'=>$this->sanitize($p),'origin'=>$d->origin];
  });
  return Inertia::render('business/index',['type'=>$type,'documents'=>$docs,'types'=>array_keys(BusinessDocument::TYPES)]);
 }
 public function show(Request $r,string $type,$id){$s=$this->store($r);$d=$this->document($s,$type,$id);$related=[];$p=$type==='invoice'?\App\Support\InvoiceAddress::fillMissing($d):$d->payload;
  if(in_array($type,['purchase','stock-movement'],true)&&isset($p['product_id'])){
   $productId=!empty($p['native_product_id'])?$p['product_id']:\App\Models\BusinessImportMapping::where('store_id',$s->id)->where('source_table','ec_products')->where('source_id',(string)$p['product_id'])->where('target_table','products')->value('target_id');
   $p['product_name']=$p['product_name']??\App\Models\Product::where('store_id',$s->id)->whereKey($productId)->value('name');
  }
  if($type==='purchase'&&isset($p['supplier_id'])){
   $supplier=BusinessDocument::where('store_id',$s->id)->where('type','supplier')->where('external_id',(string)$p['supplier_id'])->first();
   if($supplier){$p['supplier_name']=$p['supplier_name']??$supplier->payload['company_name']??$supplier->payload['name']??null;$p['supplier_document_id']=$supplier->id;}
  }
  $relations=match($type){'invoice'=>['invoice-item'=>['invoice_id',$d->external_id],'invoice-payment'=>['invoice_id',$d->external_id]],'journal'=>['journal-line'=>['entry_id',$d->external_id]],'purchase'=>['purchase-return'=>['purchase_id',$d->external_id]],default=>[]};
  foreach($relations as $kind=>[$field,$value])$related[$kind]=BusinessDocument::where('store_id',$s->id)->where('type',$kind)->get()->filter(fn($x)=>(string)($x->payload[$field]??'')===(string)$value)->map(fn($x)=>['id'=>$x->id,'data'=>$this->sanitize($x->payload)])->values();
  return Inertia::render('business/show',['type'=>$type,'document'=>['id'=>$d->id,'reference'=>$d->external_id,'data'=>$this->sanitize($p),'origin'=>$d->origin],'related'=>$related,'registerSummary'=>$type==='register'?(new \App\Services\BusinessRegister)->summary($d):null,'invoiceHtml'=>$type==='invoice' && ($branding=\App\Support\InvoiceBranding::forStore($s)) ? view('business.vicky-invoice',['store'=>$s,'invoice'=>$p,'items'=>collect($related['invoice-item'])->pluck('data'),'branding'=>$branding])->render() : null,'store'=>['name'=>$s->name]]);
 }
 public function shareInvoice(Request $request, $id)
 {
  $store = $this->store($request);
  $invoice = $this->document($store, 'invoice', $id);
  $data = $invoice->payload;
  $phone = preg_replace('/[\s().-]+/', '', (string) ($data['customer_phone'] ?? ''));
  if (str_starts_with($phone, '00')) {
   $phone = '+'.substr($phone, 2);
  }
  $country = strtolower(trim((string) ($data['customer_country'] ?? '')));
  if (($store->slug === 'vicky-fashion' || in_array($country, ['nl', 'netherlands', 'nederland'], true))
      && preg_match('/^06[0-9]{8}$/D', $phone)) {
   $phone = '+31'.substr($phone, 1);
  }
  $share = [
   'downloadUrl' => route('business.invoice.download', $invoice->id),
   'invoiceCode' => $data['code'] ?? 'Invoice',
   'phone' => $phone,
  ];
  return ($request->expectsJson() ? response()->json($share) : response()->view('business.share-invoice', $share))
   ->header('Cache-Control', 'private, no-store');
 }

 public function downloadInvoice(Request $r,$id){
  $store=$this->store($r);$invoice=$this->document($store,'invoice',$id);
  $items=BusinessDocument::where('store_id',$store->id)->where('type','invoice-item')->get()->filter(fn($i)=>(string)($i->payload['invoice_id']??'')===(string)$invoice->external_id)->map(fn($i)=>$i->payload);
  $pdf=new \Dompdf\Dompdf(['isRemoteEnabled'=>false,'isPhpEnabled'=>false,'isJavascriptEnabled'=>false,'defaultFont'=>'DejaVu Sans']);
  $branding=\App\Support\InvoiceBranding::forStore($store);
  $pdf->loadHtml(view($branding?'business.vicky-invoice':'business.invoice-pdf',['store'=>$store,'invoice'=>\App\Support\InvoiceAddress::fillMissing($invoice),'items'=>$items,'branding'=>$branding])->render(),'UTF-8');
  $pdf->setPaper('A4');$pdf->render();
  $name=preg_replace('/[^A-Za-z0-9._-]/','-',(string)($invoice->payload['code']??'invoice-'.$invoice->external_id));
  return response($pdf->output(),200,['Content-Type'=>'application/pdf','Content-Disposition'=>'attachment; filename="'.$name.'.pdf"','Cache-Control'=>'private, no-store','X-Content-Type-Options'=>'nosniff']);
 }
 public function accounting(Request $r){$s=$this->store($r);$accounts=BusinessDocument::where('store_id',$s->id)->where('type','account')->get();$lines=BusinessDocument::where('store_id',$s->id)->where('type','journal-line')->get()->filter(fn($l)=>empty($l->payload['deleted_at']));$rows=[];foreach($accounts as $a){$p=$a->payload;$own=$lines->filter(fn($l)=>(string)($l->payload['account_id']??'')===$a->external_id);$debit=array_sum($own->map(fn($l)=>\App\Support\FixedDecimal::units($l->payload['debit']))->all());$credit=array_sum($own->map(fn($l)=>\App\Support\FixedDecimal::units($l->payload['credit']))->all());$rows[]=['id'=>$a->id,'reference'=>$a->external_id,'code'=>$p['code'],'name'=>$p['name'],'type'=>$p['type'],'debit'=>\App\Support\FixedDecimal::format($debit),'credit'=>\App\Support\FixedDecimal::format($credit),'balance'=>\App\Support\FixedDecimal::format($debit-$credit)];}return Inertia::render('business/accounting',['accounts'=>$rows,'lineCount'=>$lines->count()]);}
 private function sanitize(array $p):array {foreach($p as $k=>&$v){if(preg_match('/password|token|secret|api_key|government_id_file/i',(string)$k))$v='[private]';elseif(is_array($v))$v=$this->sanitize($v);}return $p;}
}
