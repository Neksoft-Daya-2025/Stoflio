<?php

namespace App\Support;

use App\Models\{BusinessDocument, Customer, Order};

final class InvoiceAddress
{
    public const FIELDS = [
        'customer_address' => 'address',
        'customer_city' => 'city',
        'customer_zip_code' => 'postal_code',
        'customer_country' => 'country',
    ];

    public static function snapshot(?Customer $customer): array
    {
        $address = $customer?->addresses()->where('type', 'billing')
            ->orderByDesc('is_default')->orderBy('id')->first();
        $fields = [];
        foreach (self::FIELDS as $field => $column) {
            $fields[$field] = $address?->{$column} ?? '';
        }
        return $fields;
    }

    public static function fillMissing(BusinessDocument $invoice, ?Order $order = null): array
    {
        $data = $invoice->payload;
        if (!empty($data['billing_address_saved'])) {
            return $data;
        }
        if (!$order && !empty($data['reference_id'])) {
            $id = !empty($data['native_order_id']) ? $data['reference_id']
                : \App\Models\BusinessImportMapping::where('store_id', $invoice->store_id)
                    ->where('source_table', 'ec_orders')->where('target_table', 'orders')
                    ->where('source_id', (string) $data['reference_id'])->value('target_id');
            $order = Order::where('store_id', $invoice->store_id)->find($id);
        }
        if (!$order) {
            return $data;
        }
        $billing = [];
        foreach (self::FIELDS as $field => $column) {
            $billing[$field] = $order->{'billing_'.$column} ?? '';
        }
        foreach (array_keys(self::FIELDS) as $field) {
            if (trim((string) ($data[$field] ?? '')) !== '') {
                return $data;
            }
        }
        foreach ($billing as $value) {
            if (trim((string) $value) !== '') {
                return array_replace($data, $billing);
            }
        }
        $customer = $order->customer_id
            ? Customer::where('store_id', $invoice->store_id)->find($order->customer_id)
            : null;
        return array_replace($data, self::snapshot($customer));
    }
}
