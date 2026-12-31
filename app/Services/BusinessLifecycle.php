<?php
namespace App\Services;

use App\Models\{BusinessDocument as Doc, BusinessDocumentAudit, BusinessImportMapping, Order, OrderItem, Customer, Product, POSTransaction, POSPayment, Store};
use App\Support\FixedDecimal as D;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/** Append-only financial corrections; original source records are never rewritten. */
class BusinessLifecycle
{
    public function fail(string $message): never { throw ValidationException::withMessages(['operation'=>$message]); }

    public function invoice(int $store, int $id): Doc
    {
        Store::whereKey($store)->lockForUpdate()->firstOrFail();
        return Doc::where('store_id',$store)->where('type','invoice')->lockForUpdate()->findOrFail($id);
    }

    public function order(Doc $invoice): Order
    {
        $p=$invoice->payload;
        $id=($p['native_order_id']??false) ? $p['reference_id'] : BusinessImportMapping::where('store_id',$invoice->store_id)->where('source_table','ec_orders')->where('source_id',(string)$p['reference_id'])->where('target_table','orders')->value('target_id');
        if(!$id) $this->fail('The original order was deleted. This orphan invoice needs reconciliation before financial changes.');
        return Order::where('store_id',$invoice->store_id)->lockForUpdate()->findOrFail($id);
    }

    public function create(int $store,int $user,string $type,string $key,array $p): Doc
    {
        if(in_array($type,['sale-payment','invoice-payment','refund','payment-reversal'],true)){$register=(new BusinessRegister)->current($store,$user);if($register)$p['register_id']=$register->external_id;}
        $d=Doc::create(['store_id'=>$store,'type'=>$type,'external_id'=>$key,'payload'=>$p,'created_by'=>$user]);
        BusinessDocumentAudit::create(['store_id'=>$store,'document_id'=>$d->id,'user_id'=>$user,'action'=>$type.' created','after'=>$p]);
        return $d;
    }

    public function update(Doc $d,int $user,array $p,string $action): void
    {
        BusinessDocumentAudit::create(['store_id'=>$d->store_id,'document_id'=>$d->id,'user_id'=>$user,'action'=>$action,'before'=>$d->payload,'after'=>$p]);
        $d->update(['payload'=>$p]);
    }

    public function receipts(Doc $invoice,Order $order): array
    {
        $pos=POSTransaction::where('store_id',$order->store_id)->where('source_order_id',$order->id)->first(); $result=[];
        if($pos) {
            foreach(POSPayment::where('transaction_id',$pos->id)->get() as $p) $result[]=['key'=>'pos:'.$p->id,'amount'=>D::units((string)$p->getRawOriginal('amount'),2),'method'=>$p->payment_method,'status'=>$p->status,'reference'=>$p->reference_number];
        } else {
            $original=BusinessImportMapping::where('store_id',$order->store_id)->where('source_table','ec_orders')->where('target_id',$order->id)->value('source_id');
            if($original) {
                $source=\App\Models\BusinessImportRecord::where('store_id',$order->store_id)->where('source_table','ec_orders')->where('source_id',$original)->first();
                $payment=Doc::where('store_id',$order->store_id)->where('type','order-payment')->where('external_id',(string)($source?->payload['payment_id']??''))->first();
                if($payment) $result[]=['key'=>'document:'.$payment->id,'amount'=>D::units((string)$payment->payload['amount'],2),'method'=>$payment->payload['payment_channel']??'bank_transfer','status'=>$payment->payload['status'],'reference'=>'Original payment '.$payment->external_id];
            }
            foreach(Doc::where('store_id',$order->store_id)->where('type','invoice-payment')->get() as $p) if(($p->payload['invoice_id']??null)===$invoice->external_id) $result[]=['key'=>'document:'.$p->id,'amount'=>D::units($p->payload['amount'],2),'method'=>$p->payload['method'],'status'=>$p->payload['status'],'reference'=>$p->payload['reference']??$p->external_id];
        }
        return $result;
    }

    public function refunds(Doc $invoice): \Illuminate\Support\Collection
    {
        return Doc::where('store_id',$invoice->store_id)->where('type','refund')->get()->filter(fn($r)=>($r->payload['invoice_id']??null)===$invoice->external_id);
    }

    public function balances(Doc $invoice,Order $order): array
    {
        $captured=array_sum(array_map(fn($r)=>$r['status']==='completed'?$r['amount']:0,$this->receipts($invoice,$order)));
        $refunds=$this->refunds($invoice); $credited=0; $cash=0;$transferred=0;
        foreach($refunds as $r){$credited+=D::units($r->payload['amount'],2);$cash+=D::units($r->payload['cash_amount'],2);$transferred+=D::units($r->payload['transferred_amount']??'0',2);}
        if(!($invoice->payload['native_order_id']??false)){foreach(Doc::where('store_id',$invoice->store_id)->where('type','customer-return')->get() as $legacy)if((string)($legacy->payload['order_id']??'')===(string)$invoice->payload['reference_id']&&($legacy->payload['return_status']??'')==='completed')foreach(Doc::where('store_id',$invoice->store_id)->where('type','return-item')->get() as $line)if((string)($line->payload['order_return_id']??'')===$legacy->external_id){$value=D::units((string)($line->payload['refund_amount']??'0'),2);$credited+=$value;$cash+=$value;}}
        $total=D::units($order->total_amount,2);
        return ['total'=>$total,'captured'=>$captured,'credited'=>$credited,'cash_refunded'=>$cash,'transferred'=>$transferred,'due'=>max(0,$total-$credited-$captured+$cash+$transferred),'cash_available'=>max(0,$captured-$cash-$transferred)];
    }

    public function sync(Doc $invoice,Order $order,int $user): void
    {
        $b=$this->balances($invoice,$order);$wasPaid=$order->payment_status==='paid';
        $status=$b['credited'] >= $b['total'] && $b['credited']>0 ? 'refunded' : ($b['credited']>0 ? 'partially_refunded' : ($b['due']===0?'paid':'pending'));
        $order->update(['payment_status'=>$status]);
        if($order->customer_id){$customer=Customer::where('store_id',$order->store_id)->lockForUpdate()->find($order->customer_id);if($customer){$orders=Order::where('store_id',$order->store_id)->where('customer_id',$customer->id);$spent=D::units((string)number_format((clone $orders)->where('payment_status','paid')->sum('total_amount'),2,'.',''),2);foreach((clone $orders)->where('payment_status','partially_refunded')->get() as $o){$own=Doc::where('store_id',$o->store_id)->where('type','refund')->get()->filter(fn($d)=>($d->payload['native_order_id']??null)===$o->id);$returned=$own->sum(fn($d)=>D::units($d->payload['amount'],2));$cashBack=$own->sum(fn($d)=>D::units($d->payload['cash_amount'],2));$pos=POSTransaction::where('store_id',$o->store_id)->where('source_order_id',$o->id)->first();$received=$pos?POSPayment::where('transaction_id',$pos->id)->where('status','completed')->get()->sum(fn($p)=>D::units((string)$p->getRawOriginal('amount'),2)):max(0,D::units($o->total_amount,2)-$returned);$spent+=max(0,min(D::units($o->total_amount,2)-$returned,$received-$cashBack));} $customer->update(['total_spent'=>D::format($spent,2)]);}}
        $p=$invoice->payload;$p['status']=match($status){'paid'=>'completed','partially_refunded'=>'partially_refunded','refunded'=>'refunded',default=>'pending'};$p['outstanding_amount']=D::format($b['due'],2);$p['credited_amount']=D::format($b['credited'],2);$this->update($invoice,$user,$p,'invoice balance updated');
    }

    public function journal(int $store,int $user,string $date,string $reference,array $lines): Doc
    {
        $accounts=Doc::where('store_id',$store)->where('type','account')->get()->keyBy(fn($a)=>(string)$a->payload['code']);$mapped=[];
        foreach($lines as $l){if(!$l['debit']&&!$l['credit'])continue;if(!isset($accounts[$l['code']]))$this->fail('Missing ledger account '.$l['code']);$mapped[]=['account_id'=>$accounts[$l['code']]->id,'debit'=>D::format($l['debit'],2),'credit'=>D::format($l['credit'],2),'tax_box'=>$l['box']??null,'tax_base'=>D::format($l['base']??0,2),'tax_value'=>D::format($l['vat']??0,2)];}
        return (new BusinessOperations)->journal($store,$user,['entry_date'=>$date,'reference'=>$reference,'description'=>$reference,'lines'=>$mapped]);
    }

    private function assertNotReconciled(Doc $invoice, ?string $journal=null): void
    {
        $keys=$journal?[$journal]:[];
        if(!($invoice->payload['native_order_id']??false)){
            $source=Doc::where('store_id',$invoice->store_id)->where('type','accounting-source')->get()->first(fn($s)=>($s->payload['source_key']??'')==='order:'.$invoice->payload['reference_id']);
            if($source&&!empty($source->payload['current_entry_id']))$keys[]=$source->payload['current_entry_id'];
        }
        foreach(Doc::where('store_id',$invoice->store_id)->where('type','sale-payment')->get() as $sale)if(($sale->payload['invoice_id']??null)===$invoice->external_id&&!empty($sale->payload['journal_id']))$keys[]=$sale->payload['journal_id'];
        Doc::where('store_id',$invoice->store_id)->where('type','journal')->whereIn('external_id',$keys)->lockForUpdate()->get();
        if(Doc::where('store_id',$invoice->store_id)->where('type','reconciliation')->get()->contains(fn($r)=>in_array($r->payload['journal_id']??null,$keys,true)&&($r->payload['status']??'matched')!=='reversed'))$this->fail('This payment is bank-reconciled. Remove its reconciliation before reversing it.');
    }

    public function reversePayment(int $store,int $user,array $data): Doc
    {
        return DB::transaction(function()use($store,$user,$data){$invoice=$this->invoice($store,$data['invoice_id']);$order=$this->order($invoice);$key='reversal-'.$data['request_id'];if($existing=Doc::where('store_id',$store)->where('type','payment-reversal')->where('external_id',$key)->first()){if(($existing->payload['invoice_id']??null)!==$invoice->external_id)$this->fail('This request belongs to another invoice.');return $existing;}
            $receipt=collect($this->receipts($invoice,$order))->firstWhere('key',$data['receipt']);if(!$receipt||$receipt['status']!=='completed')$this->fail('Choose a completed payment that has not been reversed.');if($receipt['method']==='credit_transfer')$this->fail('Transferred funds are internal credit. Return or cancel the replacement invoice instead of reversing an external receipt.');$b=$this->balances($invoice,$order);if($b['cash_available']<$receipt['amount'])$this->fail('This receipt has already funded a customer refund and cannot be reversed in full.');
            [$kind,$id]=explode(':',$data['receipt'],2);$doc=$kind==='document'?Doc::where('store_id',$store)->lockForUpdate()->findOrFail($id):null;$this->assertNotReconciled($invoice,$doc?->payload['journal_id']??null);
            $cash=match($receipt['method']){'cash','cod'=>'1000','card','pin','pos'=>'1020',default=>'1010'};$j=$this->journal($store,$user,$data['date'],'Payment reversal '.$invoice->payload['code'],[['code'=>'1100','debit'=>$receipt['amount'],'credit'=>0],['code'=>$cash,'debit'=>0,'credit'=>$receipt['amount']]]);
            if($doc){$p=$doc->payload;$p['status']='reversed';$this->update($doc,$user,$p,'payment reversed');}else{$p=POSPayment::lockForUpdate()->findOrFail($id);$p->update(['status'=>'reversed']);foreach(Doc::where('store_id',$store)->where('type','invoice-payment')->get() as $d)if('receipt-'.($d->payload['request_id']??'')===$p->reference_number||$d->external_id===$p->reference_number){$v=$d->payload;$v['status']='reversed';$this->update($d,$user,$v,'payment reversed');}}
            $result=$this->create($store,$user,'payment-reversal',$key,['invoice_id'=>$invoice->external_id,'native_order_id'=>$order->id,'receipt'=>$data['receipt'],'amount'=>D::format($receipt['amount'],2),'method'=>$receipt['method'],'reason'=>$data['reason'],'date'=>$data['date'],'journal_id'=>$j->external_id,'status'=>'completed']);$this->sync($invoice,$order,$user);return $result;
        });
    }

    public function returnable(Doc $invoice,Order $order): array
    {
        $items=$order->items()->orderBy('id')->get();$weight=$items->sum(fn($i)=>D::units($i->total_price,2));$net=D::units($order->subtotal,2)-D::units($order->discount_amount,2);$tax=D::units($order->tax_amount,2);$rows=[];$through=0;$previousNet=0;$previousTax=0;$refunds=$this->refunds($invoice);
        foreach($items as $item){$through+=D::units($item->total_price,2);$n=$weight?intdiv($net*$through+intdiv($weight,2),$weight):0;$t=$weight?intdiv($tax*$through+intdiv($weight,2),$weight):0;$returned=0;
            foreach($refunds as $r)foreach($r->payload['lines']??[] as $l)if($l['order_item_id']===$item->id)$returned+=$l['quantity'];
            $original=BusinessImportMapping::where('store_id',$order->store_id)->where('source_table','ec_order_product')->where('target_id',$item->id)->value('source_id');if($original)foreach(Doc::where('store_id',$order->store_id)->where('type','return-item')->get() as $r)if((string)($r->payload['order_product_id']??'')===(string)$original)$returned+=(int)$r->payload['qty'];
            $rows[]=['id'=>$item->id,'name'=>$item->product_name,'product_id'=>$item->product_id,'variant'=>$item->product_variants['combination']??null,'quantity'=>$item->quantity,'returned'=>$returned,'remaining'=>max(0,$item->quantity-$returned),'net'=>$n-$previousNet,'tax'=>$t-$previousTax];$previousNet=$n;$previousTax=$t;
        }return BusinessCost::costs($invoice,$order,$rows);
    }

    public function refund(int $store,int $user,array $data): Doc
    {
        return DB::transaction(function()use($store,$user,$data){$invoice=$this->invoice($store,$data['invoice_id']);$order=$this->order($invoice);$key='refund-'.$data['request_id'];if($old=Doc::where('store_id',$store)->where('type','refund')->where('external_id',$key)->first()){if(($old->payload['invoice_id']??null)!==$invoice->external_id)$this->fail('This request belongs to another invoice.');return $old;}
            if(in_array($order->status,['cancelled','refunded'],true))$this->fail('This sale is already closed.');$available=collect($this->returnable($invoice,$order))->keyBy('id');$lines=[];$net=0;$tax=0;$cost=0;$seen=[];
            foreach($data['lines'] as $l){$id=(int)$l['order_item_id'];$q=(int)$l['quantity'];if(isset($seen[$id])||!isset($available[$id])||$q<1||$q>$available[$id]['remaining'])$this->fail('Return quantities exceed the unreturned sale items.');$seen[$id]=true;$row=$available[$id];$before=$row['returned'];$after=$before+$q;$n=intdiv($row['net']*$after+intdiv($row['quantity'],2),$row['quantity'])-intdiv($row['net']*$before+intdiv($row['quantity'],2),$row['quantity']);$t=intdiv($row['tax']*$after+intdiv($row['quantity'],2),$row['quantity'])-intdiv($row['tax']*$before+intdiv($row['quantity'],2),$row['quantity']);$net+=$n;$tax+=$t;
                if($l['restock']??false){$cost+=intdiv(($row['cost']??0)*$after+intdiv($row['quantity'],2),$row['quantity'])-intdiv(($row['cost']??0)*$before+intdiv($row['quantity'],2),$row['quantity']);if(!$row['product_id'])$this->fail('Deleted original product cannot be restocked. Choose no restocking for this line.');$variant=$row['variant']??($l['variant_name']??null);if(!$variant){$sourceLine=BusinessImportMapping::where('store_id',$store)->where('source_table','ec_order_product')->where('target_id',$id)->value('source_id');$original=\App\Models\BusinessImportRecord::where('store_id',$store)->where('source_table','ec_order_product')->where('source_id',(string)$sourceLine)->first();$product=Product::where('store_id',$store)->findOrFail($row['product_id']);foreach($product->variant_options??[] as $o)if((string)($o['source_id']??'')===(string)($original?->payload['product_id']??''))$variant=$o['name'];}(new BusinessOperations)->adjust($store,$user,['product_id'=>$row['product_id'],'variant_name'=>$variant,'quantity'=>$q,'note'=>'Customer return '.$invoice->payload['code']]);}
                $lines[]=['name'=>$row['name'],'variant'=>$row['variant']??($l['variant_name']??null),'order_item_id'=>$id,'quantity'=>$q,'restock'=>(bool)($l['restock']??false),'net'=>D::format($n,2),'tax'=>D::format($t,2)];
            }
            $shipping=($data['refund_shipping']??false)?D::units($order->shipping_amount,2):0;foreach($this->refunds($invoice) as $r)if(D::units($r->payload['shipping_amount']??'0',2)>0&&$shipping)$this->fail('Shipping has already been refunded.');$amount=$net+$tax+$shipping;$b=$this->balances($invoice,$order);if($amount<=0||$b['credited']+$amount>$b['total'])$this->fail('Refund exceeds the uncredited sale amount.');$cash=min($amount,$b['cash_available']);$transfer=min($cash,(int)($data['transfer_amount']??0));if($transfer<0)$this->fail('Invalid funds transfer.');$cash-=$transfer;$credit=$amount-$cash;$cashCode=match($data['method']){'cash'=>'1000','card'=>'1020',default=>'1010'};$originalNet=D::units($order->subtotal,2)-D::units($order->discount_amount,2);$originalTax=D::units($order->tax_amount,2);$box=$data['tax_box']??($originalTax===0?'1e':($originalTax===intdiv($originalNet*21+50,100)?'1a':($originalTax===intdiv($originalNet*9+50,100)?'1b':null)));if($tax&&!$box)$this->fail('The historical VAT rate needs review. Select the original VAT box explicitly.');
            $j=$this->journal($store,$user,$data['date'],'Credit '.$invoice->payload['code'],[['code'=>'1200','debit'=>$cost,'credit'=>0],['code'=>'5000','debit'=>0,'credit'=>$cost],['code'=>'4000','debit'=>$net,'credit'=>0,'box'=>$box,'base'=>-$net],['code'=>'2100','debit'=>$tax,'credit'=>0,'box'=>$box,'vat'=>-$tax],['code'=>'4010','debit'=>$shipping,'credit'=>0],['code'=>$cashCode,'debit'=>0,'credit'=>$cash],['code'=>'1100','debit'=>0,'credit'=>$credit]]);
            $d=$this->create($store,$user,'refund',$key,['code'=>'CN-'.strtoupper(substr($data['request_id'],0,8)),'invoice_id'=>$invoice->external_id,'native_order_id'=>$order->id,'lines'=>$lines,'restocked_cost'=>D::format($cost,2),'net_amount'=>D::format($net,2),'tax_amount'=>D::format($tax,2),'shipping_amount'=>D::format($shipping,2),'amount'=>D::format($amount,2),'cash_amount'=>D::format($cash,2),'transferred_amount'=>D::format($transfer,2),'credit_amount'=>D::format($credit,2),'method'=>$data['method'],'reason'=>$data['reason'],'date'=>$data['date'],'journal_id'=>$j->external_id,'status'=>'completed']);$this->sync($invoice,$order,$user);$order->refresh();$pos=POSTransaction::where('store_id',$store)->where('source_order_id',$order->id)->first();if($pos)$pos->update(['status'=>$order->payment_status==='refunded'?'refunded':'partial_refund']);if($order->payment_status==='refunded')$order->update(['status'=>'refunded']);return $d;
        });
    }
}
