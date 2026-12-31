<?php
namespace App\Services;
use App\Models\{BusinessDocument as Doc,BusinessImportMapping,BusinessImportRecord,Product};
use App\Support\FixedDecimal as D;
class BusinessCost
{
    public static function unit(int $store,Product $product,?array $option): int
    {
        $variantKey=isset($option['name'])?'product-'.$product->id.'-'.substr(hash('sha256',$option['name']),0,32):null;$native=$variantKey?Doc::where('store_id',$store)->where('type','inventory-cost')->where('external_id',$variantKey)->first():null;$native=$native??Doc::where('store_id',$store)->where('type','inventory-cost')->where('external_id','product-'.$product->id)->first();if($native)return D::units($native->payload['unit_cost'],2);
        $ids=isset($option['source_id'])?[(string)$option['source_id']]:BusinessImportMapping::where('store_id',$store)->where('source_table','ec_products')->where('target_id',$product->id)->pluck('source_id')->all();
        $source=BusinessImportRecord::where('store_id',$store)->where('source_table','ec_products')->whereIn('source_id',$ids)->get()->sortBy(fn($r)=>(bool)($r->payload['is_variation']??false))->first();$value=$source?->payload['cost_per_item']??'0';return D::units(number_format((float)$value,2,'.',''),2);
    }
    public static function received(int $store,int $user,int $product,string $cost,?string $variant=null): void
    {
        $key='product-'.$product.($variant===null?'':'-'.substr(hash('sha256',$variant),0,32));$life=new BusinessLifecycle;$doc=Doc::where('store_id',$store)->where('type','inventory-cost')->where('external_id',$key)->lockForUpdate()->first();$p=['native_product_id'=>$product,'variant_name'=>$variant,'unit_cost'=>$cost,'basis'=>'Latest received purchase cost'];if($doc)$life->update($doc,$user,$p,'received cost updated');else$life->create($store,$user,'inventory-cost',$key,$p);
    }
    public static function costs(\App\Models\BusinessDocument $invoice,\App\Models\Order $order,array $rows): array
    {
        $sales=Doc::where('store_id',$order->store_id)->where('type','sale-payment')->get()->first(fn($s)=>($s->payload['invoice_id']??null)===$invoice->external_id);
        if(isset($sales?->payload['cost_lines'])){foreach($rows as &$r)$r['cost']=(int)($sales->payload['cost_lines'][$r['id']]??0);unset($r);return $rows;}
        $source=Doc::where('store_id',$order->store_id)->where('type','accounting-source')->get()->first(fn($s)=>($s->payload['source_key']??'')==='order:'.$invoice->payload['reference_id']);$account=Doc::where('store_id',$order->store_id)->where('type','account')->get()->first(fn($a)=>(string)($a->payload['code']??'')==='5000');$cost=0;
        if($source&&$account)foreach(Doc::where('store_id',$order->store_id)->where('type','journal-line')->get() as $line){$p=$line->payload;if(($p['entry_id']??null)===($source->payload['current_entry_id']??null)&&($p['account_id']??null)===$account->external_id)$cost+=D::units($p['debit'],2)-D::units($p['credit'],2);}
        // Legacy journals retain total COGS, without per-item cost snapshots.
        $weight=array_sum(array_column($rows,'net'));$through=0;$prior=0;foreach($rows as &$r){$through+=$r['net'];$allocated=$weight?intdiv($cost*$through+intdiv($weight,2),$weight):0;$r['cost']=$allocated-$prior;$r['cost_basis']='Original journal COGS allocated by net line value';$prior=$allocated;}unset($r);return $rows;
    }
}
