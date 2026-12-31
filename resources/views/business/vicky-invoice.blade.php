<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Factuur {{ $invoice['code'] ?? '' }}</title>
<style>
@page { margin: 28px 32px; }
* { box-sizing: border-box; }
body { margin: 0; color: #111; background: white; font: 11px/1.45 "DejaVu Sans", Arial, sans-serif; }
.invoice-page { position: relative; width: 100%; margin: 0 auto; padding: 12px; }
table { width: 100%; border-collapse: collapse; }
.top td { vertical-align: top; } .contact { width: 36%; font-size: 9px; overflow-wrap: anywhere; }
.logo { width: 28%; text-align: center; padding: 0 8px; } .logo img { width: 100%; max-width: 155px; max-height: 90px; object-fit: contain; }
.company { width: 36%; text-align: right; font-size: 10px; } .company strong.title { font-size: 17px; }
.bank { margin-top: 12px; } .payments { margin: 12px 0 0 auto; width: 90px; text-align: left; line-height: 2; }
.box { display: inline-block; width: 11px; height: 11px; border: 1px solid #222; margin-right: 7px; }
.customer { width: 50%; margin: 12px 0 12px auto; min-height: 66px; }
.customer div { border-bottom: 1px solid #777; min-height: 22px; padding: 3px 0; overflow-wrap: anywhere; }
.meta { margin: 12px 0 8px; font-size: 15px; } .meta td { width: 50%; } .right { text-align: right; }
.meta span { display: inline-block; border-bottom: 1px solid #333; min-width: 140px; padding: 0 6px; font-size: 12px; }
.status { height: 0; } .stamp { position: absolute; top: 42%; left: 28%; transform: rotate(-20deg); font-size: 46px; color: rgba(120, 0, 0, .18); border: 4px solid rgba(120, 0, 0, .18); padding: 10px 24px; text-transform: uppercase; pointer-events: none; }
.items { table-layout: fixed; } .items td, .items th { border: 1px solid #333; padding: 4px 5px; overflow-wrap: anywhere; }
.items th { background: #f4f4f4; font-size: 10px; text-align: center; } .items td { vertical-align: top; }
.qty { width: 12%; text-align: center; } .description { width: 52%; } .price, .amount { width: 18%; text-align: right; }
.product-name { font-weight: bold; } .product-meta { font-size: 9px; white-space: pre-wrap; } .blank td { height: 22px; }
thead { display: table-header-group; } tr { page-break-inside: avoid; }
.bottom { margin-top: 10px; page-break-inside: avoid; } .bottom > tbody > tr > td { vertical-align: top; }
.terms { width: 62%; font-size: 8px; padding-right: 16px; line-height: 1.6; } .totals-wrap { width: 38%; }
.totals td { border: 1px solid #333; padding: 5px 7px; } .totals td:last-child { text-align: right; white-space: nowrap; }
.total { font-weight: bold; font-size: 12px; } .footer { font-size: 9px; text-align: center; margin-top: 14px; } .note { white-space: pre-wrap; }
/* Same A4 content width and margins in the website preview and downloaded PDF. */
@media screen { body { padding: 28px 32px; } }
@if(!empty($posPrint))
@page { size: A4 portrait; }
@media screen {
 body { background:#edf2f5; padding:16px; }
 .invoice-page,.print-tools { max-width:730px; margin:auto; }
 .invoice-page { background:white; box-shadow:0 4px 24px #132d3914; }
 .print-tools { display:flex; align-items:center; gap:8px; margin-bottom:16px; }
 .print-tools a,.print-tools button { display:inline-flex; justify-content:center; align-items:center; gap:7px; min-height:42px; padding:8px 12px; border-radius:10px; font:600 13px/1.25 Arial,sans-serif; background:white; color:#203b38; border:1px solid #cfdcda; text-decoration:none; cursor:pointer; box-shadow:0 1px 2px #1028270a; transition:background .15s; }
 .print-tools a:hover { color:#065f46; background:#ecfdf5; border-color:#80c9ae; }
 .print-tools svg { flex:none; color:#047857; }
 .print-tools .pos-link { margin-right:auto; }
 .print-tools button { background:#047857; color:white; border-color:#047857; }
 .print-tools button svg { color:inherit; }
 .print-tools button:hover { background:#065f46; }
 .print-tools :focus-visible { outline:3px solid #0d9488; outline-offset:2px; }

}
@media screen and (max-width:700px) {
 body { padding:12px; }
 .print-tools { display:grid; grid-template-columns:1fr 1fr; }
 .print-tools .pos-link { margin-right:0; }
 .print-tools a,.print-tools button { padding:7px 4px; font-size:12px; gap:4px; text-align:center; }
 .print-tools button:last-child:nth-child(3) { grid-column:1/-1; }
}
@media print { .print-tools { display:none!important; } }
@endif
</style></head><body>
@if(!empty($posPrint))
<nav class="print-tools" aria-label="Invoice actions">
@if(!empty($downloadId))<a href="{{ route('business.invoice.share', $downloadId) }}">Share on WhatsApp</a>@endif
<a href="{{ route('dashboard') }}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z"/></svg>Back to Dashboard</a>
<a class="pos-link" href="{{ route('pos.index') }}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>Back to POS</a>
@if(!empty($downloadId))<a href="{{ url('/business/invoice/'.$downloadId.'/download') }}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>Download PDF</a>@endif
<button type="button" onclick="window.print()"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 12h1"/></svg>Print invoice</button>
</nav>
@if($autoPrint)
<script>window.addEventListener('load', () => window.print(), {once:true});</script>
@endif
@endif
@php
    $money = fn($value) => number_format((float)($value ?? 0), 2, '.', ',').' €';
    // Parse the calendar date only; never convert an invoice date between timezones.
    $rawDate = (string)($invoice['created_at'] ?? '');
    $date = preg_match('/^(\d{4})-(\d{2})-(\d{2})/', $rawDate, $parts) && checkdate((int)$parts[2], (int)$parts[3], (int)$parts[1])
        ? \DateTimeImmutable::createFromFormat('!Y-m-d', substr($rawDate, 0, 10))->format('F d, Y') : $rawDate;
    $items = collect($items);
@endphp
<main class="invoice-page">
<table class="top"><tr>
<td class="contact">
    @foreach(['address','city','country','phone','mobile','instagram','email','website'] as $key)<div>{{ $branding[$key] ?? '' }}</div>@endforeach
    <div class="bank">IBAN: {{ $branding['iban'] }}<br>BTW: {{ $branding['vat'] }}<br>KvK: {{ $branding['kvk'] }}</div>
</td>
<td class="logo">@if($branding['logo'])<img src="{{ $branding['logo'] }}" alt="Vicky Fashion">@else<strong>{{ $store->name }}</strong>@endif</td>
<td class="company"><strong class="title">Nieuwe Gegevens!</strong><div>{{ $branding['company'] }}</div><div><strong>IBAN:</strong> {{ $branding['iban'] }}</div><div><strong>BTW:</strong> {{ $branding['vat'] }}</div><div><strong>KvK:</strong> {{ $branding['kvk'] }}</div>
<div class="payments">@foreach(['Contant','Credit','Bank','Pin'] as $method)<div><span class="box"></span>{{ $method }}</div>@endforeach</div>
</td></tr></table>
<div class="customer"><div>{{ $invoice['customer_name'] ?? '' }}</div><div>{{ $invoice['customer_address'] ?? '' }} {{ $invoice['customer_zip_code'] ?? '' }} {{ $invoice['customer_city'] ?? '' }} {{ $invoice['customer_country'] ?? '' }}</div><div>{{ $invoice['customer_email'] ?? '' }} {{ $invoice['customer_phone'] ?? '' }}</div>@if(!empty($invoice['customer_tax_id']))<div>BTW: {{ $invoice['customer_tax_id'] }}</div>@endif</div>
<table class="meta"><tr><td>Factuur: <span>{{ $invoice['code'] ?? '' }}</span></td><td class="right">Datum: <span>{{ $date }}</span></td></tr></table>
@if(!empty($invoice['status']))<div class="status"><span class="stamp">{{ $invoice['status'] }}</span></div>@endif
@if(!empty($invoice['due_date']))<div class="right">Vervaldatum: {{ $invoice['due_date'] }}</div>@endif
<table class="items"><thead><tr><th class="qty">Aantal</th><th class="description">Omschrijving</th><th class="price">Prijs</th><th class="amount">Bedrag</th></tr></thead><tbody>
@foreach($items as $item)
@php($options = is_array($item['options'] ?? null) ? $item['options'] : (json_decode($item['options'] ?? '{}', true) ?: []))
<tr><td class="qty">{{ $item['qty'] ?? 0 }}</td><td><div class="product-name">{{ $item['name'] ?? '' }}</div>
@if(!empty($options['sku']))<div class="product-meta">SKU: {{ $options['sku'] }}</div>@endif
@foreach(['attributes','product_options'] as $key)@if(!empty($options[$key]))<div class="product-meta">{{ is_array($options[$key]) ? json_encode($options[$key], JSON_UNESCAPED_UNICODE) : $options[$key] }}</div>@endif
@endforeach
@if(!empty($item['description']))<div class="product-meta">{{ $item['description'] }}</div>@endif
</td><td class="price">{{ $money($item['price'] ?? 0) }}</td><td class="amount">{{ $money((float)($item['price'] ?? 0) * (float)($item['qty'] ?? 0)) }}</td></tr>
@endforeach
{{-- A short invoice keeps the original ruled stationery without adding an empty second page. --}}
@for($row = $items->count(); $row < 8; $row++)<tr class="blank"><td>&nbsp;</td><td></td><td></td><td></td></tr>@endfor
</tbody></table>
<table class="bottom"><tr><td class="terms">
<div>1. Goederen moeten binnen 8 dagen voldaan zijn.</div><div>2. Aansprakelijkheid blijft beperkt tot de factuurwaarde.</div><div>3. Geleverde goederen blijven eigendom van {{ $branding['company'] }} tot volledige betaling.</div><div>4. Op alle prijzen zijn de algemene voorwaarden van toepassing.</div>
</td><td class="totals-wrap"><table class="totals">
@foreach(['Subtotaal'=>'sub_total','Korting'=>'discount_amount','Verzending'=>'shipping_amount','BTW'=>'tax_amount','Betaalkosten'=>'payment_fee','Totaal'=>'amount'] as $label=>$field)
@if(in_array($field, ['sub_total','tax_amount','amount']) || (float)($invoice[$field] ?? 0) != 0)<tr @if($field==='amount')class="total"@endif><td>{{ $label }}</td><td>{{ $field==='discount_amount' ? '−' : '' }}{{ $money($invoice[$field] ?? 0) }}</td></tr>@endif
@endforeach
</table></td></tr></table>
@if(!empty($invoice['description']))<p class="note">{{ $invoice['description'] }}</p>@endif
<div class="footer">@if(!empty($invoice['payment_method']))Betaalmethode: {{ $invoice['payment_method'] }} | @endif @if(!empty($invoice['status']))Status: {{ $invoice['status'] }} | @endif Bedankt voor uw aankoop bij Vicky Fashion.</div>
</main>@if(!empty($posPrint))<script defer src="/invoice-whatsapp-direct.js?v=1"></script>@endif
</body></html>
