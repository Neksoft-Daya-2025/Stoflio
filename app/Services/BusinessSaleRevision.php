<?php
namespace App\Services;
use App\Models\{BusinessDocument as Doc, Order, Customer};
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use App\Support\FixedDecimal as D;

class BusinessSaleRevision
{
    public function details(int $store,int $user,array $data): Doc
    {
        return DB::transaction(function()use($store,$user,$data){$life=new BusinessLifecycle;$invoice=$life->invoice($store,$data['invoice_id']);$order=$life->order($invoice);$p=\App\Support\InvoiceAddress::fillMissing($invoice, $order);
            $addressChanges = [];
            foreach (\App\Support\InvoiceAddress::FIELDS as $field => $column) {
                if (array_key_exists($field, $data) && (string) $data[$field] !== (string) ($p[$field] ?? '')) {
                    $addressChanges[$column] = $data[$field] ?? '';
                }
            }
            if ($addressChanges && $order->customer_id) {
                $customer = Customer::where('store_id', $store)->lockForUpdate()->find($order->customer_id);
                if ($customer) {
                    $billing = $customer->addresses()->where('type', 'billing')->orderByDesc('is_default')->orderBy('id')->first();
                    if ($billing) {
                        $billing->update($addressChanges + ['is_default' => true]);
                    } else {
                        $customer->addresses()->create($addressChanges + ['type' => 'billing', 'is_default' => true]);
                    }
                }
            }
            $p['billing_address_saved'] = true;
            if(isset($data['invoice_date'])) {
                $original = (string)($p['created_at'] ?? '');
                $p['created_at'] = $data['invoice_date'].substr($original,10);
            }
            $fields=['due_date','customer_name','customer_email','customer_phone','customer_address','customer_city','customer_zip_code','customer_country','customer_tax_id','description'];
            foreach($fields as $f)if(array_key_exists($f,$data))$p[$f]=$data[$f];$life->update($invoice,$user,$p,'billing details corrected: '.$data['reason']);
            $order->update(['customer_email'=>$p['customer_email']??$order->customer_email,'customer_phone'=>$p['customer_phone']??$order->customer_phone,'billing_address'=>$p['customer_address']??'','billing_city'=>$p['customer_city']??'','billing_postal_code'=>$p['customer_zip_code']??'','billing_country'=>$p['customer_country']??'']);return $invoice;
        });
    }

    public function revise(int $store,int $user,array $data,bool $cancel=false): Doc
    {
        return DB::transaction(function()use($store,$user,$data,$cancel){$life=new BusinessLifecycle;$invoice=$life->invoice($store,$data['invoice_id']);$key='revision-'.$data['request_id'];if($old=Doc::where('store_id',$store)->where('type','sale-edit')->where('external_id',$key)->first()){if(($old->payload['invoice_id']??null)!==$invoice->external_id)$life->fail('This request belongs to another invoice.');return $old;}$order=$life->order($invoice);if($life->refunds($invoice)->isNotEmpty())$life->fail('This sale already has returns. Finish the existing return and create a separate new sale.');$returnable=$life->returnable($invoice,$order);foreach($returnable as $l)if($l['returned'])$life->fail('This imported sale already has a customer return; it cannot be reissued automatically.');
            $lines=array_map(fn($l)=>['order_item_id'=>$l['id'],'quantity'=>$l['quantity'],'restock'=>(bool)($data['restock']??true),'variant_name'=>$data['variant_names'][$l['id']]??null],$returnable);
            $transferred=$cancel?0:min($life->balances($invoice,$order)['cash_available'],D::units((string)$data['total'],2));$refund=$life->refund($store,$user,['invoice_id'=>$invoice->id,'request_id'=>$data['request_id'],'date'=>$data['date'],'method'=>$data['method'],'reason'=>($cancel?'Cancellation: ':'Revision: ').$data['reason'],'lines'=>$lines,'refund_shipping'=>true,'transfer_amount'=>$transferred]);$replacement=null;
            if(!$cancel){$sale=(new BusinessSale)->sell($store,$user,['request_id'=>$data['request_id'].'-replacement','customer_id'=>$data['customer_id']??$order->customer_id??'walk-in','payment_method'=>'credit','items'=>$data['items'],'total'=>$data['total']]);$replacement=Doc::where('store_id',$store)->where('type','invoice')->where('external_id','new-order-'.$sale->source_order_id)->firstOrFail();$transferred=D::units($refund->payload['transferred_amount'],2);if($transferred)(new BusinessInvoice)->payment($store,$user,['invoice_id'=>$replacement->id,'request_id'=>$data['request_id'].'-transfer','amount'=>D::format($transferred,2),'method'=>'credit_transfer','received_at'=>$data['date'],'reference'=>'Funds transferred from '.$invoice->payload['code']]);$p=$replacement->fresh()->payload;$p['replaces_invoice_id']=$invoice->external_id;$life->update($replacement,$user,$p,'replacement invoice linked');}
            $p=$invoice->fresh()->payload;$p['status']=$cancel?'cancelled':'replaced';$p['replacement_invoice_id']=$replacement?->external_id;$life->update($invoice,$user,$p,$cancel?'sale cancelled':'sale revised');$order->update(['status'=>'cancelled']);
            return $life->create($store,$user,'sale-edit',$key,['invoice_id'=>$invoice->external_id,'native_order_id'=>$order->id,'replacement_invoice_id'=>$replacement?->external_id,'replacement_document_id'=>$replacement?->id,'credit_note_id'=>$refund->external_id,'transferred_amount'=>D::format($transferred,2),'refund_due'=>D::format(D::units($refund->payload['cash_amount'],2),2),'reason'=>$data['reason'],'date'=>$data['date'],'status'=>$cancel?'cancelled':'reissued']);
        });
    }
}
