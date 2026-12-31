<?php

namespace App\Http\Controllers\Store;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Mollie\Api\MollieApiClient;

class MollieController extends Controller
{
    public function success(Request $request)
    {
        try {
            $storeSlug = request()->route('storeSlug') ?? null;
            [$store, $storeSlug] = resolveStore($request, $storeSlug);
            $isCustomDomain = request() && request()->attributes->has('resolved_store') ?? false;
            
            $orderNumber = request()->route('orderNumber');
            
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
            
            // Get settings to verify with Mollie
            $mollieConfig = getPaymentMethodConfig('mollie', $order->store->user->id, $order->store_id);
            
            if (!$mollieConfig['api_key']) {
                 return redirect()->route($isCustomDomain ? 'store.checkout.custom' : 'store.checkout', $isCustomDomain ? [] : ['storeSlug' => $storeSlug])
                    ->withErrors(['error' => __('Mollie not configured.')]);
            }

            $mollie = new MollieApiClient();
            $mollie->setApiKey($mollieConfig['api_key']);
            
            $payment = $mollie->payments->get($order->payment_transaction_id);
            
            if ($payment->isPaid()) {
                if ($order->payment_status === 'pending') {
                    $order->update([
                        'status' => 'confirmed',
                        'payment_status' => 'paid',
                        'payment_details' => array_merge($order->payment_details ?? [], [
                            'completed_at' => now(),
                            'verified_by_success_redirect' => true,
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
            } else {
                 return redirect()->route($isCustomDomain ? 'store.checkout.custom' : 'store.checkout', $isCustomDomain ? [] : ['storeSlug' => $storeSlug])
                    ->withErrors(['error' => __('Payment status: ') . $payment->status]);
            }
                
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
            $paymentId = $request->input('id');
            if (!$paymentId) {
                return response()->json(['error' => 'Missing payment ID'], 400);
            }
            
            $order = Order::where('payment_transaction_id', $paymentId)->first();
            if (!$order) {
                return response()->json(['error' => 'Order not found'], 404);
            }
            
            $mollieConfig = getPaymentMethodConfig('mollie', $order->store->user->id, $order->store_id);
            
            $mollie = new MollieApiClient();
            $mollie->setApiKey($mollieConfig['api_key']);
            
            $payment = $mollie->payments->get($paymentId);
                        
            if ($payment->isPaid()) {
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
            } elseif ($payment->isFailed() || $payment->isCanceled() || $payment->isExpired()) {
                $order->update([
                    'payment_status' => 'failed',
                    'status' => 'cancelled',
                ]);
            }
            
            return response('OK', 200);
        } catch (\Exception $e) {
            return response('ERROR', 500);
        }
    }
}
