<?php
namespace App\Http\Controllers;
use App\Models\BusinessDocument as Doc;
use App\Services\BusinessFinance;
use Illuminate\Http\Request;
use Inertia\Inertia;
class BusinessFinanceController extends BusinessDocumentController {
 public function finance(Request $r,BusinessFinance $finance){$store=$this->store($r);$dates=$r->validate(['from'=>'nullable|date_format:Y-m-d','to'=>'nullable|date_format:Y-m-d|after_or_equal:from']);$from=$dates['from']??now()->startOfQuarter()->toDateString();$to=$dates['to']??now()->endOfQuarter()->toDateString();$choices=[];foreach(['account','bank-account','bank-transaction','journal','purchase','reconciliation'] as $type)$choices[$type]=Doc::where('store_id',$store->id)->where('type',$type)->get()->map(fn($d)=>['id'=>$d->id,'label'=>$d->payload['name']??$d->payload['reference']??('#'.$d->external_id),'amount'=>$d->payload['amount']??null,'status'=>$d->payload['status']??null]);return Inertia::render('business/finance',['report'=>$finance->vat($store->id,$from,$to),'choices'=>$choices]);}
 public function action(Request $r,string $action,BusinessFinance $finance){$store=$this->store($r);$user=$r->user()->id;
  $rules=match($action){'unreconcile'=>['reconciliation_id'=>'required|integer','reason'=>'required|string|max:1000'],'bank-account'=>['name'=>'required|string|max:255','iban'=>'nullable|string|max:60','account_id'=>'required|integer'],'bank-import'=>['bank_account_id'=>'required|integer','file'=>'required|file|max:2048|mimes:csv,txt'],'expense'=>['vendor'=>'required|string|max:255','category'=>'required|in:Fuel,Office supplies,Utilities,Vehicle,Marketing,Other','expense_date'=>'required|date_format:Y-m-d','net_amount'=>['required','regex:/^\d{1,8}(\.\d{1,2})?$/'],'tax_code'=>'required|in:NL21,NL9,NL0,RC_NL,RC_EU,RC_NON_EU,RC_SALE','deductible_percent'=>'required|integer|between:0,100','payment_method'=>'required|in:cash,card,pin,bank_transfer,credit'],
   'purchase-journal'=>['purchase_id'=>'required|integer','tax_code'=>'required|in:NL21,NL9,NL0,RC_NL,RC_EU,RC_NON_EU,RC_SALE'],
   'reconcile'=>['bank_transaction_id'=>'required|integer','journal_id'=>'required|integer'],'vat-finalize'=>['from'=>'required|date_format:Y-m-d','to'=>'required|date_format:Y-m-d|after_or_equal:from'],default=>abort(404)};$d=$r->validate($rules);
  if($action==='bank-import'){$result=$finance->importBank($store->id,$user,$d['bank_account_id'],$r->file('file')->getRealPath());return back()->with('success',$result['created'].' bank rows imported; '.$result['skipped'].' existing references skipped.');}
  $doc=match($action){'unreconcile'=>$finance->unreconcile($store->id,$user,$d),'expense'=>(new \App\Services\BusinessExpense)->expense($store->id,$user,$d),'purchase-journal'=>(new \App\Services\BusinessExpense)->purchaseJournal($store->id,$user,$d),'bank-account'=>$finance->bankAccount($store->id,$user,$d),'reconcile'=>$finance->reconcile($store->id,$user,$d),'vat-finalize'=>$finance->finalizeVat($store->id,$user,$d['from'],$d['to'])};return redirect('/business/'.$doc->type.'/'.$doc->id)->with('success','Finance record saved.');
 }
}

