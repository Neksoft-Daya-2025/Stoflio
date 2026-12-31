<?php
namespace App\Services;
use App\Models\{BusinessDocument as Doc,BusinessDocumentAudit,Product,Store,Customer,POSSettings,POSTransaction,POSTransactionItem,POSPayment,Order,OrderItem};
use App\Support\FixedDecimal as D;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
class BusinessSale {
 public static function rates($store, $default): array {
    return \App\Models\Tax::where('store_id',$store)->where('is_active',true)
        ->where('type','percentage')->whereBetween('rate',[0,100])->pluck('rate')
        ->prepend($default)->map(fn($r)=>(float)$r)->unique()->values()->all();
 }
 public static function rate($store, $default, array $data) {
    $rate = $data['extras']['rate'] ?? $default;
    if (!empty($data['extras']['export']) && (float)$rate !== 0.0) {
        throw ValidationException::withMessages(['tax'=>'Export requires the configured zero rate.']);
    }
    if ((float)$rate !== (float)$default && !in_array((float)$rate,self::rates($store,$default),true)) {
        throw ValidationException::withMessages(['tax'=>'Select an active store tax rate.']);
    }
    return $rate;
 }

 private function fail(string $message):never {throw ValidationException::withMessages(['items'=>$message]);}
 private function document(int $store,int $user,string $type,string $key,array $p):Doc {return (new BusinessLifecycle)->create($store,$user,$type,$key,$p);}
 // Called after locking the store row in the sale transaction.
 private function invoiceCode(Store $shop, int $orderId): string
 {
     if ($shop->slug !== 'vicky-fashion') {
         return 'SF-INV-'.str_pad((string)$orderId,7,'0',STR_PAD_LEFT);
     }
     // Continue the imported INV-457 series independently of historical outliers.
     $used = [];
     foreach (Doc::where('store_id', $shop->id)->where('type', 'invoice')->lockForUpdate()->get(['payload']) as $invoice) {
         $used[strtoupper(trim($invoice->payload['code'] ?? ''))] = true;
     }
     $next = 458;
     while (isset($used['INV-'.$next])) ++$next;
     return 'INV-'.$next;
 }

 private function checkCartStock(array $lines): void
 {
     $products = [];
     $variants = [];
     foreach ($lines as $line) {
         $product = $line['product'];
         $id = $product->id;
         $products[$id]['product'] = $product;
         $products[$id]['quantity'] = ($products[$id]['quantity'] ?? 0) + $line['quantity'];
         if ($line['variant'] !== null) {
             $name = $line['variant'];
             $variants[$id][$name] = ($variants[$id][$name] ?? 0) + $line['quantity'];
         }
     }

     $shortages = [];
     foreach ($products as $id => $entry) {
         $product = $entry['product'];
         $requested = $entry['quantity'];
         if ($requested > $product->stock) {
             $shortages[] = sprintf('%s: %d available, %d requested.', $product->name, $product->stock, $requested);
         }
         foreach ($product->variant_options ?? [] as $option) {
             $name = $option['name'] ?? '';
             $requested = $variants[$id][$name] ?? 0;
             $available = (int) ($option['stock'] ?? $option['quantity'] ?? 0);
             if ($requested > 0 && $requested > $available) {
                 $shortages[] = sprintf('%s (%s): %d available, %d requested.', $product->name, $name, $available, $requested);
             }
         }
     }
     if ($shortages) {
         $this->fail(implode(' ', $shortages).' Use Edit order to update the quantities.');
     }
 }

 public function sell(int $store,int $user,array $data):POSTransaction {return DB::transaction(function()use($store,$user,$data){
  $shop=Store::lockForUpdate()->findOrFail($store);$key='sale-'.$data['request_id'];$existing=Doc::where('store_id',$store)->where('type','sale-payment')->where('external_id',$key)->first();if($existing)return POSTransaction::where('store_id',$store)->findOrFail($existing->payload['native_transaction_id']);
  $settings=POSSettings::getSettings($store);$rate=self::rate($store,$settings->tax_rate,$data);$customer=($data['customer_id']??'walk-in')==='walk-in'?null:Customer::where('store_id',$store)->findOrFail($data['customer_id']);if(!$customer&&!$settings->enable_guest_checkout)$this->fail('Choose a customer.');
  $allowed=BusinessCatalogue::importedPosIds($store);$lines=[];$subtotal=0;foreach($data['items'] as $item){$product=Product::where('store_id',$store)->lockForUpdate()->findOrFail($item['productId']);if(!$product->is_active&&!in_array($product->id,$allowed,true))$this->fail('This product is not available for sale.');$variant=null;$option=null;if($product->variants){$name=$item['variant']['combination']??null;if(!$name&&isset($item['variant']['options']))$name=implode(' - ',array_map(fn($v)=>$item['variant']['options'][$v['name']]??'', $product->variants));foreach($product->variant_options??[] as $o)if(($o['name']??'')===$name)$option=$o;if(!$option)$this->fail('Choose a valid colour and size for '.$product->name);$variant=$option['name'];}
   $price=isset($option['price'])&&D::units((string)$option['price'],2)>0?$option['price']:$product->price;$sale=$option['sale_price']??null;if($option===null||empty($option['price']))$sale=$sale??$product->sale_price;if($sale!==null&&D::units((string)$sale,2)>0)$price=$sale;$unit=D::units((string)$price,2);if($unit<0)$this->fail('Invalid product price.');$quantity=(int)$item['quantity'];if($quantity<1||$unit>intdiv(9999999999,max(1,$quantity)))$this->fail('Sale exceeds the supported monetary range.');$net=$unit*$quantity;$subtotal+=$net;if($subtotal>9999999999)$this->fail('Sale exceeds the supported monetary range.');$lines[]=['product'=>$product,'variant'=>$variant,'quantity'=>$quantity,'unit'=>$unit,'net'=>$net,'cost'=>BusinessCost::unit($store,$product,$option)];}
  $this->checkCartStock($lines);
  $hold=null;if(!empty($data['hold_id'])){$hold=Doc::where('store_id',$store)->where('type','hold')->lockForUpdate()->findOrFail($data['hold_id']);if(($hold->payload['status']??'')!=='draft')$this->fail('This held sale has already been completed.');}
  $discount=intdiv($subtotal*D::units((string)$settings->default_discount,2)+5000,10000);$fixed=$hold?->payload['discount_amount']??$data['discount']??null;if($fixed!==null)$discount=D::units((string)$fixed,2);if($discount<0||$discount>$subtotal)$this->fail('Discount exceeds the current cart.');$net=$subtotal-$discount;$tax=intdiv($net*D::units((string)$rate,2)+5000,10000);$total=$net+$tax;if(D::units((string)$data['total'],2)!==$total)$this->fail('Prices or POS settings changed. Return to the cart and review the updated total.');
  $method=$data['payment_method'];$paid=$method!=='credit';$received=$paid?D::units((string)($data['amount_received']??D::format($total,2)),2):0;if($paid&&$received<$total)$this->fail('Amount received is less than the total.');
  $addresses=[];foreach(['shipping','billing'] as $prefix)foreach(['address','city','state','postal_code','country'] as $field)$addresses[$prefix.'_'.$field]='';$billing = \App\Support\InvoiceAddress::snapshot($customer);
  foreach (\App\Support\InvoiceAddress::FIELDS as $field => $column) {
      $addresses['billing_'.$column] = $billing[$field];
  }
  $order=Order::create($addresses+['store_id'=>$store,'order_number'=>Order::generateOrderNumber(),'customer_id'=>$customer?->id,'status'=>'completed','payment_status'=>$paid?'paid':'pending','customer_email'=>$customer?->email??'','customer_phone'=>$customer?->phone,'customer_first_name'=>$customer?->first_name??'Walk-in','customer_last_name'=>$customer?->last_name??'','subtotal'=>D::format($subtotal,2),'tax_amount'=>D::format($tax,2),'discount_amount'=>D::format($discount,2),'shipping_amount'=>'0.00','total_amount'=>D::format($total,2),'payment_method'=>$method,'notes'=>'Internal point of sale']);
  $transaction=POSTransaction::create(['store_id'=>$store,'transaction_number'=>'SF-POS-'.str_pad((string)$order->id,7,'0',STR_PAD_LEFT),'customer_id'=>$customer?->id,'cashier_id'=>$user,'subtotal'=>D::format($subtotal,2),'tax'=>D::format($tax,2),'discount'=>D::format($discount,2),'total'=>D::format($total,2),'status'=>'completed']);$transaction->forceFill(['source_order_id'=>$order->id])->save();
  $invoice=$this->document($store,$user,'invoice','new-order-'.$order->id,$billing+['code'=>$this->invoiceCode($shop, $order->id),'reference_id'=>$order->id,'native_order_id'=>true,'is_export'=>!empty($data['extras']['export']),'description'=>trim((!empty($data['extras']['export'])?'Export (0% VAT) ':'').($data['extras']['note']??'')),'tax_rate'=>$rate,'customer_name'=>trim($order->customer_first_name.' '.$order->customer_last_name),'customer_email'=>$customer?->email,'customer_phone'=>$customer?->phone,'sub_total'=>D::format($subtotal,2),'tax_amount'=>D::format($tax,2),'shipping_amount'=>'0.00','discount_amount'=>D::format($discount,2),'amount'=>D::format($total,2),'status'=>$paid?'completed':'pending','created_at'=>($data['extras']['invoice_date'] ?? now()->toDateString()).' '.now()->toTimeString()]);
  $costLines=[];$cumulative=0;$allocatedDiscount=0;$allocatedTax=0;foreach($lines as $i=>$line){$cumulative+=$line['net'];$throughDiscount=$subtotal?intdiv($discount*$cumulative+intdiv($subtotal,2),$subtotal):0;$lineDiscount=$throughDiscount-$allocatedDiscount;$allocatedDiscount=$throughDiscount;$throughTax=($subtotal-$discount)?intdiv($tax*($cumulative-$throughDiscount)+intdiv($subtotal-$discount,2),$subtotal-$discount):0;$lineTax=$throughTax-$allocatedTax;$allocatedTax=$throughTax;
   (new BusinessOperations)->adjust($store,$user,['product_id'=>$line['product']->id,'variant_name'=>$line['variant'],'quantity'=>-$line['quantity'],'note'=>'POS '.$transaction->transaction_number]);
   $values=['product_id'=>$line['product']->id,'product_name'=>$line['product']->name,'quantity'=>$line['quantity']];$orderItem=OrderItem::create($values+['order_id'=>$order->id,'product_sku'=>$line['product']->sku,'product_price'=>D::format($line['unit'],2),'unit_price'=>D::format($line['unit'],2),'total_price'=>D::format($line['net'],2),'product_variants'=>$line['variant']?['combination'=>$line['variant']]:[]]);POSTransactionItem::create($values+['transaction_id'=>$transaction->id,'variant_name'=>$line['variant'],'price'=>D::format($line['unit'],2),'tax'=>D::format($lineTax,2),'discount'=>D::format($lineDiscount,2),'total'=>D::format($line['net']-$lineDiscount+$lineTax,2)]);
   $costLines[$orderItem->id]=$line['cost']*$line['quantity'];$this->document($store,$user,'invoice-item',$invoice->external_id.'-'.$i,['invoice_id'=>$invoice->external_id,'name'=>$line['product']->name,'description'=>$line['variant'],'qty'=>$line['quantity'],'price'=>D::format($line['unit'],2),'tax_amount'=>D::format($lineTax,2),'discount_amount'=>D::format($lineDiscount,2),'amount'=>D::format($line['net']-$lineDiscount+$lineTax,2)]);
  }
  if($paid)POSPayment::create(['transaction_id'=>$transaction->id,'payment_method'=>$method,'amount'=>D::format($total,2),'change_amount'=>D::format($received-$total,2),'status'=>'completed','reference_number'=>$data['reference_number']??$transaction->transaction_number]);
  if($customer){$customer->increment('total_orders');if($paid)$customer->increment('total_spent',D::format($total,2));}
  $journal=null;$company=Doc::where('store_id',$store)->where('type','accounting-company')->first();if($company&&$total>0){$accounts=Doc::where('store_id',$store)->where('type','account')->get()->keyBy(fn($a)=>(string)$a->payload['code']);$cash=match($method){'cash'=>'1000','card'=>'1020',default=>'1010'};$journalLines=[];$add=function($code,$debit,$credit,$box=null,$base=0,$vat=0)use(&$journalLines,$accounts){if(!$debit&&!$credit)return;if(!isset($accounts[$code]))$this->fail('A required accounting account is missing.');$journalLines[]=['account_id'=>$accounts[$code]->id,'debit'=>D::format($debit,2),'credit'=>D::format($credit,2),'tax_box'=>$box,'tax_base'=>D::format($base,2),'tax_value'=>D::format($vat,2)];};$add('1100',$total,0);$add('4000',0,$net,$rate==21?'1a':($rate==9?'1b':'1e'),$net,0);$add('2100',0,$tax,$rate==21?'1a':($rate==9?'1b':'1e'),0,$tax);$cogs=array_sum($costLines);$add('5000',$cogs,0);$add('1200',0,$cogs);if($paid){$add($cash,$total,0);$add('1100',0,$total);}$journal=(new BusinessOperations)->journal($store,$user,['entry_date'=>now()->toDateString(),'reference'=>$invoice->payload['code'],'description'=>'POS '.$transaction->transaction_number,'lines'=>$journalLines]);}
  if($hold){$before=$hold->payload;$after=$before;$after['status']='completed';$after['native_transaction_id']=$transaction->id;BusinessDocumentAudit::create(['store_id'=>$store,'document_id'=>$hold->id,'user_id'=>$user,'action'=>'held sale completed','before'=>$before,'after'=>$after]);$hold->update(['payload'=>$after]);}
  $this->document($store,$user,'sale-payment',$key,['native_transaction_id'=>$transaction->id,'native_order_id'=>$order->id,'invoice_id'=>$invoice->external_id,'journal_id'=>$journal?->external_id,'cost_lines'=>$costLines,'method'=>$method,'amount'=>D::format($paid?$total:0,2),'status'=>$paid?'completed':'unpaid']);return $transaction;
 });}
}
