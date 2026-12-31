<?php
namespace App\Services;
use App\Models\BusinessDocument as Doc;
use App\Support\FixedDecimal as D;
class BusinessReporting
{
    public static function refundTotals(int $store): array
    {
        $totals=[];foreach(Doc::where('store_id',$store)->where('type','refund')->get() as $d){$p=$d->payload;$id=$p['native_order_id'];$totals[$id]=($totals[$id]??0)+D::units($p['amount'],2);}return $totals;
    }
}
