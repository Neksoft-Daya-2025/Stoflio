<?php
namespace App\Http\Controllers;
use App\Models\{Store,Product,ProductEnquiry,StoreConfiguration};
use App\Services\ProductEnquiryDelivery;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
class ProductEnquiryController extends Controller {
 public function submit(Request $request, ProductEnquiryDelivery $delivery) {
  $data=$request->validate(['store_slug'=>'required|string|max:255','product_id'=>'required|integer','name'=>'required|string|max:120|not_regex:/[\r\n]/','email'=>'required|email:rfc|max:255|not_regex:/[\r\n]/','phone'=>'nullable|string|max:50','company'=>'nullable|string|max:160','message'=>'nullable|string|max:4000','selected_options'=>'present|array|max:20','selected_options.*'=>'required|string|max:255','website'=>'nullable|string|max:0']);
  $store=$request->attributes->get('resolved_store')?:Store::where('slug',$data['store_slug'])->firstOrFail();abort_unless($store->slug===$data['store_slug'],404);
  $config=StoreConfiguration::getConfiguration($store->id);abort_unless(($config['store_status']??true)&&!($config['maintenance_mode']??false),404);
  $product=Product::where('store_id',$store->id)->where('is_active',true)->findOrFail($data['product_id']);
  $selected=self::validatedOptions($product,$data['selected_options']);
  $recipient=$config['enquiry_email']??'';if(!filter_var($recipient,FILTER_VALIDATE_EMAIL))$recipient=$store->user->email;
  abort_unless(filter_var($recipient,FILTER_VALIDATE_EMAIL),422,'Enquiries are temporarily unavailable.');
  // Use a trusted application URL and product data, never a customer-supplied link or title.
  $url=$store->enquiryProductUrl($product->id);
  $enquiry=ProductEnquiry::create(['store_id'=>$store->id,'product_id'=>$product->id,'product_name'=>$product->name,'product_url'=>$url,'selected_options'=>$selected,'name'=>$data['name'],'email'=>$data['email'],'phone'=>$data['phone']??null,'company'=>$data['company']??null,'message'=>$data['message']??null,'recipient'=>$recipient]);
  $delivery->send($enquiry,$store);
  return response()->json(['message'=>'Thank you. Your enquiry has been received. Our team will contact you.','reference'=>$enquiry->id],201);
 }
 public static function validatedOptions(Product $product,array $selected): array {
  $variants=is_array($product->variants)?$product->variants:json_decode($product->variants??'[]',true);$out=[];
  foreach($variants?:[] as $v){$name=$v['name'];$value=$selected[$name]??null;if(!is_string($value)||!in_array($value,$v['values']??[],true))throw ValidationException::withMessages(['selected_options'=>'Please choose a valid '.$name.'.']);$out[$name]=$value;}
  if(count($selected)!==count($out))throw ValidationException::withMessages(['selected_options'=>'Invalid product options.']);
  $options=is_array($product->variant_options)?$product->variant_options:json_decode($product->variant_options??'[]',true);
  if($out&&$options){$parts=array_values($out);$names=[mb_strtolower(implode(' - ',$parts)),mb_strtolower(implode('-',$parts))];$match=collect($options)->first(fn($o)=>in_array(mb_strtolower($o['name']??$o['variant']??''),$names,true)&&($o['is_active']??true));if(!$match)throw ValidationException::withMessages(['selected_options'=>'This combination is unavailable.']);}
  return $out;
 }
 private function ownedStore(Request $request): Store {
  abort_unless($request->user()?->type==='company',403);return Store::where('user_id',$request->user()->id)->findOrFail(getCurrentStoreId($request->user()));
 }
 public function index(Request $request) { $store=$this->ownedStore($request);return Inertia::render('product-enquiries/index',['enquiries'=>ProductEnquiry::where('store_id',$store->id)->latest()->paginate(25)]); }
 public function retry(Request $request,ProductEnquiryDelivery $delivery,$id) { $store=$this->ownedStore($request);$e=ProductEnquiry::where('store_id',$store->id)->findOrFail($id);if(!$e->email_sent_at)$delivery->send($e,$store);return back(); }
}
