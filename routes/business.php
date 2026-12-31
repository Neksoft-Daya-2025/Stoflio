<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\BusinessDocumentController;
Route::middleware(['auth','verified','plan.access'])->group(function(){
 Route::get('/business-workflows/{id}',[\App\Http\Controllers\BusinessWorkflowController::class,'sale']);
 Route::post('/business-workflows/{id}/{action}',[\App\Http\Controllers\BusinessWorkflowController::class,'operate'])->middleware('throttle:30,1');
 Route::get('/business-content/{type}/{id?}',[\App\Http\Controllers\BusinessWorkflowController::class,'content']);
 Route::post('/business-content/{type}/{id}',[\App\Http\Controllers\BusinessWorkflowController::class,'saveContent'])->middleware('throttle:30,1');
 Route::post('/business-vendors/{id}/decision',[\App\Http\Controllers\BusinessWorkflowController::class,'vendorDecision'])->middleware('throttle:30,1');
 Route::get('/business-holds',[\App\Http\Controllers\BusinessHoldController::class,'holds']);
 Route::post('/business-holds',[\App\Http\Controllers\BusinessHoldController::class,'save'])->middleware('throttle:30,1');
 Route::get('/business-holds/{id}',[\App\Http\Controllers\BusinessHoldController::class,'recall']);
 Route::get('/business-ledger',[\App\Http\Controllers\BusinessLedgerController::class,'ledger'])->name('business.ledger');
 Route::get('/business-finance',[\App\Http\Controllers\BusinessFinanceController::class,'finance'])->name('business.finance');
 Route::post('/business-finance/{action}',[\App\Http\Controllers\BusinessFinanceController::class,'action'])->middleware('throttle:20,1')->name('business.finance.action');
 Route::get('/business-actions/{action}',[\App\Http\Controllers\BusinessActionController::class,'form'])->name('business.actions.form');
 Route::post('/business-actions/{action}',[\App\Http\Controllers\BusinessActionController::class,'submit'])->middleware('throttle:30,1')->name('business.actions.submit');
 Route::get('/business-accounting',[BusinessDocumentController::class,'accounting'])->name('business.accounting');
 Route::get('/business/invoice/{id}/share',[BusinessDocumentController::class,'shareInvoice'])->name('business.invoice.share');
 Route::get('/business/invoice/{id}/download',[BusinessDocumentController::class,'downloadInvoice'])->middleware('throttle:30,1')->name('business.invoice.download');
 Route::get('/business/{type}',[BusinessDocumentController::class,'index'])->name('business.index');
 Route::get('/business/{type}/{id}',[BusinessDocumentController::class,'show'])->name('business.show');
});

