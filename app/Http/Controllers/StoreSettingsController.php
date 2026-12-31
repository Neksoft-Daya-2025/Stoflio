<?php

namespace App\Http\Controllers;

use App\Models\Store;
use App\Models\StoreConfiguration;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class StoreSettingsController extends Controller
{
    public function show($storeId)
    {
        $user = Auth::user();
        
        // Build query based on user type and permissions
        $query = Store::where('id', $storeId);
        
        if ($user->type === 'company') {
            $query->where('user_id', $user->id);
        } elseif ($user->can('view-stores') && $user->created_by) {
            $query->where('user_id', $user->created_by);
        } else {
            $query->where('user_id', $user->id);
        }
        
        $store = $query->firstOrFail();
        $configuration = StoreConfiguration::getConfiguration($storeId);
        $functionalSettings = settings($store->user_id, $storeId);
        
        return Inertia::render('stores/settings', [
            'store' => $store,
            'settings' => array_merge($functionalSettings, $configuration)
        ]);
    }

    public function update(Request $request, $storeId)
    {
        $user = Auth::user();
        
        // Build query based on user type and permissions
        $query = Store::where('id', $storeId);
        
        if ($user->type === 'company') {
            $query->where('user_id', $user->id);
        } elseif ($user->can('edit-stores') && $user->created_by) {
            $query->where('user_id', $user->created_by);
        } else {
            $query->where('user_id', $user->id);
        }
        
        $store = $query->firstOrFail();
        
        $validated = $request->validate([
            'settings' => 'required|array',
            'settings.hide_prices' => 'sometimes|boolean',
            'settings.b2b_enabled' => 'sometimes|boolean',
            'settings.b2b_whatsapp_phone' => ['nullable','required_if:settings.b2b_enabled,true','regex:/^\\+[1-9][0-9]{7,14}$/'],
            'settings.enquiry_email' => 'nullable|required_if:settings.hide_prices,true|email|max:254',
            'settings.custom_css' => 'nullable|string|max:50000',
            'settings.custom_javascript' => 'nullable|string|max:50000',
        ]);

        $allSettings = $request->input('settings', []);
        
        // WhatsApp Widget Validation
        $whatsappEnabled = $request->input('settings.whatsapp_widget_enabled', false);
        if ($whatsappEnabled) {
            $phone = $request->input('settings.whatsapp_widget_phone', '');
            if (empty(trim($phone))) {
                return redirect()->back()->withErrors(['whatsapp_widget_phone' => 'WhatsApp phone number is required when widget is enabled.'])->withInput();
            }
            // Clean phone number
            $cleanPhone = preg_replace('/[^0-9+]/', '', $phone);
            if (!str_starts_with($cleanPhone, '+')) {
                $cleanPhone = '+' . ltrim($cleanPhone, '0');
            }
            if (!preg_match('/^\+[1-9]\d{1,14}$/', $cleanPhone)) {
                return redirect()->back()->withErrors(['whatsapp_widget_phone' => 'Invalid WhatsApp phone number. Please use international format (e.g. +919876543210).'])->withInput();
            }
            $allSettings['whatsapp_widget_phone'] = $cleanPhone;
        }

        try {
            // Save core store settings to store_configurations table
            $coreSettings = array_intersect_key($allSettings, array_flip(['custom_css', 'custom_javascript', 'store_status', 'maintenance_mode', 'hide_prices', 'b2b_enabled', 'b2b_whatsapp_phone', 'enquiry_email', 'logo', 'favicon']));
            if (!empty($coreSettings)) {
                StoreConfiguration::updateConfiguration($storeId, $coreSettings);
            }

            // Save functional settings (like WhatsApp Widget) to settings table to be shared via globalSettings
            $functionalSettings = [
                'whatsapp_widget_enabled',
                'whatsapp_widget_phone',
                'whatsapp_widget_message',
                'whatsapp_widget_position',
                'whatsapp_widget_color',
                'whatsapp_widget_show_on_mobile',
                'whatsapp_widget_show_on_desktop'
            ];

            $creatorId = $store->user_id;
            foreach ($functionalSettings as $key) {
                if (isset($allSettings[$key])) {
                    updateSetting($key, $allSettings[$key], $creatorId, $storeId);
                }
            }

            return redirect()->back()->with('success', 'Store configuration updated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }
}
