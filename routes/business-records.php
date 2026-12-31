<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\BusinessRecordController;
Route::middleware(['auth','verified','plan.access'])->group(function(){
 Route::get('/business-records',[BusinessRecordController::class,'index'])->name('business-records.index');
 Route::get('/business-records/{id}',[BusinessRecordController::class,'show'])->name('business-records.show');
});
