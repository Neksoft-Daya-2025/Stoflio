<?php
namespace App\Services;
use App\Models\{BusinessDocument as Doc, POSTransaction, POSPayment};
use App\Support\FixedDecimal as D;
use Illuminate\Support\Facades\DB;
class BusinessInvoice {
 public function payment(int $store,int $user,array $data):Doc{return DB::transaction(function()use($store,$user,$data){
  $life=new BusinessLifecycle;$invoice=$life->invoice($store,$data['invoice_id']);$key='receipt-'.$data['request_id'];
  if($old=Doc::where('store_id',$store)->where('type','invoice-payment')->where('external_id',$key)->first()){if(($old->payload['invoice_id']??null)!==$invoice->external_id)$life->fail('This request belongs to another invoice.');return $old;}
  $order=$life->order($invoice);$b=$life->balances($invoice,$order);$amount=D::units($data['amount'],2);
  if(in_array($order->status,['cancelled','refunded'],true)||$amount<=0||$amount>$b['due'])$life->fail('Payment exceeds the outstanding balance or the invoice is closed.');
  $cash=match($data['method']){'credit_transfer'=>'1100','cash'=>'1000','card'=>'1020',default=>'1010'};
  $journal=$life->journal($store,$user,$data['received_at'],$invoice->payload['code'].' payment',[['code'=>$cash,'debit'=>$amount,'credit'=>0],['code'=>'1100','debit'=>0,'credit'=>$amount]]);
  $receipt=$life->create($store,$user,'invoice-payment',$key,['invoice_id'=>$invoice->external_id,'native_order_id'=>$order->id,'amount'=>D::format($amount,2),'method'=>$data['method'],'received_at'=>$data['received_at'],'reference'=>$data['reference']??'','journal_id'=>$journal->external_id,'status'=>'completed']);
  $pos=POSTransaction::where('store_id',$store)->where('source_order_id',$order->id)->first();if($pos)POSPayment::create(['transaction_id'=>$pos->id,'payment_method'=>$data['method'],'amount'=>D::format($amount,2),'change_amount'=>'0.00','reference_number'=>$key,'status'=>'completed']);
  $life->sync($invoice,$order,$user);return $receipt;
 });}
}
