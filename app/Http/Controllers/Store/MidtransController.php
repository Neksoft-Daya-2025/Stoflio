<?php

namespace App\Http\Controllers\Store;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class MidtransController extends Controller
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
            
            // Verify payment status with Midtrans API
            $midtransConfig = getPaymentMethodConfig('midtrans', $order->store->user->id, $order->store_id);
            $baseUrl = ($midtransConfig['mode'] ?? 'sandbox') === 'live' 
                ? 'https://api.midtrans.com' 
                : 'https://api.sandbox.midtrans.com';
            
            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, $baseUrl . '/v2/' . $order->payment_transaction_id . '/status');
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Authorization: Basic ' . base64_encode($midtransConfig['secret_key'] . ':'),
                'Accept: application/json'
            ]);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
            $response = curl_exec($ch);
            curl_close($ch);
            $result = json_decode($response, true);

            if (isset($result['transaction_status']) && in_array($result['transaction_status'], ['capture', 'settlement', 'capture'])) {
                if ($order->payment_status === 'pending') {
                    $order->update([
                        'status' => 'confirmed',
                        'payment_status' => 'paid',
                        'payment_details' => array_merge($order->payment_details ?? [], [
                            'completed_at' => now(),
                            'verified_by_success_redirect' => true,
                            'midtrans_status' => $result,
                        ]),
                    ]);
                }
            } else {
                 // Payment not confirmed yet
                 return redirect()->route($isCustomDomain ? 'store.order-confirmation.custom' : 'store.order-confirmation', $isCustomDomain ? ['orderNumber' => $order->order_number] : ['storeSlug' => $storeSlug, 'orderNumber' => $order->order_number])
                    ->with('warning', __('Payment is being processed. Your order will be confirmed once payment is verified.'));
            }
            
            if ($isCustomDomain) {
                return redirect()->route('store.order-confirmation.custom', ['orderNumber' => $order->order_number])
                    ->with('success', __('Payment completed successfully!'));
            }
            return redirect()->route('store.order-confirmation', [
                'storeSlug' => $storeSlug,
                'orderNumber' => $order->order_number
            ])->with('success', __('Payment completed successfully!'));
                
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
        // Midtrans Webhook (Notification)
        try {
            $serverKey = ""; // We will get this from the store settings
            
            $payload = $request->all();
            $orderId = $payload['order_id'] ?? null;
            $transactionStatus = $payload['transaction_status'] ?? null;
            
            if (!$orderId) {
                return response()->json(['error' => 'Missing order ID'], 400);
            }
            
            $order = Order::where('payment_transaction_id', $orderId)->first();
            if (!$order) {
                return response()->json(['error' => 'Order not found'], 404);
            }
            
            // Get store settings
            $midtransConfig = getPaymentMethodConfig('midtrans', $order->store->user->id, $order->store_id);
            
            // Verify signature (optional but recommended)
            // Midtrans uses SHA512(order_id + status_code + gross_amount + ServerKey)
            
            if (in_array($transactionStatus, ['capture', 'settlement', 'capture'])) {
                if ($order->payment_status === 'pending') {
                    $order->update([
                        'status' => 'confirmed',
                        'payment_status' => 'paid',
                        'payment_details' => array_merge($order->payment_details ?? [], [
                            'callback_data' => $payload,
                            'verified_by_webhook' => true,
                            'completed_at' => now(),
                        ]),
                    ]);
                }
            } elseif (in_array($transactionStatus, ['deny', 'expire', 'cancel', 'failure'])) {
                $order->update([
                    'payment_status' => 'failed',
                    'status' => 'cancelled',
                ]);
            }
            
            return response()->json(['status' => 'OK']);
            
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
}
