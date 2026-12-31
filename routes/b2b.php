<?php

use App\Http\Controllers\B2BController;
use Illuminate\Support\Facades\Route;

Route::get('/{storeSlug}/business-order', [B2BController::class, 'page'])->middleware('domain.resolver')->name('store.b2b.order');
Route::prefix('/api/b2b/{storeSlug}')->middleware(['domain.resolver', 'throttle:10,1'])->group(function () {
    Route::post('/whatsapp', [B2BController::class, 'whatsapp']);
    Route::post('/register', [B2BController::class, 'register']);
    Route::post('/login', [B2BController::class, 'login']);
    Route::post('/profile', [B2BController::class, 'profile']);
    Route::post('/orders', [B2BController::class, 'submit']);
});
Route::middleware(['auth', 'verified', 'plan.access'])->group(function () {
    Route::get('/b2b-orders', [B2BController::class, 'index']);
    Route::post('/b2b-orders/{id}/status', [B2BController::class, 'status']);
});
