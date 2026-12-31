<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\NewsletterSubscription;
use App\Models\Store;
use Illuminate\Http\Request;

class NewsletterController extends Controller
{
    public function subscribe(Request $request)
    {
        try {
            $request->validate([
                'source' => 'nullable|in:welcome_popup',
                'email' => 'required|email',
                'store_slug' => 'required|string',
            ]);

            $store = Store::where('slug', $request->store_slug)->first();
            
            if (!$store) {
                // For demo stores, use default store ID
                $storeId = 1;
            } else {
                $storeId = $store->id;
            }

            if ($request->source === 'welcome_popup') {
                abort_unless($store && $store->theme === 'heritage', 404);
                $settings = \App\Models\StoreSetting::getSettings($store->id, 'heritage');
                abort_unless(($settings['welcome_popup']['visible'] ?? false) === true, 404);
                $request->validate([
                    'phone' => ['nullable', 'regex:/^\+[0-9]{8,15}$/', 'required_if:sms_consent,true'],
                    'birth_date' => 'nullable|date_format:Y-m-d|after_or_equal:1900-01-01|before_or_equal:today',
                    'email_consent' => 'required|accepted',
                    'sms_consent' => 'required|boolean',
                ]);
                $email = strtolower(trim($request->email));
                $coupon = \Illuminate\Support\Facades\DB::transaction(function () use ($request, $store, $email) {
                    NewsletterSubscription::firstOrCreate(['store_id' => $store->id, 'email' => $email], ['is_active' => true, 'subscribed_at' => now()]);
                    $subscriber = NewsletterSubscription::where('store_id', $store->id)->where('email', $email)->lockForUpdate()->firstOrFail();
                    $subscriber->fill(['phone' => $request->phone, 'birth_date' => $request->birth_date, 'email_consented_at' => now(), 'sms_consented_at' => $request->boolean('sms_consent') ? now() : null, 'is_active' => true]);
                    $coupon = $subscriber->welcome_coupon_id ? \App\Models\StoreCoupon::find($subscriber->welcome_coupon_id) : null;
                    if (!$coupon && !\App\Models\Order::where('store_id', $store->id)->where('customer_email', $email)->where('status', '!=', 'cancelled')->exists()) {
                        $coupon = \App\Models\StoreCoupon::create(['store_id' => $store->id, 'created_by' => $store->user_id, 'name' => 'Welcome - first order', 'description' => 'newsletter-first-order', 'code' => 'BS-' . strtoupper(bin2hex(random_bytes(8))), 'code_type' => 'manual', 'type' => 'flat', 'discount_amount' => 1000, 'minimum_spend' => 1000, 'use_limit_per_coupon' => 1, 'use_limit_per_user' => 1, 'used_count' => 0, 'start_date' => today(), 'expiry_date' => today()->addDays(30), 'status' => true]);
                        $subscriber->welcome_coupon_id = $coupon->id;
                    }
                    $subscriber->save();
                    return $coupon;
                });
                $valid = $coupon && $coupon->status && $coupon->expiry_date->endOfDay()->isFuture() && (int) $coupon->used_count === 0 && $coupon->eligibleForWelcomeOffer($email);
                return response()->json(['success' => true, 'coupon_code' => $valid ? $coupon->code : null, 'message' => $valid ? 'Welcome to the Bobby Suthar family! Your personal first-order code is ready.' : 'Thank you for joining. The first-order offer is not available for this email.']);
            }

            NewsletterSubscription::updateOrCreate(
                [
                    'store_id' => $storeId,
                    'email' => $request->email,
                ],
                [
                    'is_active' => true,
                    'subscribed_at' => now(),
                ]
            );

            return response()->json([
                'success' => true,
                'message' => 'Successfully subscribed to newsletter!',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Please check the highlighted details.',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            \Log::error('Newsletter subscription error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to subscribe. Please try again.',
            ], 500);
        }
    }
}