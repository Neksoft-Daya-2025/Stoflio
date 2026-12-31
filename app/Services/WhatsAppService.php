<?php

namespace App\Services;

use App\Models\Order;
use Illuminate\Support\Facades\Log;

class WhatsAppService
{
    public function sendOrderConfirmation(Order $order, string $customerWhatsappNumber): bool
    {
        $store = $order->store;
        if (!$store) return false;

        // Get Store Owner's WhatsApp Number from Payment Settings
        $whatsappConfig = getPaymentMethodConfig('whatsapp', $store->user_id, $store->id);
        $storeWhatsappNumber = $store->theme === 'heritage'
            ? (\App\Models\StoreSetting::getSettings($store->id, 'heritage')['whatsapp_contact']['phone'] ?? '')
            : ($whatsappConfig['phone_number'] ?? '');

        $cleanNumber = $this->cleanNumber($storeWhatsappNumber);
        if (!$cleanNumber) return false;

        $message = $this->buildMessage($order);
        $whatsappUrl = "https://wa.me/{$cleanNumber}?text=" . urlencode($message);
        
        // Determine the correct order confirmation URL
        $isCustomDomain = $store->enable_custom_domain && !empty($store->custom_domain);
        $orderConfirmationUrl = $isCustomDomain 
            ? route('store.order-confirmation.custom', ['orderNumber' => $order->order_number])
            : route('store.order-confirmation', ['storeSlug' => $store->slug, 'orderNumber' => $order->order_number]);
        
        // Store in session for backend
        session([
            'whatsapp_redirect_url' => $whatsappUrl,
            'whatsapp_order_id' => $order->id
        ]);
        
        // Store in session storage for frontend JavaScript access
        session()->flash('whatsapp_data', [
            'url' => $whatsappUrl,
            'order_id' => $order->id,
            'redirect_url' => $orderConfirmationUrl
        ]);
        
        return true;
    }

    private function buildMessage(Order $order): string
    {
        $store = $order->store;
        $template = $this->getTemplate($store->user_id, $store->id);
        $itemTemplate = $this->getItemTemplate($store->user_id, $store->id);
        
        $items = '';
        foreach ($order->items as $item) {
            // Handle variants - could be array, JSON, or string
            $variants = $item->product_variants;
            if (is_array($variants) && !empty($variants)) {
                $variant = implode(', ', $variants);
            } elseif (is_string($variants) && $variants && $variants !== '[]' && $variants !== 'null') {
                $variant = $variants;
            } else {
                $variant = 'No Variants';
            }
            
            // Calculate tax per item (proportional to item total)
            $itemTax = ($order->tax_amount > 0 && $order->subtotal > 0) 
                ? ($item->total_price / $order->subtotal) * $order->tax_amount 
                : 0;
            
            $items .= str_replace(
                ['{product_name}', '{variant_name}', '{quantity}', '{item_total}', '{item_tax}', '{sku}'],
                [$item->product_name, $variant, $item->quantity, formatStoreCurrency($item->total_price, $store->user_id, $store->id), formatStoreCurrency($itemTax, $store->user_id, $store->id), $item->product_sku ?? 'N/A'],
                $itemTemplate
            ) . "\n";
        }

        // Get individual address components
        $shippingCity = $order->shipping_city ? (\App\Models\City::find($order->shipping_city)->name ?? $order->shipping_city) : '';
        $shippingCountry = $order->shipping_country ? (\App\Models\Country::find($order->shipping_country)->name ?? $order->shipping_country) : '';
        $shippingPostal = $order->shipping_postal_code ?? '';
        
        $variables = [
            '{store_name}' => $store->name,
            '{order_no}' => $order->order_number,
            '{customer_name}' => trim($order->customer_first_name . ' ' . $order->customer_last_name),
            '{shipping_address}' => $this->formatAddress($order, 'shipping'),
            '{shipping_city}' => $shippingCity,
            '{shipping_country}' => $shippingCountry,
            '{shipping_postalcode}' => $shippingPostal,
            '{item_variable}' => trim($items),
            '{qty_total}' => $order->items->sum('quantity'),
            '{sub_total}' => formatStoreCurrency($order->subtotal, $store->user_id, $store->id),
            '{discount_amount}' => formatStoreCurrency($order->discount_amount, $store->user_id, $store->id),
            '{shipping_amount}' => formatStoreCurrency($order->shipping_amount, $store->user_id, $store->id),
            '{total_tax}' => formatStoreCurrency($order->tax_amount, $store->user_id, $store->id),
            '{final_total}' => formatStoreCurrency($order->total_amount, $store->user_id, $store->id),
            '{order_date}' => $order->created_at->format('d/m/Y H:i'),
            '{payment_method}' => ucfirst($order->payment_method),
        ];
        


        return str_replace(array_keys($variables), array_values($variables), $template);
    }

    private function formatAddress(Order $order, string $type): string
    {
        $address = $order->{$type . '_address'};
            
        // Get city name
        $cityId = $order->{$type . '_city'};
        $city = $cityId ? (\App\Models\City::find($cityId)->name ?? $cityId) : '';
        
        // Get state name  
        $stateId = $order->{$type . '_state'};
        $state = $stateId ? (\App\Models\State::find($stateId)->name ?? $stateId) : '';
        
        // Get country name
        $countryId = $order->{$type . '_country'};
        $country = $countryId ? (\App\Models\Country::find($countryId)->name ?? $countryId) : '';
        
        $postal = $order->{$type . '_postal_code'};
        
        $parts = array_filter([$address, $city, $state, $postal, $country]);
        return implode(', ', $parts);
    }

    private function getTemplate(int $userId, int $storeId): string
    {
        return getSetting('messaging_message_template', 
            "Hi,\nWelcome to {store_name},\nYour order is confirmed & your order no. is #{order_no}\nYour order detail is:\nName : {customer_name}\nAddress : {shipping_city}, {shipping_country} - {shipping_postalcode}\n~~~~~~~~~~~~~~~~\n{item_variable}\n~~~~~~~~~~~~~~~~\nQty Total : {qty_total}\nSub Total : ₹{sub_total}\nDiscount Price : ₹{discount_amount}\nShipping Price : ₹{shipping_amount}\nTax : ₹{total_tax}\nTotal : ₹{final_total}\n~~~~~~~~~~~~~~~~~~\nTo collect the order you need to show the receipt at the counter.\nThanks {store_name}",
            $userId, $storeId
        );
    }

    private function getItemTemplate(int $userId, int $storeId): string
    {
        return getSetting('messaging_item_template', 
            "• {product_name} ({variant_name}) Qty: {quantity} x Price: {item_total} (Tax: {item_tax}) SKU: {sku}",
            $userId, $storeId
        );
    }

    private function cleanNumber(string $number): ?string
    {
        $cleaned = preg_replace('/[^0-9]/', '', $number);
        return (strlen($cleaned) >= 10 && strlen($cleaned) <= 15) ? $cleaned : null;
    }

    public static function getWhatsAppRedirectUrl(): ?string
    {
        return session('whatsapp_redirect_url');
    }

    public static function clearWhatsAppSession(): void
    {
        session()->forget(['whatsapp_redirect_url', 'whatsapp_order_id']);
    }
}