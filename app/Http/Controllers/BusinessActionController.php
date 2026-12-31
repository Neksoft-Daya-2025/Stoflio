<?php
namespace App\Http\Controllers;
use App\Models\{BusinessDocument as Doc,Product};
use App\Services\BusinessOperations;
use Illuminate\Http\Request;
use Inertia\Inertia;
class BusinessActionController extends BusinessDocumentController {
 public const ACTIONS=['invoice-payment','supplier','purchase','purchase-return','stock-adjustment','journal','register-open','register-close'];
 public function form(Request $r,string $action){$s=$this->store($r);abort_unless(in_array($action,self::ACTIONS,true),404);$docs=[];foreach(['invoice','supplier','purchase','account','register'] as $kind)$docs[$kind]=Doc::where('store_id',$s->id)->where('type',$kind)->get()->map(fn($d)=>['id'=>$d->id,'reference'=>$d->external_id,'label'=>$d->payload['code']??$d->payload['company_name']??$d->payload['name']??$d->payload['reference']??('#'.$d->external_id),'status'=>$d->payload['status']??null]);$products=Product::where('store_id',$s->id)->get()->map(fn($p)=>['id'=>$p->id,'name'=>$p->name,'stock'=>$p->stock,'variants'=>collect($p->variant_options??[])->pluck('name')->all()]);return Inertia::render('business/action',['action'=>$action,'choices'=>$docs,'products'=>$products]);}
 public function submit(Request $r,string $action,BusinessOperations $ops){$s=$this->store($r);$common=['notes'=>'nullable|string|max:2000'];$rules=match($action){
  'invoice-payment'=>['invoice_id'=>'required|integer','request_id'=>'required|uuid','amount'=>['required','regex:/^\d{1,8}(\.\d{1,2})?$/'],'method'=>'required|in:cash,card,bank_transfer','received_at'=>'required|date_format:Y-m-d','reference'=>'nullable|string|max:255'],
  'supplier'=>['name'=>'required|string|max:255','company_name'=>'nullable|string|max:255','contact_person'=>'nullable|string|max:255','email'=>'nullable|email|max:255','phone'=>'nullable|string|max:50','billing_address'=>'nullable|string|max:1000','vat_number'=>'nullable|string|max:100']+$common,
  'purchase'=>['supplier_id'=>'required|integer','product_id'=>'required|integer','variant_name'=>'nullable|string|max:255','quantity'=>'required|integer|min:1|max:100000','unit_cost'=>['required','regex:/^\d{1,8}(\.\d{1,2})?$/'],'reference'=>'nullable|string|max:100','supplier_invoice_number'=>'nullable|string|max:100','received_at'=>'required|date']+$common,
  'purchase-return'=>['purchase_id'=>'required|integer','variant_name'=>'nullable|string|max:255','quantity'=>'required|integer|min:1|max:100000','reason'=>'required|string|max:1000','refund_method'=>'required|in:cash,bank_transfer,credit_note,other','returned_at'=>'required|date'],
  'stock-adjustment'=>['product_id'=>'required|integer','variant_name'=>'nullable|string|max:255','quantity'=>'required|integer|between:-100000,100000|not_in:0','note'=>'required|string|max:1000'],
  'journal'=>['entry_date'=>'required|date_format:Y-m-d','reference'=>'required|string|max:100','description'=>'nullable|string|max:2000','lines'=>'required|array|min:2|max:100','lines.*.account_id'=>'required|integer','lines.*.debit'=>['required','regex:/^\d{1,8}(\.\d{1,6})?$/'],'lines.*.credit'=>['required','regex:/^\d{1,8}(\.\d{1,6})?$/'],'lines.*.memo'=>'nullable|string|max:255','lines.*.tax_box'=>'nullable|string|max:50','lines.*.tax_base'=>['nullable','regex:/^-?\d{1,8}(\.\d{1,6})?$/'],'lines.*.tax_value'=>['nullable','regex:/^-?\d{1,8}(\.\d{1,6})?$/']],
  'register-open'=>['opening_amount'=>['required','regex:/^\d{1,8}(\.\d{1,2})?$/']]+$common,
  'register-close'=>['register_id'=>'required|integer','closing_amount'=>['required','regex:/^\d{1,8}(\.\d{1,2})?$/']],
  default=>abort(404)};$data=$r->validate($rules);$user=$r->user()->id;
  $doc=match($action){'invoice-payment'=>(new \App\Services\BusinessInvoice)->payment($s->id,$user,$data),'supplier'=>$ops->supplier($s->id,$user,$data),'purchase'=>$ops->purchase($s->id,$user,$data),'purchase-return'=>$ops->purchaseReturn($s->id,$user,$data),'stock-adjustment'=>$ops->adjust($s->id,$user,$data),'journal'=>$ops->journal($s->id,$user,$data),'register-open'=>$ops->register($s->id,$user,$data),'register-close'=>$ops->register($s->id,$user,$data,$data['register_id'])};return redirect('/business/'.$doc->type.'/'.$doc->id)->with('success','Business record saved.');
 }
}
