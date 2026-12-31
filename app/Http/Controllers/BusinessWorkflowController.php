<?php
namespace App\Http\Controllers;
use App\Models\{BusinessDocument as Doc, Product, CustomPage};
use App\Services\{BusinessLifecycle, BusinessSaleRevision, BusinessContent};
use Illuminate\Http\Request;
use Inertia\Inertia;

class BusinessWorkflowController extends BusinessDocumentController
{
    public function sale(Request $r,int $id,BusinessLifecycle $life)
    {
        $s=$this->store($r);$invoice=$this->document($s,'invoice',$id);$order=$life->order($invoice);$balance=array_map(fn($v)=>\App\Support\FixedDecimal::format($v,2),$life->balances($invoice,$order));
        return Inertia::render('business/workflow',['invoice'=>['id'=>$invoice->id,'code'=>$invoice->payload['code'],'data'=>\App\Support\InvoiceAddress::fillMissing($invoice,$order)],'order'=>['id'=>$order->id,'customer_id'=>$order->customer_id,'status'=>$order->status],'balances'=>$balance,'items'=>$life->returnable($invoice,$order),'receipts'=>$life->receipts($invoice,$order),'products'=>Product::where('store_id',$s->id)->get(['id','name','price','sale_price','stock','variant_options']),'settings'=>\App\Models\POSSettings::getSettings($s->id),'audits'=>\App\Models\BusinessDocumentAudit::where('store_id',$s->id)->where('document_id',$invoice->id)->latest('id')->get(['id','action','user_id','created_at'])]);
    }

    public function operate(Request $r,int $id,string $action,BusinessLifecycle $life,BusinessSaleRevision $revision)
    {
        $s=$this->store($r);$this->document($s,'invoice',$id);$common=['request_id'=>'required|uuid','date'=>'required|date_format:Y-m-d','reason'=>'required|string|max:1000'];
        $lines=['lines'=>'present|array|max:100','lines.*.order_item_id'=>'required|integer','lines.*.quantity'=>'required|integer|between:1,100000','lines.*.restock'=>'required|boolean','lines.*.variant_name'=>'nullable|string|max:255'];
        $rules=match($action){'refund'=>$common+$lines+['method'=>'required|in:cash,card,bank_transfer','refund_shipping'=>'boolean','tax_box'=>'nullable|in:1a,1b,1e'], 'reverse-payment'=>$common+['receipt'=>'required|regex:/^(pos|document):[0-9]+$/'],
            'revise'=>$common+['method'=>'required|in:cash,card,bank_transfer','restock'=>'required|boolean','items'=>'required|array|min:1|max:100','items.*.productId'=>'required|integer','items.*.quantity'=>'required|integer|between:1,100000','items.*.variant'=>'nullable|array','total'=>['required','regex:/^\d{1,8}(\.\d{1,2})?$/']],
            'cancel'=>$common+['method'=>'required|in:cash,card,bank_transfer','restock'=>'required|boolean'],
            'details'=>['invoice_date'=>'sometimes|required|date_format:Y-m-d','due_date'=>'nullable|date_format:Y-m-d|after_or_equal:invoice_date','reason'=>'required|string|max:1000','customer_name'=>'required|string|max:255','customer_email'=>'nullable|email|max:255','customer_phone'=>'nullable|string|max:100','customer_address'=>'nullable|string|max:1000','customer_city'=>'nullable|string|max:255','customer_zip_code'=>'nullable|string|max:100','customer_country'=>'nullable|string|max:100','customer_tax_id'=>'nullable|string|max:100','description'=>'nullable|string|max:2000'],default=>abort(404)};
        $data=$r->validate($rules);$data['invoice_id']=$id;$user=$r->user()->id;$doc=match($action){'refund'=>$life->refund($s->id,$user,$data),'reverse-payment'=>$life->reversePayment($s->id,$user,$data),'revise'=>$revision->revise($s->id,$user,$data),'cancel'=>$revision->revise($s->id,$user,$data,true),'details'=>$revision->details($s->id,$user,$data)};
        return redirect('/business/'.$doc->type.'/'.$doc->id)->with('success',$action==='details'?'Invoice updated.':'Operation recorded. External bank/card payments are not sent by this form.');
    }

    public function content(Request $r,string $type,string $id='new')
    {
        $s=$this->store($r);abort_unless(isset(BusinessContent::FIELDS[$type]),404);$doc=$id==='new'?null:($type==='page'?CustomPage::where('store_id',$s->id)->findOrFail($id):$this->document($s,$type,$id));$data=$doc?($type==='page'?$doc->toArray():$doc->payload):[];
        foreach(BusinessContent::FIELDS[$type] as $field=>$kind)if($kind==='image'&&!empty($data[$field]))$data[$field]=BusinessContent::media($s->id,$data[$field])??'';
        foreach(BusinessContent::FIELDS[$type] as $field=>$kind)if($kind==='json'&&isset($data[$field])&&!is_string($data[$field]))$data[$field]=json_encode($data[$field],JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES);
        $data=array_intersect_key($data,array_flip([...array_keys(BusinessContent::FIELDS[$type]),'status','customer_id','native_customer_id','verification_status','is_verified','verification_note']));$data['status']=in_array($data['status']??'', ['draft','published','archived'],true)?$data['status']:'draft';$choices=[];$choices['customer']=\App\Models\Customer::where('store_id',$s->id)->get()->map(fn($c)=>['id'=>$c->id,'name'=>$c->full_name]);if($type==='vendor-profile'&&empty($data['native_customer_id'])&&!empty($data['customer_id']))$data['customer_id']=\App\Models\BusinessImportMapping::where('store_id',$s->id)->where('source_table','ec_customers')->where('source_id',(string)$data['customer_id'])->value('target_id')??'';foreach(['faq-category','gallery'] as $kind)$choices[$kind]=Doc::where('store_id',$s->id)->where('type',$kind)->get()->map(fn($d)=>['id'=>$d->external_id,'name'=>$d->payload['name']??$d->external_id]);
        return Inertia::render('business/editor',['type'=>$type,'recordId'=>$id,'fields'=>BusinessContent::FIELDS[$type],'data'=>$data,'choices'=>$choices,'customers'=>\App\Models\Customer::where('store_id',$s->id)->get(['id','first_name','last_name']),'types'=>array_keys(BusinessContent::FIELDS)]);
    }

    public function saveContent(Request $r,string $type,string $id,BusinessContent $content)
    {
        $s=$this->store($r);$doc=$content->save($s->id,$r->user()->id,$type,$id==='new'?null:(int)$id,$r->all());return redirect($type==='page'?'/custom-pages/'.$doc->id:'/business/'.$type.'/'.$doc->id)->with('success','Content saved.');
    }

    public function vendorDecision(Request $r,int $id,BusinessContent $content)
    {
        $s=$this->store($r);$d=$r->validate(['decision'=>'required|in:approved,rejected,suspended,pending','reason'=>'required|string|max:2000']);$doc=$content->verifyVendor($s->id,$r->user()->id,$id,$d['decision'],$d['reason']);return redirect('/business/vendor/'.$doc->id)->with('success','Vendor verification updated.');
    }
}
