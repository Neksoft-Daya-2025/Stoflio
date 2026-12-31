<?php

use App\Http\Controllers\LandingPageController;
use App\Http\Controllers\MarketplaceController;
use App\Http\Controllers\MarketplaceManagementController;
use Illuminate\Support\Facades\Route;

Route::get('/about-stoflio', [LandingPageController::class, 'marketing'])->name('platform.marketing');
Route::get('/marketplace', [MarketplaceController::class, 'index'])->name('marketplace.home');
Route::get('/marketplace/products', [MarketplaceController::class, 'index'])->name('marketplace.products');
Route::get('/marketplace/stores', [MarketplaceController::class, 'stores'])->name('marketplace.stores');
Route::get('/marketplace/stores/{slug}', [MarketplaceController::class, 'seller'])->name('marketplace.seller');
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/admin/marketplace', [MarketplaceManagementController::class, 'index'])->name('marketplace.admin');
    Route::post('/admin/marketplace/settings', [MarketplaceManagementController::class, 'settings'])->name('marketplace.settings');
    Route::post('/admin/marketplace/categories/{id?}', [MarketplaceManagementController::class, 'category'])->whereNumber('id')->name('marketplace.category');
    Route::post('/admin/marketplace/sellers', [MarketplaceManagementController::class, 'enroll'])->name('marketplace.enroll');
    Route::post('/admin/marketplace/sellers/{id}', [MarketplaceManagementController::class, 'seller'])->whereNumber('id')->name('marketplace.review-seller');
    Route::post('/admin/marketplace/sellers/{id}/products', [MarketplaceManagementController::class, 'queueProducts'])->whereNumber('id')->name('marketplace.queue-products');
    Route::post('/admin/marketplace/listings/{id}', [MarketplaceManagementController::class, 'listing'])->whereNumber('id')->name('marketplace.review-listing');
    Route::get('/admin/marketplace/preview', [MarketplaceController::class, 'preview'])->name('marketplace.preview');
    Route::get('/admin/marketplace/preview/stores', [MarketplaceController::class, 'previewStores'])->name('marketplace.preview-stores');
    Route::get('/admin/marketplace/preview/stores/{slug}', [MarketplaceController::class, 'preview'])->name('marketplace.preview-seller');
    Route::middleware(['plan.access', 'throttle:60,1'])->group(function () {
        Route::get('/seller/marketplace', [MarketplaceManagementController::class, 'company'])->name('marketplace.company');
        Route::post('/seller/marketplace/apply', [MarketplaceManagementController::class, 'apply'])->name('marketplace.apply');
        Route::post('/seller/marketplace/listings', [MarketplaceManagementController::class, 'submitListings'])->name('marketplace.submit');
        Route::post('/seller/marketplace/listings/{id}/withdraw', [MarketplaceManagementController::class, 'withdraw'])->whereNumber('id')->name('marketplace.withdraw');
    });
});
