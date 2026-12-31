<!doctype html>
<html><head><meta charset="utf-8"><title>Invoice {{ $invoice['code'] ?? '' }}</title>
<style>
@page { margin: 36px 40px; }
body { font-family: DejaVu Sans, sans-serif; font-size: 10px; color: #242424; }
h1 { font-size: 24px; margin: 0 0 6px; } h2 { font-size: 16px; margin: 0 0 8px; }
.header { width: 100%; margin-bottom: 26px; } .right { text-align: right; }
.bill { margin-bottom: 26px; line-height: 1.6; } .label { color: #666; text-transform: uppercase; font-size: 9px; }
.items { width: 100%; border-collapse: collapse; table-layout: fixed; }
.items th { background: #f1f1f1; text-align: left; font-size: 9px; }
.items th, .items td { padding: 9px 6px; border-bottom: 1px solid #ddd; word-wrap: break-word; }
.items th.number, .items td.number { text-align: right; }
thead { display: table-header-group; } tr { page-break-inside: avoid; }
.totals { width: 48%; margin: 20px 0 0 auto; border-collapse: collapse; }
.totals td { padding: 5px 0; } .total td { border-top: 1px solid #555; font-weight: bold; font-size: 12px; padding-top: 10px; }
.note { margin-top: 25px; color: #666; font-size: 9px; white-space: pre-wrap; }
</style></head><body>
@php($money = fn($v) => '€ ' . number_format((float)($v ?? 0), 2, '.', ','))
<table class="header"><tr><td><h1>{{ $store->name }}</h1><span class="label">Invoice</span></td><td class="right"><h2>{{ $invoice['code'] ?? '' }}</h2><div>{{ $invoice['created_at'] ?? '' }}</div><div>{{ ucfirst($invoice['status'] ?? '') }}</div></td></tr></table>
@if(!empty($invoice['due_date']))<div class="right">Payment due: {{ $invoice['due_date'] }}</div>@endif
<div class="bill"><div class="label">Bill to</div>
@foreach(['customer_name','customer_email','customer_phone','customer_address','customer_zip_code','customer_city','customer_country','customer_tax_id'] as $field)
@if(!empty($invoice[$field]))<div>{{ $invoice[$field] }}</div>@endif
@endforeach
</div>
<table class="items"><thead><tr><th style="width:43%">Description</th><th class="number" style="width:9%">Qty</th><th class="number" style="width:23%">Unit price<br>(excl. VAT)</th><th class="number" style="width:25%">Line total<br>(excl. VAT)</th></tr></thead><tbody>
@foreach($items as $item)<tr><td>{{ $item['name'] ?? '' }}@if(!empty($item['description']))<div>{{ $item['description'] }}</div>@endif</td><td class="number">{{ $item['qty'] ?? 0 }}</td><td class="number">{{ $money($item['price'] ?? 0) }}</td><td class="number">{{ $money((float)($item['price'] ?? 0) * (float)($item['qty'] ?? 0)) }}</td></tr>@endforeach
</tbody></table>
<table class="totals">
@foreach(['Subtotal'=>'sub_total','VAT'=>'tax_amount','Shipping'=>'shipping_amount','Payment fee'=>'payment_fee','Discount'=>'discount_amount','Total'=>'amount'] as $label=>$field)
<tr @if($field==='amount')class="total"@endif><td>{{ $label }}</td><td class="right">{{ $money($invoice[$field] ?? 0) }}</td></tr>
@endforeach
</table>
@if(!empty($invoice['description']))<p class="note">{{ $invoice['description'] }}</p>@endif
</body></html>
