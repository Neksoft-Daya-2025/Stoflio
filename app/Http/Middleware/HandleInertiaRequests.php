<?php
namespace App\Http\Middleware;

use App\Models\Setting;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;
use App\Models\Currency;
use App\Models\ReferralSetting;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');
        
        // Resolve store if on a store route but not resolved by domain middleware
        if (!$request->attributes->has('resolved_store') && $request->route('storeSlug')) {
            $storeSlug = $request->route('storeSlug');
            $store = \App\Models\Store::where('slug', $storeSlug)->first();
            if ($store) {
                $request->attributes->set('slug_store', $store);
                $request->attributes->set('store_theme', $store->theme);
            }
        }

        // Get available languages
        $languagesFile = resource_path('lang/language.json');
        $availableLanguages = [];
        if (file_exists($languagesFile)) {
            $availableLanguages = json_decode(file_get_contents($languagesFile), true) ?? [];
        }

        // Skip database queries during installation
        if ($request->is('install/*') || $request->is('update/*') || !file_exists(storage_path('installed'))) {
            $globalSettings = [
                'currencySymbol' => '$',
                'currencyNname' => 'US Dollar',
                'base_url' => config('app.url'),
                'is_demo' => config('app.is_demo', false),
                'availableLanguages' => $availableLanguages,
                'layoutDirection' => 'left',
            ];
            $storeCurrency = [
                'code' => 'USD',
                'symbol' => '$',
                'name' => 'US Dollar',
                'position' => 'before',
                'decimals' => 2,
                'decimal_separator' => '.',
                'thousands_separator' => ','
            ];
        } else {
            // Determine context user ID: Force superadmin for public SaaS pages
            // (No store resolved AND route does not have 'auth' middleware)
            $contextUserId = null;
            if (!$request->attributes->has('resolved_store') && !$request->attributes->has('slug_store')) {
                $route = $request->route();
                $isAuthRoute = $route && in_array('auth', $route->gatherMiddleware());
                
                if (!$isAuthRoute) {
                    $superAdmin = \App\Models\User::where('type', 'superadmin')->first();
                    $contextUserId = $superAdmin ? $superAdmin->id : null;
                }
            }

            // Get system settings with context
            if (is_null($contextUserId) && auth()->check()) {
                $user = auth()->user();
                $storeId = $user->type === 'superadmin' ? null : getCurrentStoreId($user);
                $settings = settings($user->creatorId(), $storeId);
            } elseif ($request->attributes->has('resolved_store') || $request->attributes->has('slug_store')) {
                // If a store is resolved, call settings() without params to let it resolve itself from attributes
                $settings = settings();
            } else {
                $settings = settings($contextUserId);
            }
            // Get currency symbol
            $currencyCode = $settings['defaultCurrency'] ?? 'USD';
            $currency = Currency::where('code', $currencyCode)->first();
            $currencySettings = [];
            if ($currency) {
                $currencySettings = [
                    'currencySymbol' => $currency->symbol, 
                    'currencyNname' => $currency->name
                ];
            } else {
                $currencySettings = [
                    'currencySymbol' =>  '$', 
                    'currencyNname' =>'US Dollar'
                ];
            }
            
            // Merge currency settings with other settings
            $globalSettings = array_merge($settings, $currencySettings);
            $globalSettings['base_url'] = config('app.url');
            $globalSettings['image_url'] = config('app.url');
            $globalSettings['is_demo'] = config('app.is_demo', false);
            $globalSettings['availableLanguages'] = $availableLanguages;

            if (config('app.is_demo', false)) {
                $cookieDirection = $request->cookie('layoutDirection') ?: $request->cookie('layoutPosition') ?: ($_COOKIE['layoutDirection'] ?? $_COOKIE['layoutPosition'] ?? 'left');
                $globalSettings['layoutDirection'] = in_array($cookieDirection, ['left', 'right']) ? $cookieDirection : 'left';
                $cookieThemeMode = $request->cookie('themeMode') ?: ($_COOKIE['themeMode'] ?? null);
                if (!$cookieThemeMode) {
                    $cookieAppearance = $request->cookie('appearance') ?: ($_COOKIE['appearance'] ?? null);
                    if ($cookieAppearance) {
                        $cookieThemeMode = $cookieAppearance;
                    }
                }
                if (!$cookieThemeMode) {
                    $cookieThemeSettings = $request->cookie('themeSettings') ?: ($_COOKIE['themeSettings'] ?? null);
                    if ($cookieThemeSettings) {
                        $decoded = json_decode(urldecode($cookieThemeSettings), true);
                        $cookieThemeMode = $decoded['appearance'] ?? null;
                    }
                }
                $globalSettings['themeMode'] = $cookieThemeMode ?: 'light';
            } else {
                // Get authenticated user's layout direction from settings table
                if ($request->user()) {
                    $authUser = $request->user();
                    $storeId = $authUser->type === 'superadmin' ? null : getCurrentStoreId($authUser);

                    $userDirection = null;
                    if ($storeId) {
                        $userDirection = Setting::where('user_id', $authUser->id)
                            ->where('store_id', $storeId)
                            ->where('key', 'layoutDirection')
                            ->value('value');
                    }
                    if (!$userDirection) {
                        $userDirection = Setting::where('user_id', $authUser->id)
                            ->whereNull('store_id')
                            ->where('key', 'layoutDirection')
                            ->value('value');
                    }
                    if (!$userDirection) {
                        $userDirection = Setting::where('user_id', $authUser->id)
                            ->where('key', 'layoutDirection')
                            ->latest()
                            ->value('value');
                    }

                    if ($userDirection && in_array($userDirection, ['left', 'right'])) {
                        $globalSettings['layoutDirection'] = $userDirection;
                    } elseif (!empty($authUser->lang) && in_array($authUser->lang, ['ar', 'he'])) {
                        $globalSettings['layoutDirection'] = 'right';
                    } elseif (isset($settings['layoutDirection']) && in_array($settings['layoutDirection'], ['left', 'right'])) {
                        $globalSettings['layoutDirection'] = $settings['layoutDirection'];
                    } else {
                        $globalSettings['layoutDirection'] = 'left';
                    }

                    $userTheme = Setting::where('user_id', $authUser->id)
                        ->where('key', 'themeMode')
                        ->value('value');
                    if ($userTheme) {
                        $globalSettings['themeMode'] = $userTheme;
                    }
                } else {
                    $globalSettings['layoutDirection'] = isset($settings['layoutDirection']) && in_array($settings['layoutDirection'], ['left', 'right'])
                        ? $settings['layoutDirection']
                        : 'left';
                }
            }

            // Filter out sensitive keys before sharing with frontend
            $globalSettings = $this->filterSensitiveSettings($globalSettings);
            
            // Get store-specific currency settings for authenticated users
            $storeCurrency = $this->getStoreCurrencySettings($request);
        }
        
        return [
            ...parent::share($request),
            'navigationCategories' => function () use ($request) {
                $store = $request->attributes->get('resolved_store') ?? $request->attributes->get('slug_store');
                return $store && ($store->theme === 'enzo' || $store->slug === 'bobby-suthars-store')
                    ? \App\Services\StorefrontNavigation::categories($store, $store->slug === 'bobby-suthars-store')
                    : [];
            },
            'name'  => config('app.name'),
            'base_url'  => config('app.url'),
            'image_url'  => config('app.url'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'csrf_token' => csrf_token(),
            'auth'  => function() use ($request) {
                $user = $request->user() ? $request->user()->load('stores', 'plan') : null;
                
                // Get stores for the current user
                $stores = [];
                if ($user) {
                    if ($user->type === 'company') {
                        // Company users have their own stores
                        $stores = $user->stores;
                    } elseif ($user->type === 'user' && $user->created_by) {
                        // Regular users access their creator's stores
                        $creator = \App\Models\User::find($user->created_by);
                        if ($creator) {
                            $stores = $creator->stores;
                        }
                    }
                }
                
                // Check if demo mode is enabled and there's a demo store cookie
                if ($user && config('app.is_demo') && $request->cookie('demo_store_id')) {
                    $storeId = (int) $request->cookie('demo_store_id');
                    
                    // Verify the store belongs to the user or their creator
                    $storeExists = false;
                    if ($user->type === 'company') {
                        $storeExists = $user->stores->contains('id', $storeId);
                    } elseif ($user->type === 'user' && $user->created_by) {
                        $creator = \App\Models\User::find($user->created_by);
                        if ($creator) {
                            $storeExists = $creator->stores->contains('id', $storeId);
                        }
                    }
                    
                    if ($storeExists) {
                        // Override the current_store with the one from the cookie
                        $user->current_store = $storeId;
                    }
                }

                if ($user && !in_array($user->type, ['company', 'superadmin']) ) {
                    $user->plan = $user->creator?->plan;
                }
                
                // Get enabled addons (always fresh data)
                $enabledAddons = [];

                // In demo mode, check cookie/session for temporary language preference
                if (config('app.is_demo', false)) {
                    $locale = $request->cookie('app_language') ?: ($_COOKIE['app_language'] ?? session('demo_language') ?? ($user->lang ?? $this->getSuperAdminLang()));
                } else {
                    $locale = $user->lang ?? $this->getSuperAdminLang();
                }
                return [
                    'user'        => $user,
                    'roles'       => $request->user()?->roles->pluck('name'),
                    'permissions' => $request->user()?->getAllPermissions()->pluck('name'),
                    'enabledAddons' => $enabledAddons,
                    'lang' => $locale,
                    'stores' => $stores
                ];
            },
            'isImpersonating' => session('impersonated_by') ? true : false,
            'ziggy' => fn(): array=> [
                 ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],
            'flash' => [
                'success' => $request->session()->get('success'),
                'error'   => $request->session()->get('error'),
                'warning' => $request->session()->get('warning'),
                'info'    => $request->session()->get('info'),
            ],
            'globalSettings' => $globalSettings,
            'userLanguage' => config('app.is_demo')
                ? ($request->cookie('app_language') ?: ($_COOKIE['app_language'] ?? session('demo_language') ?? ($globalSettings['defaultLanguage'] ?? 'en')))
                : ($request->user()?->lang ?? $globalSettings['defaultLanguage'] ?? 'en'),
            'superadminSettings' => !$request->is('install/*') && !$request->is('update/*') && file_exists(storage_path('installed')) ? array_merge(defaultSettings(), getSuperadminSettings()) : defaultSettings(),
            'storeCurrency' => $storeCurrency,
            'dynamicTitleText' => function() use ($request) {
                if ($request->is('install/*') || $request->is('update/*') || !file_exists(storage_path('installed'))) {
                    return config('app.name', 'STOFLIO');
                }
                
                $defaultTitle = config('app.name', 'STOFLIO');
                if ($request->attributes->has('resolved_store')) {
                    // Custom domain / subdomain access — set by DomainResolver
                    $defaultTitle = $request->attributes->get('resolved_store')->name;
                } elseif ($request->attributes->has('slug_store')) {
                    // Normal slug-based access — set above in this middleware
                    $defaultTitle = $request->attributes->get('slug_store')->name;
                }
                
                // Force superadmin context for public SaaS routes title
                $contextUserId = null;
                if (!$request->attributes->has('resolved_store') && !$request->attributes->has('slug_store')) {
                    $route = $request->route();
                    $isAuthRoute = $route && in_array('auth', $route->gatherMiddleware());
                    
                    if (!$isAuthRoute) {
                        $superAdmin = \App\Models\User::where('type', 'superadmin')->first();
                        $contextUserId = $superAdmin ? $superAdmin->id : null;
                    }
                }
                
                return getSetting('titleText', $defaultTitle, $contextUserId);
            },
            'referralSettings' => [
                'is_enabled' => !$request->is('install/*') && !$request->is('update/*') && file_exists(storage_path('installed')) ? ReferralSetting::isEnabled() : false,
            ],
            'is_demo' => config('app.is_demo', false),
            'stores' => function() use ($request) {
                $user = $request->user();
                if (!$user) return [];
                
                $stores = [];
                if ($user->type === 'company') {
                    $stores = $user->stores;
                } elseif ($user->type === 'user' && $user->created_by) {
                    $creator = \App\Models\User::find($user->created_by);
                    $stores = $creator ? $creator->stores : [];
                }
                
                // In demo mode, ensure current_store reflects the cookie value
                if (config('app.is_demo') && $request->cookie('demo_store_id')) {
                    $storeId = (int) $request->cookie('demo_store_id');
                    $storeExists = collect($stores)->contains('id', $storeId);
                    if ($storeExists && $user) {
                        $user->current_store = $storeId;
                    }
                }
                
                return $stores;
            }
        ];
    }
    
    /**
     * Filter out sensitive configuration keys that should not be shared with frontend
     *
     * @param array $settings
     * @return array
     */
    private function filterSensitiveSettings(array $settings): array
    {
        $sensitiveKeys = config('sensitive-keys');
        
        return array_diff_key($settings, array_flip($sensitiveKeys));
    }

    /**
     * Get superadmin language if user lang is not set
     */
    private function getSuperAdminLang(): string
    {
        $superAdmin = \App\Models\User::whereHas('roles', function($query) {
            $query->whereIn('name', ['superadmin', 'super admin']);
        })->first();
        
        return $superAdmin ? $superAdmin->lang ?? 'en' : 'en';
    }
    
    /**
     * Get currency settings from company settings for the current user
     */
    private function getStoreCurrencySettings(Request $request): array
    {
        $user = $request->user();
        
        // Default currency settings
        $defaultCurrency = [
            'code' => 'USD',
            'symbol' => '$',
            'name' => 'US Dollar',
            'position' => 'before',
            'decimals' => 2,
            'decimal_separator' => '.',
            'thousands_separator' => ','
        ];
        
        // Return default if no user
        if (!$user) {
            return $defaultCurrency;
        }
        
        try {
            // Get company/global currency settings
            $companySettings = settings($user->creatorId(), getCurrentStoreId($user));
            
            // Get currency code from company settings
            $currencyCode = $companySettings['defaultCurrency'] ?? 'USD';
            
            // Get currency details from currencies table
            $currency = Currency::where('code', $currencyCode)->first();
            
            if ($currency) {
                $symbolSpace = $companySettings['currencySymbolSpace'] ?? false;
                return [
                    'code' => $currency->code,
                    'symbol' => $currency->symbol,
                    'name' => $currency->name,
                    'position' => $companySettings['currencySymbolPosition'] ?? 'before',
                    'decimals' => (int)($companySettings['decimalFormat'] ?? 2),
                    'decimal_separator' => $companySettings['decimalSeparator'] ?? '.',
                    'thousands_separator' => $companySettings['thousandsSeparator'] ?? ',',
                    'symbol_space' => $symbolSpace === true || $symbolSpace === '1' || $symbolSpace === 1,
                ];
            }
            
            return $defaultCurrency;
        } catch (\Exception $e) {
            // Return default currency if any error occurs
            return $defaultCurrency;
        }
    }
}
