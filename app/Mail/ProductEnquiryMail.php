<?php
namespace App\Mail;
use App\Models\ProductEnquiry;
use Illuminate\Mail\Mailable;
class ProductEnquiryMail extends Mailable {
 public function __construct(public ProductEnquiry $enquiry) {}
 public function build() { $e=$this->enquiry;return $this->subject('Product enquiry #'.$e->id.': '.$e->product_name)->replyTo($e->email,$e->name)->text('emails.product-enquiry'); }
}
