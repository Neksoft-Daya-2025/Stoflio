<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProductEnquiryController;
Route::post('/api/product-enquiries',[ProductEnquiryController::class,'submit'])->middleware('throttle:5,1')->name('store.enquiries.submit');
Route::middleware(['auth','verified','plan.access'])->group(function(){
 Route::get('/product-enquiries',[ProductEnquiryController::class,'index'])->name('product-enquiries.index');
 Route::post('/product-enquiries/{id}/retry',[ProductEnquiryController::class,'retry'])->middleware('throttle:5,1')->name('product-enquiries.retry');
});
