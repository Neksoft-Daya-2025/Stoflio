<?php

namespace App\Http\Controllers;

use App\Models\Store;
use App\Models\StoreSetting;
use App\Models\Product;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StoreContentController extends BaseController
{
    public function index()
    {
        $user = auth()->user();
        
        // If user is company type, show their own stores
        if ($user->type === 'company') {
            $stores = Store::where('user_id', $user->id)->get();
        }
        // If user has store content permissions, show creator's stores
        elseif ($user->can('view-store-content') && $user->created_by) {
            $stores = Store::where('user_id', $user->created_by)->get();
        }
        // Otherwise, show user's own stores (if any)
        else {
            $stores = Store::where('user_id', $user->id)->get();
        }
        
        // Add store status information like in StoreController
        $stores = $stores->map(function ($store) {
            // Get store configuration for status
            $config = \App\Models\StoreConfiguration::getConfiguration($store->id);
            $store->config_status = $config['store_status'] ?? true;
            $store->plan_disabled = $config['plan_disabled'] ?? false;
            
            // Add status information
            $store->status_reason = null;
            if (!$store->config_status && $store->plan_disabled) {
                $store->status_reason = 'Plan limit exceeded - Store disabled by system';
            } elseif (!$store->config_status) {
                $store->status_reason = 'Store disabled by owner';
            }

            // Add store URLs and assets like in StoreController
            $store->store_url = getStoreUrl($store);
            $store->qr_code_url = getStoreQrCodeUrl($store);
            $store->copy_link_url = getStoreCopyLinkUrl($store);
            $store->visit_store_url = getStoreVisitUrl($store);
            $store->logo = $config['logo'] ?? '';
            $store->favicon = $config['favicon'] ?? '';
            
            return $store;
        });
        
        return Inertia::render('stores/content/index', [
            'stores' => $stores
        ]);
    }

    public function show(Request $request, $storeId)
    {
        $user = auth()->user();
        
        // Build query based on user type and permissions
        $query = Store::where('id', $storeId);
        
        if ($user->type === 'company') {
            $query->where('user_id', $user->id);
        } elseif ($user->can('view-store-content') && $user->created_by) {
            $query->where('user_id', $user->created_by);
        } else {
            $query->where('user_id', $user->id);
        }
        
        $store = $query->firstOrFail();
            
        $theme = $request->get('theme', $store->theme ?? 'default');
        $settings = StoreSetting::getSettings($storeId, $theme);
        if ($theme === 'heritage' && $store->slug === 'bobby-suthars-store') {
            $settings = \App\Services\BobbyTestimonials::editor($settings);
        }
        
        return Inertia::render('stores/content/edit', [
            'store' => $store,
            'settings' => $settings,
            'collectionCategories' => $theme === 'enzo' ? \App\Services\StorefrontNavigation::categories($store) : [],
            'collectorProducts' => $theme === 'heritage' ? Product::where('store_id', $storeId)->orderBy('name')->get(['id', 'name', 'price', 'sale_price', 'cover_image', 'is_active']) : [],
            'theme' => $theme
        ]);
    }

    public function update(Request $request, $storeId)
    {
        $user = auth()->user();
        
        // Build query based on user type and permissions
        $query = Store::where('id', $storeId);
        
        if ($user->type === 'company') {
            $query->where('user_id', $user->id);
        } elseif ($user->can('edit-store-content') && $user->created_by) {
            $query->where('user_id', $user->created_by);
        } else {
            $query->where('user_id', $user->id);
        }
        
        $store = $query->firstOrFail();

        $validated = $request->validate([
            'content' => 'required|array',
            'theme' => 'string|nullable'
        ]);

        $theme = $validated['theme'] ?? $request->get('theme', $store->theme ?? 'default');
        if ($theme === 'enzo') {
            $request->validate([
                'content.whatsapp_contact.phone' => ['nullable', 'regex:/^\+?[1-9][0-9 ()-]{7,24}$/'],
                'content.footer.email' => 'nullable|email|max:255',
                'content.collection_campaigns.items' => 'sometimes|array|max:20',
                'content.collection_campaigns.items.*.destination_link' => 'nullable|string|max:2048',
                'content.collection_campaigns.items.*.category_slug' => 'nullable|string|max:255',
                'content.collection_campaigns.items.*.image' => 'nullable|string|max:2048',
                'content.collection_campaigns.items.*.image_has_text' => 'sometimes|boolean',
                'content.retailer_services.items' => 'sometimes|array|max:8',
                'content.retailer_services.items.*.heading' => 'nullable|string|max:120',
                'content.retailer_services.items.*.text' => 'nullable|string|max:500',
                'content.retailer_section.image' => 'nullable|string|max:2048',
                'content.collection_campaigns.items.*.full_bleed' => 'sometimes|boolean',
                'content.hero.slides.*.image_position' => 'nullable|string|max:100',
                'content.hero.slides' => 'sometimes|array|max:50',
                'content.hero.slides.*.heading' => 'nullable|string|max:200',
                'content.hero.slides.*.subtitle' => 'nullable|string|max:1000',
                'content.hero.slides.*.desktop_image' => 'nullable|string|max:2048',
                'content.hero.slides.*.mobile_image' => 'nullable|string|max:2048',
                'content.hero.slides.*.destination_link' => 'nullable|string|max:2048',
                'content.hero.slides.*.category_slug' => 'nullable|string|max:255',
                'content.hero.slides.*.full_bleed' => 'sometimes|boolean',
                'content.hero.slides.*.background_color' => ['nullable', 'regex:/^#[0-9a-fA-F]{6}$/'],
                'content.hero.slides.*.text_color' => ['nullable', 'regex:/^#[0-9a-fA-F]{6}$/'],
            ]);
        }
        if ($theme === 'heritage') {
            $request->validate([
                'content.stylist_campaign.background_color' => ['sometimes', 'string', 'regex:/^#[0-9a-fA-F]{6}$/'],
                'content.stylist_campaign.whatsapp_logo' => 'sometimes|nullable|string|max:2048',
                'content.whatsapp_contact.phone' => ['required', 'string', 'max:30', function ($attribute, $value, $fail) {
                    if (!preg_match('/^\+?[0-9 ()-]+$/', $value) || !preg_match('/^[1-9][0-9]{7,14}$/', preg_replace('/\D/', '', $value))) {
                        $fail('Enter a WhatsApp number with country code, using 8 to 15 digits.');
                    }
                }],
                'content.customer_testimonials' => 'sometimes|array',
                'content.customer_testimonials.visible' => 'sometimes|boolean',
                'content.customer_testimonials.show_demo_when_no_reviews' => 'sometimes|boolean',
                'content.customer_testimonials.auto_play' => 'sometimes|boolean',
                'content.customer_testimonials.heading' => 'nullable|string|max:90',
                'content.customer_testimonials.demo_quote_1' => 'nullable|string|max:500',
                'content.customer_testimonials.demo_quote_2' => 'nullable|string|max:500',
                'content.customer_testimonials.demo_quote_3' => 'nullable|string|max:500',
                'content.customer_testimonials.demo_quote_4' => 'nullable|string|max:500',
                'content.customer_testimonials.demo_quote_5' => 'nullable|string|max:500',
                'content.homepage_section_order' => 'sometimes|array|max:30',
                'content.homepage_section_order.*' => 'string|max:80|distinct',
                'content.hero_slides' => 'sometimes|array',
                'content.hero_slides.visible' => 'sometimes|boolean',
                'content.hero_slides.slides' => 'sometimes|array|max:30',
                'content.hero_slides.slides.*' => 'array',
                'content.hero_slides.slides.*.desktop_image' => 'nullable|string|max:2048',
                'content.hero_slides.slides.*.mobile_image' => 'nullable|string|max:2048',
                'content.hero_slides.slides.*.destination_link' => 'nullable|string|max:2048',
                'content.hero_slides.slides.*.alt_text' => 'nullable|string|max:500',
                'content.hero_slides.slides.*.heading' => 'nullable|string|max:500',
                'content.hero_slides.slides.*.subtitle' => 'nullable|string|max:1000',
            ]);
        }

        DB::transaction(function () use ($request, $storeId, $theme, $validated) {
            $content = $validated['content'];
            if ($theme === 'heritage') {
                unset($content['product_guidance']['whatsapp_phone'], $content['stylist_campaign']['destination_link']);
            }
            if ($theme === 'heritage' && $request->has('collector_products')) {
                $rows = $request->validate([
                    'collector_products' => 'present|array|max:100',
                    'collector_products.*.product_id' => 'required|integer|distinct',
                    'collector_products.*.sale_price' => 'nullable|numeric|min:0.01|decimal:0,2',
                ])['collector_products'];
                $products = Product::where('store_id', $storeId)->whereIn('id', array_column($rows, 'product_id'))->lockForUpdate()->get()->keyBy('id');
                foreach ($rows as $index => $row) {
                    $product = $products->get($row['product_id']);
                    if (!$product) throw ValidationException::withMessages(["collector_products.$index.product_id" => 'Choose a product from this store.']);
                    $price = $row['sale_price'] ?? null;
                    if ($price !== null && (float) $price >= (float) $product->price) {
                        throw ValidationException::withMessages(["collector_products.$index.sale_price" => 'Sale price must be below the regular price.']);
                    }
                    $options = $product->variant_options;
                    if (is_array($options)) {
                        foreach ($options as &$option) {
                            $regular = !empty($option['price']) ? (float) $option['price'] : (float) $product->price;
                            if ($price !== null && (float) $price >= $regular) {
                                throw ValidationException::withMessages(["collector_products.$index.sale_price" => 'Sale price must be below every variant’s regular price.']);
                            }
                            $option['sale_price'] = $price;
                        }
                        unset($option);
                        $product->variant_options = $options;
                    }
                    $product->sale_price = $price;
                    $product->save();
                }
                $content['collectors_sale']['product_ids'] = array_column($rows, 'product_id');
            } else {
                // Membership changes use the validated product picker, never the generic content payload.
                $existing = StoreSetting::getSettings($storeId, $theme);
                if ($theme === 'heritage') $content['collectors_sale']['product_ids'] = $existing['collectors_sale']['product_ids'] ?? [];
            }
            StoreSetting::updateSettings($storeId, $theme, $content);
        });

        return redirect()->back()->with('success', 'Store content updated successfully!');
    }
}
