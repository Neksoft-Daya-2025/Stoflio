<?php

namespace App\Http\Controllers\Store;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class BenefitController extends Controller
{
    public function success(Request $request)
    {
        try {
            $storeSlug = request()->route('storeSlug') ?? null;
            [$store, $storeSlug] = resolveStore($request, $storeSlug);
            $isCustomDomain = request() && request()->attributes->has('resolved_store') ?? false;
            
            $orderNumber = request()->route('orderNumber');
            $tapId = $request->input('tap_id'); // Tap provides tap_id as query param or in redirect
            
            $order = null;
            if ($orderNumber) {
                $order = Order::where('order_number', $orderNumber)->first();
            }

            if (!$order) {
                if ($isCustomDomain) {
                    return redirect()->route('store.checkout.custom')
                        ->withErrors(['error' => __('Order not found.')]);
                }
                return redirect()->route('store.checkout', ['storeSlug' => $storeSlug])
                    ->withErrors(['error' => __('Order not found.')]);
            }
            
            $benefitConfig = getPaymentMethodConfig('benefit', $order->store->user->id, $order->store_id);
            
            // Verify payment status with Tap API
            $response = \Http::withHeaders([
                'Authorization' => 'Bearer ' . $benefitConfig['secret_key'],
                'accept' => 'application/json',
            ])->get('https://api.tap.company/v2/charges/' . $order->payment_transaction_id);

            if ($response->successful()) {
                $payment = $response->json();
                
                if (isset($payment['status']) && $payment['status'] === 'CAPTURED') {
                    if ($order->payment_status === 'pending') {
                        $order->update([
                            'status' => 'confirmed',
                            'payment_status' => 'paid',
                            'payment_details' => array_merge($order->payment_details ?? [], [
                                'completed_at' => now(),
                                'verified_by_success_redirect' => true,
                                'tap_details' => $payment
                            ]),
                        ]);
                    }
                    
                    if ($isCustomDomain) {
                        return redirect()->route('store.order-confirmation.custom', ['orderNumber' => $order->order_number])
                            ->with('success', __('Payment completed successfully!'));
                    }
                    return redirect()->route('store.order-confirmation', [
                        'storeSlug' => $storeSlug,
                        'orderNumber' => $order->order_number
                    ])->with('success', __('Payment completed successfully!'));
                }
            }

            $errorMessage = __('Payment was not successful. Status: ') . ($payment['status'] ?? 'Unknown');
             return redirect()->route($isCustomDomain ? 'store.checkout.custom' : 'store.checkout', $isCustomDomain ? [] : ['storeSlug' => $storeSlug])
                ->withErrors(['error' => $errorMessage]);
                
        } catch (\Exception $e) {
            $isCustomDomain = request() && request()->attributes->has('resolved_store') ?? false;
            if ($isCustomDomain) {
                return redirect()->route('store.checkout.custom')->withErrors(['error' => 'Payment verification failed: ' . $e->getMessage()]);
            }
            return redirect()->route('store.checkout', ['storeSlug' => $storeSlug ?? ''])
                ->withErrors(['error' => 'Payment verification failed: ' . $e->getMessage()]);
        }
    }
    
    public function callback(Request $request)
    {
        try {
            $payload = $request->all();
            $paymentId = $payload['id'] ?? null;
            
            if (!$paymentId) {
                return response('Missing ID', 400);
            }
            
            $order = Order::where('payment_transaction_id', $paymentId)->first();
            if (!$order) {
                return response('Order not found', 404);
            }
            
            $benefitConfig = getPaymentMethodConfig('benefit', $order->store->user->id, $order->store_id);
            
            // Verify with Tap API
            $response = \Http::withHeaders([
                'Authorization' => 'Bearer ' . $benefitConfig['secret_key'],
                'accept' => 'application/json',
            ])->get('https://api.tap.company/v2/charges/' . $paymentId);
                        
            if ($response->successful()) {
                $payment = $response->json();
                
                if (isset($payment['status']) && $payment['status'] === 'CAPTURED') {
                    if ($order->payment_status === 'pending') {
                        $order->update([
                            'status' => 'confirmed',
                            'payment_status' => 'paid',
                            'payment_details' => array_merge($order->payment_details ?? [], [
                                'callback_data' => $payment,
                                'verified_by_webhook' => true,
                                'completed_at' => now(),
                            ]),
                        ]);
                    }
                } elseif (in_array($payment['status'] ?? '', ['CANCELLED', 'FAILED', 'DECLINED', 'VOID'])) {
                    $order->update([
                        'payment_status' => 'failed',
                        'status' => 'cancelled',
                    ]);
                }
            }
            
            return response('OK', 200);
        } catch (\Exception $e) {
            return response('ERROR', 500);
        }
    }
}
