<?php

namespace App\Http\Controllers\Store;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use YooKassa\Client;

class YooKassaController extends Controller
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
            
            $yookassaConfig = getPaymentMethodConfig('yookassa', $order->store->user->id, $order->store_id);
            
            if (!$yookassaConfig['enabled'] || !$yookassaConfig['shop_id'] || !$yookassaConfig['secret_key']) {
                return redirect()->route($isCustomDomain ? 'store.checkout.custom' : 'store.checkout', $isCustomDomain ? [] : ['storeSlug' => $storeSlug])
                    ->withErrors(['error' => __('YooKassa is not configured.')]);
            }

            // Verify payment status with YooKassa API
            $client = new Client();
            $client->setAuth((int)$yookassaConfig['shop_id'], $yookassaConfig['secret_key']);

            if (empty($order->payment_transaction_id)) {
                return redirect()->route($isCustomDomain ? 'store.checkout.custom' : 'store.checkout', $isCustomDomain ? [] : ['storeSlug' => $storeSlug])
                    ->withErrors(['error' => __('Payment transaction ID missing.')]);
            }

            $payment = $client->getPaymentInfo($order->payment_transaction_id);

            if ($payment && $payment->getStatus() === 'succeeded') {
                if ($order->payment_status === 'pending') {
                    $order->update([
                        'status' => 'confirmed',
                        'payment_status' => 'paid',
                        'payment_details' => array_merge($order->payment_details ?? [], [
                            'completed_at' => now(),
                            'verified_by_success_redirect' => true,
                            'yookassa_details' => [
                                'id' => $payment->getId(),
                                'status' => $payment->getStatus(),
                                'amount' => $payment->getAmount()->getValue(),
                                'currency' => $payment->getAmount()->getCurrency(),
                            ]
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

            $errorMessage = __('Payment was not successful. Status: ') . ($payment ? $payment->getStatus() : 'Unknown');
             return redirect()->route($isCustomDomain ? 'store.checkout.custom' : 'store.checkout', $isCustomDomain ? [] : ['storeSlug' => $storeSlug])
                ->withErrors(['error' => $errorMessage]);
                
        } catch (\Exception $e) {
            $storeSlug = request()->route('storeSlug') ?? null;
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
            $paymentId = $request->input('object.id');
            $status = $request->input('object.status');
            
            if (!$paymentId) {
                return response('Missing ID', 400);
            }
            
            $order = Order::where('payment_transaction_id', $paymentId)->first();
            if (!$order) {
                return response('Order not found', 404);
            }
            
            $yookassaConfig = getPaymentMethodConfig('yookassa', $order->store->user->id, $order->store_id);
            
            // Verify with YooKassa API
            $client = new Client();
            $client->setAuth((int)$yookassaConfig['shop_id'], $yookassaConfig['secret_key']);
            
            $payment = $client->getPaymentInfo($paymentId);
                        
            if ($payment && $payment->getStatus() === 'succeeded') {
                if ($order->payment_status === 'pending') {
                    $order->update([
                        'status' => 'confirmed',
                        'payment_status' => 'paid',
                        'payment_details' => array_merge($order->payment_details ?? [], [
                            'callback_data' => [
                                'id' => $payment->getId(),
                                'status' => $payment->getStatus(),
                            ],
                            'verified_by_webhook' => true,
                            'completed_at' => now(),
                        ]),
                    ]);
                }
            } elseif ($payment && in_array($payment->getStatus(), ['canceled', 'pending'])) {
                if ($payment->getStatus() === 'canceled') {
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
