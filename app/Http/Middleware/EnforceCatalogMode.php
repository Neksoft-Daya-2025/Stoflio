<?php

namespace App\Http\Middleware;

use App\Models\BusinessCustomerProfile;
use App\Models\Store;
use App\Models\StoreConfiguration;
use App\Support\B2BStore;
use App\Support\CatalogMode;
use Closure;
use Illuminate\Contracts\Support\Responsable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\View\View;
use Tighten\Ziggy\BladeRouteGenerator;

class EnforceCatalogMode
{
    public function handle(Request $request, Closure $next)
    {
        $store = $request->attributes->get('resolved_store');
        $slug = $request->route('storeSlug');
        // Never apply a customer policy to the administration or subscription payments.
        $publicApi = $request->is('api/cart', 'api/cart/*', 'api/wishlist', 'api/wishlist/*', 'api/coupon/*');
        if (! $store && $slug) {
            $store = Store::where('slug', $slug)->first();
        }
        if (! $store && $publicApi && $request->filled('store_id')) {
            $store = Store::find($request->input('store_id'));
        }
        if (! $store) {
            return $next($request);
        }
        $config = StoreConfiguration::getConfiguration($store->id);
        $catalog = filter_var($config['hide_prices'] ?? false, FILTER_VALIDATE_BOOLEAN);
        $b2b = B2BStore::enabled($config);
        if (! $catalog && ! $b2b) {
            return $next($request);
        }
        $request->attributes->set('hide_prices', $catalog);
        if ($catalog && CatalogMode::blocks($request->path())) {
            return response()->json(['message' => 'This store accepts enquiries only. Cart and checkout are unavailable.'], 403);
        }
        // Prevent price probing through catalogue filters and ordering.
        if ($catalog) {
            $request->query->remove('min_price');
        }
        if ($catalog) {
            $request->query->remove('max_price');
        }
        if ($catalog && in_array($request->query('sort'), ['price_low_high', 'price_high_low'], true)) {
            $request->query->set('sort', 'newest');
        }
        // SSR must receive redacted props as well; render this request on the client.
        config(['inertia.ssr.enabled' => false]);
        $ziggyGenerated = BladeRouteGenerator::$generated;
        $response = $next($request);
        if ($response instanceof Responsable) {
            $response = $response->toResponse($request);
        }
        $decorate = function (array $page) use ($config, $catalog, $b2b, $store) {
            $page = $catalog ? CatalogMode::redact($page) : $page;
            $page['props']['catalogMode'] = $catalog;
            $page['props']['b2bMode'] = $b2b;
            if ($b2b && $store->slug === 'vicky-fashion' && isset($page['props']['product'])) {
                $customer = Auth::guard('customer')->user();
                $page['props']['canAddBusinessCart'] = $customer && $customer->is_active
                    && (int) $customer->store_id === (int) $store->id
                    && BusinessCustomerProfile::where('customer_id', $customer->id)->exists();
            }
            $page['props']['enquiryEmail'] = $config['enquiry_email'] ?? '';
            $page['props']['storeSettings']['hide_prices'] = $catalog;

            return $page;
        };
        if ($response instanceof JsonResponse) {
            $data = $response->getData(true);
            $response->setData(isset($data['component'], $data['props']) ? $decorate($data) : ($catalog ? CatalogMode::redact($data) : $data));
        } elseif (method_exists($response, 'getOriginalContent')) {
            $view = $response->getOriginalContent();
            if ($view instanceof View && isset($view->getData()['page'])) {
                $view->with('page', $decorate($view->getData()['page']));
                // The discarded first render emitted @routes; the final HTML needs its full setup again.
                BladeRouteGenerator::$generated = $ziggyGenerated;
                $response->setContent($view);
            }
        }
        $response->headers->set('Cache-Control', 'private, no-store');

        return $response;
    }
}
