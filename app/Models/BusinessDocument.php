<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class BusinessDocument extends Model {protected $guarded=['id'];protected $casts=['payload'=>'encrypted:array'];protected $hidden=['payload'];
 public static function forOrder(Order $order): ?self {
  $sourceId=BusinessImportMapping::where('store_id',$order->store_id)->where('source_table','ec_orders')->where('target_table','orders')->where('target_id',$order->id)->value('source_id');
  return self::where('store_id',$order->store_id)->where('type','invoice')->get()->first(function($invoice)use($order,$sourceId){
   $p=$invoice->payload;
   return !empty($p['native_order_id']) ? (string)($p['reference_id']??'')===(string)$order->id : $sourceId!==null && (string)($p['reference_id']??'')===(string)$sourceId;
  });
 }
 public static function fromSource(string $type,array $payload):array {
  if($type==='journal-line'){foreach(['debit','credit','tax_base','tax_value'] as $field)if(isset($payload[$field])){if(!preg_match('/^-?\d+$/',(string)$payload[$field]))throw new \RuntimeException('Original accounting values must be integer cents');$payload[$field]=\App\Support\FixedDecimal::format((int)$payload[$field],2);}$payload['source_amount_unit']='integer cents converted to EUR';}
  return $payload;
 }
 public const TYPES=['inventory-cost'=>'__inventory_cost','content-revision'=>'__content_revisions','refund'=>'__native_refunds','payment-reversal'=>'vicky_pos_payment_reversals','sale-edit'=>'vicky_pos_sale_revisions','invoice-payment'=>'vicky_pos_customer_payments','bank-account'=>'va_bank_accounts','bank-transaction'=>'va_bank_transactions','reconciliation'=>'va_reconciliation_matches','vat-return'=>'va_vat_returns','expense'=>'va_expenses','invoice'=>'ec_invoices','invoice-item'=>'ec_invoice_items','order-payment'=>'payments','supplier'=>'vicky_pos_suppliers','purchase'=>'vicky_pos_purchases','purchase-return'=>'vicky_pos_purchase_returns','stock-movement'=>'vicky_pos_stock_movements','register'=>'vicky_pos_register_sessions','hold'=>'vicky_pos_holds','sale-payment'=>'vicky_pos_sale_payments','customer-return'=>'ec_order_returns','return-item'=>'ec_order_return_items','shipment'=>'ec_shipments','vendor'=>'mp_stores','vendor-profile'=>'mp_vendor_info','account'=>'va_accounts','journal'=>'va_journal_entries','journal-line'=>'va_journal_lines','accounting-event'=>'va_events','accounting-source'=>'va_sources','accounting-company'=>'va_companies','contact'=>'contacts','contact-reply'=>'contact_replies','faq'=>'faqs','faq-category'=>'faq_categories','gallery'=>'galleries','gallery-content'=>'gallery_meta','testimonial'=>'testimonials','brand'=>'ec_brands','tag'=>'ec_product_tags','discount'=>'ec_discounts','shipping-rule'=>'ec_shipping_rules'];
}
