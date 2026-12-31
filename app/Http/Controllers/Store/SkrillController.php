<?php

namespace App\Http\Controllers\Store;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class SkrillController extends Controller
{
    public function success(Request $request)
    {
        try {
            $storeSlug = request()->route('storeSlug') ?? null;
            [$store, $storeSlug] = resolveStore($request, $storeSlug);
            $isCustomDomain = request() && request()->attributes->has('resolved_store') ?? false;
            $orderNumber = request()->route('orderNumber') ?? (request()->route('storeSlug') ?? null);
            $order = Order::where('order_number', $orderNumber)->firstOrFail();
            
            // For Skrill, we should NOT update status blindly here.
            // Real verification MUST happen in callback/IPN background request.
            // We redirect to confirmation page with a pending status.
            
            if ($order->payment_status !== 'paid') {
                 return redirect()->route($isCustomDomain ? 'store.order-confirmation.custom' : 'store.order-confirmation', $isCustomDomain ? ['orderNumber' => $order->order_number] : ['storeSlug' => $storeSlug, 'orderNumber' => $order->order_number])
                    ->with('warning', __('Payment is being processed by Skrill. Your order will be confirmed once payment is verified.'));
            }

            if ($isCustomDomain) {
                return redirect()->route('store.order-confirmation.custom', [
                    'orderNumber' => $order->order_number
                ])->with('success', 'Payment successful! Your order has been confirmed.');
            }
            return redirect()->route('store.order-confirmation', [
                'storeSlug' => $storeSlug,
                'orderNumber' => $order->order_number
            ])->with('success', 'Payment successful! Your order has been confirmed.');
            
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
        // Skrill callback (IPN)
        // Verify signature and update order
        // This is a background request from Skrill servers
        
        $transactionId = $request->transaction_id;
        $order = Order::where('payment_transaction_id', $transactionId)->first();
        
        if ($order) {
            $storeModel = \App\Models\Store::find($order->store_id);
            $skrillConfig = getPaymentMethodConfig('skrill', $storeModel->user->id, $order->store_id);
            
            $concatFields = $request->merchant_id
                . $request->transaction_id
                . strtoupper(md5($skrillConfig['secret_word']))
                . $request->mb_amount
                . $request->mb_currency
                . $request->status;

            if (strtoupper(md5($concatFields)) == $request->md5sig && $request->status == 2) {
                $order->update([
                    'status' => 'confirmed',
                    'payment_status' => 'paid',
                ]);
            }
        }
        
        return response('OK');
    }
}
