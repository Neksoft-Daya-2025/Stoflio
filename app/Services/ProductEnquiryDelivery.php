<?php
namespace App\Services;
use App\Models\ProductEnquiry;
use App\Models\Store;
use App\Mail\ProductEnquiryMail;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
class ProductEnquiryDelivery {
 public function send(ProductEnquiry $enquiry, Store $store): bool {
  try {
   if(!MailConfigService::setCompanyStoreMailConfig($store->user_id,$store->id))throw new \RuntimeException('Store SMTP is not configured');
   if(config('mail.default')!=='smtp')throw new \RuntimeException('A real SMTP transport is required');
   config(['mail.mailers.smtp.timeout'=>15]);Mail::purge('smtp');
   Mail::to($enquiry->recipient)->send(new ProductEnquiryMail($enquiry));
   $enquiry->update(['email_status'=>'sent','email_sent_at'=>now()]);return true;
  } catch(\Throwable $e) {
   $enquiry->update(['email_status'=>'failed']);Log::warning('Product enquiry email failed',['enquiry_id'=>$enquiry->id,'exception'=>get_class($e)]);return false;
  }
 }
}
