<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Coupon;
use App\Models\Customer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Plan;
use App\Models\PlanOrder;
use App\Models\PlanRequest;
use App\Models\Product;
use App\Models\Store;
use App\Models\User;
use Carbon\Carbon;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $user = auth()->user();

        // Super admin always gets full dashboard
        if ($user->type === 'superadmin' || $user->type === 'super admin') {
            return $this->renderDashboard(true);
        }

        // Company users always get full dashboard
        if ($user->type === 'company') {
            return $this->renderDashboard(true);
        }

        // Check if user has dashboard permission
        if ($user->can('manage-dashboard')) {
            return $this->renderDashboard(true);
        }

        // Show default dashboard for users without permission
        return $this->renderDefaultDashboard();
    }

    public function redirectToFirstAvailablePage()
    {
        $user = auth()->user();

        // Define available routes with their permissions
        $routes = [
            ['route' => 'users.index', 'permission' => 'manage-users'],
            ['route' => 'roles.index', 'permission' => 'manage-roles'],

            ['route' => 'plans.index', 'permission' => 'manage-plans'],
            ['route' => 'referral.index', 'permission' => 'manage-referral'],
            ['route' => 'settings.index', 'permission' => 'manage-settings'],
        ];

        // Find first available route
        foreach ($routes as $routeData) {
            if ($user->hasPermissionTo($routeData['permission'])) {
                return redirect()->route($routeData['route']);
            }
        }

        // If no permissions found, logout user
        auth()->logout();

        return redirect()->route('login')->with('error', __('No access permissions found.'));
    }

    private function renderDashboard($hasPermission = true)
    {
        $user = auth()->user();

        // Super Admin gets system-wide dashboard
        if ($user->isSuperAdmin()) {
            return Inertia::render('dashboard', [
                'dashboardData' => $this->getSuperAdminDashboardData(),
                'currentStore' => null,
                'isSuperAdmin' => true,
                'hasPermission' => true,
            ]);
        }

        // Regular users get store-based dashboard
        $storeId = getCurrentStoreId($user);

        if (! $storeId) {
            return Inertia::render('dashboard', [
                'dashboardData' => $this->getEmptyDashboard(),
                'currentStore' => null,
                'isSuperAdmin' => false,
                'hasPermission' => $hasPermission,
            ]);
        }

        $currentStore = Store::find($storeId);
        $dashboardData = $this->getDashboardData($storeId);

        // Add store URLs to current store data
        if ($currentStore) {
            $currentStore->store_url = getStoreUrl($currentStore);
            $currentStore->qr_code_url = getStoreQrCodeUrl($currentStore);
            $currentStore->copy_link_url = getStoreCopyLinkUrl($currentStore);
            $currentStore->visit_store_url = getStoreVisitUrl($currentStore);
        }

        // Get currency settings for company dashboard
        $settings = settings($user->creatorId(), $storeId);
        $defaultCurrency = $settings['defaultCurrency'] ?? 'USD';
        $storeCurrency = \App\Models\Currency::where('code', $defaultCurrency)->first();

        return Inertia::render('dashboard', [
            'dashboardData' => $dashboardData,
            'currentStore' => $currentStore,
            'storeUrl' => $currentStore ? $currentStore->store_url : null,
            'isSuperAdmin' => false,
            'hasPermission' => $hasPermission,
            'settings' => $settings,
            'storeCurrency' => $storeCurrency ? [
                'code' => $storeCurrency->code,
                'symbol' => $storeCurrency->symbol,
                'name' => $storeCurrency->name,
            ] : [
                'code' => 'USD',
                'symbol' => '$',
                'name' => 'US Dollar',
            ],
        ]);
    }

    private function renderDefaultDashboard()
    {
        return Inertia::render('default-dashboard', [
            'message' => 'Welcome! You have limited access to the system.',
            'availableActions' => $this->getAvailableActions(),
        ]);
    }

    private function getAvailableActions()
    {
        $user = auth()->user();
        $actions = [];

        // Check available permissions and suggest actions
        if ($user->can('view-stores')) {
            $actions[] = ['title' => 'Stores', 'route' => 'stores.index', 'description' => 'Manage your stores'];
        }
        if ($user->can('view-products')) {
            $actions[] = ['title' => 'Products', 'route' => 'products.index', 'description' => 'Manage products'];
        }
        if ($user->can('view-orders')) {
            $actions[] = ['title' => 'Orders', 'route' => 'orders.index', 'description' => 'View orders'];
        }
        if ($user->can('view-customers')) {
            $actions[] = ['title' => 'Customers', 'route' => 'customers.index', 'description' => 'Manage customers'];
        }

        return $actions;
    }

    private function getDashboardData($storeId)
    {
        $currentMonth = Carbon::now()->startOfMonth();
        $lastMonth = Carbon::now()->subMonth()->startOfMonth();
        $selectedYear = (int) request('salesYear', Carbon::now()->year);

        $isDemo = isDemo();

        $totalOrders = Order::where('store_id', $storeId)->count();
        $totalProducts = Product::where('store_id', $storeId)->count();
        $totalCustomers = Customer::where('store_id', $storeId)->count();
        $totalRevenue = (float) Order::where('store_id', $storeId)->where('payment_status', 'paid')->sum('total_amount');

        // Calculate monthly revenue for selected year (12 months)
        $monthlyRevenue = [];
        if ($isDemo) {
            $demoRevenues = [
                1  => ['rev' => 50000,  'orders' => 30],
                2  => ['rev' => 60000,  'orders' => 40],
                3  => ['rev' => 65000,  'orders' => 50],
                4  => ['rev' => 40000,  'orders' => 20],
                5  => ['rev' => 5000,  'orders' => 10],
                6  => ['rev' => 20000,  'orders' => 25],
                7  => ['rev' => 50000,  'orders' => 35],
                8  => ['rev' => 80000,  'orders' => 90],
                9  => ['rev' => 60000,  'orders' => 70],
                10 => ['rev' => 45000,  'orders' => 35],
                11 => ['rev' => 50500,  'orders' => 40],
                12 => ['rev' => 55000, 'orders' => 64],
            ];
            for ($i = 1; $i <= 12; $i++) {
                $monthlyRevenue[] = [
                    'month' => date('F Y', mktime(0, 0, 0, $i, 1, $selectedYear)),
                    'short' => date('M', mktime(0, 0, 0, $i, 1, $selectedYear)),
                    'revenue' => $demoRevenues[$i]['rev'],
                    'orders' => $demoRevenues[$i]['orders'],
                ];
            }
        } else {
            for ($i = 1; $i <= 12; $i++) {
                $monthRev = (float) Order::where('store_id', $storeId)
                    ->whereMonth('created_at', $i)
                    ->whereYear('created_at', $selectedYear)
                    ->sum('total_amount');
                $orderCount = Order::where('store_id', $storeId)
                    ->whereMonth('created_at', $i)
                    ->whereYear('created_at', $selectedYear)
                    ->count();

                $monthlyRevenue[] = [
                    'month' => date('F Y', mktime(0, 0, 0, $i, 1, $selectedYear)),
                    'short' => date('M', mktime(0, 0, 0, $i, 1, $selectedYear)),
                    'revenue' => round($monthRev, 2),
                    'orders' => $orderCount,
                ];
            }
        }

        // Available years for filter
        $earliestOrder = Order::where('store_id', $storeId)->min('created_at');
        $firstYear = $earliestOrder ? (int) date('Y', strtotime($earliestOrder)) : Carbon::now()->year;
        $availableYears = range(Carbon::now()->year, max($firstYear, Carbon::now()->year - 4));
        if ($isDemo && count($availableYears) < 3) {
            $availableYears = range(Carbon::now()->year, Carbon::now()->year - 2);
        }

        // Order status distribution
        $orderStatuses = ['delivered', 'processing', 'pending', 'cancelled', 'shipped'];
        $orderStatusDistribution = [];
        $statusColors = [
            'delivered' => '#10B981',
            'processing' => '#3B82F6',
            'pending' => '#F59E0B',
            'shipped' => '#8B5CF6',
            'cancelled' => '#EF4444',
        ];

        foreach ($orderStatuses as $status) {
            $count = Order::where('store_id', $storeId)->where('status', $status)->count();
            if ($count > 0 || $totalOrders === 0) {
                $orderStatusDistribution[] = [
                    'name' => ucfirst($status),
                    'status' => $status,
                    'value' => $count,
                    'color' => $statusColors[$status] ?? '#6B7280',
                ];
            }
        }

        // Monthly growth
        $thisMonthOrders = Order::where('store_id', $storeId)
            ->where('created_at', '>=', $currentMonth)
            ->count();
        $lastMonthOrders = Order::where('store_id', $storeId)
            ->whereBetween('created_at', [$lastMonth, $currentMonth])
            ->count();
        $orderGrowth = $lastMonthOrders > 0
            ? round((($thisMonthOrders - $lastMonthOrders) / $lastMonthOrders) * 100, 1)
            : ($thisMonthOrders > 0 ? 100 : 0);

        $thisMonthRevenue = (float) Order::where('store_id', $storeId)
            ->where('created_at', '>=', $currentMonth)
            ->sum('total_amount');
        $lastMonthRevenue = (float) Order::where('store_id', $storeId)
            ->whereBetween('created_at', [$lastMonth, $currentMonth])
            ->sum('total_amount');
        $revenueGrowth = $lastMonthRevenue > 0
            ? round((($thisMonthRevenue - $lastMonthRevenue) / $lastMonthRevenue) * 100, 1)
            : ($thisMonthRevenue > 0 ? 100 : 0);

        $recentOrders = Order::with(['items.product', 'customer'])
            ->where('store_id', $storeId)
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($order) {
                $firstItem = $order->items->first();
                $product = $firstItem?->product;
                $productName = $firstItem?->product_name ?? $product?->name ?? 'Order Items';
                $productSku = $firstItem?->product_sku ?? $product?->sku ?? 'N/A';

                $productImage = $product?->cover_image;
                if (! $productImage && ! empty($product?->images)) {
                    $imgs = is_array($product->images) ? $product->images : json_decode($product->images, true);
                    if (! empty($imgs) && is_array($imgs)) {
                        $productImage = $imgs[0] ?? null;
                    }
                }

                $totalItemsCount = $order->items->sum('quantity');

                return [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'product_id' => $product?->id,
                    'customer' => trim(($order->customer_first_name ?? '') . ' ' . ($order->customer_last_name ?? '')) ?: ($order->customer?->name ?? 'Guest Customer'),
                    'customer_email' => $order->customer_email ?? $order->customer?->email ?? null,
                    'customer_avatar' => $order->customer?->avatar,
                    'amount' => (float) $order->total_amount,
                    'status' => $order->status,
                    'payment_status' => $order->payment_status,
                    'payment_method' => $order->payment_method ?? 'Online',
                    'date' => $order->created_at->diffForHumans(),
                    'created_at_formatted' => $order->created_at->format('M d, Y'),
                    'product_name' => $productName,
                    'product_sku' => $productSku,
                    'product_image' => $productImage,
                    'total_items' => $totalItemsCount > 0 ? (int) $totalItemsCount : max(1, $order->items->count()),
                ];
            });

        $topProducts = OrderItem::select('product_id', 'product_name')
            ->selectRaw('SUM(quantity) as total_sold, SUM(total_price) as total_revenue')
            ->whereHas('order', function ($query) use ($storeId) {
                $query->where('store_id', $storeId);
            })
            ->groupBy('product_id', 'product_name')
            ->orderBy('total_sold', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($item) {
                $product = Product::find($item->product_id);
                $image = $product?->cover_image;
                if (! $image && ! empty($product?->images)) {
                    $imgs = is_array($product->images) ? $product->images : json_decode($product->images, true);
                    if (! empty($imgs) && is_array($imgs)) {
                        $image = $imgs[0] ?? null;
                    }
                }

                return [
                    'id' => $item->product_id,
                    'name' => $item->product_name,
                    'sku' => $product?->sku ?? 'N/A',
                    'image' => $image,
                    'sold' => (int) $item->total_sold,
                    'price' => $product ? (float) ($product->sale_price ?: $product->price) : 0,
                    'revenue' => (float) ($item->total_revenue ?? 0),
                ];
            });

        // Sales Performance metrics for semi-circular gauge chart (Goal rate & targets)
        $completedOrders = Order::where('store_id', $storeId)
            ->whereIn('status', ['delivered', 'shipped', 'completed'])
            ->count();
        $fulfillmentRate = $totalOrders > 0
            ? min(100, (int) round(($completedOrders / $totalOrders) * 100))
            : 0;
        $salesGoalRate = $totalOrders > 0 ? $fulfillmentRate : ($isDemo ? 85 : 0);

        // Category Sales performance
        $categoryYear = (int) request('categoryYear', $selectedYear);
        $categoryMonth = request('categoryMonth', (string) Carbon::now()->month);

        $categoryQuery = OrderItem::whereHas('order', function ($q) use ($storeId, $categoryYear, $categoryMonth) {
            $q->where('store_id', $storeId)
                ->whereYear('created_at', $categoryYear);
            if ($categoryMonth !== 'all' && is_numeric($categoryMonth)) {
                $q->whereMonth('created_at', (int) $categoryMonth);
            }
        })
            ->join('products', 'order_items.product_id', '=', 'products.id')
            ->join('categories', 'products.category_id', '=', 'categories.id')
            ->select('categories.name as category_name', 'categories.id as category_id')
            ->selectRaw('SUM(order_items.total_price) as total_revenue, SUM(order_items.quantity) as total_sold')
            ->groupBy('categories.id', 'categories.name')
            ->orderByDesc('total_revenue')
            ->limit(10)
            ->get();

        if ($categoryQuery->isEmpty()) {
            $fallbackQuery = OrderItem::whereHas('order', function ($q) use ($storeId) {
                $q->where('store_id', $storeId);
            })
                ->join('products', 'order_items.product_id', '=', 'products.id')
                ->join('categories', 'products.category_id', '=', 'categories.id')
                ->select('categories.name as category_name', 'categories.id as category_id')
                ->selectRaw('SUM(order_items.total_price) as total_revenue, SUM(order_items.quantity) as total_sold')
                ->groupBy('categories.id', 'categories.name')
                ->orderByDesc('total_revenue')
                ->limit(10)
                ->get();

            if ($fallbackQuery->isNotEmpty()) {
                $categoryQuery = $fallbackQuery;
            } else {
                $categoryQuery = Category::where('store_id', $storeId)
                    ->where('is_active', 1)
                    ->limit(6)
                    ->get()
                    ->map(function ($cat) {
                        return (object) [
                            'category_name' => $cat->name,
                            'category_id' => $cat->id,
                            'total_revenue' => 0,
                            'total_sold' => 0,
                        ];
                    });
            }
        }

        if ($isDemo) {
            $monthMultiplier = ($categoryMonth !== 'all' && is_numeric($categoryMonth))
                ? (0.85 + (((int) $categoryMonth) * 0.03))
                : 1.0;
            $salesByCategory = [
                ['name' => 'Electronics & Gadgets', 'revenue' => round(5420.00 * $monthMultiplier, 2), 'sold' => (int) round(48 * $monthMultiplier)],
                ['name' => 'Fashion & Apparel', 'revenue' => round(4650.00 * $monthMultiplier, 2), 'sold' => (int) round(62 * $monthMultiplier)],
                ['name' => 'Home & Living', 'revenue' => round(3890.00 * $monthMultiplier, 2), 'sold' => (int) round(39 * $monthMultiplier)],
                ['name' => 'Beauty & Personal Care', 'revenue' => round(3120.00 * $monthMultiplier, 2), 'sold' => (int) round(54 * $monthMultiplier)],
                ['name' => 'Sports & Outdoors', 'revenue' => round(2480.00 * $monthMultiplier, 2), 'sold' => (int) round(31 * $monthMultiplier)],
                ['name' => 'Kitchen & Dining', 'revenue' => round(2150.00 * $monthMultiplier, 2), 'sold' => (int) round(28 * $monthMultiplier)],
                ['name' => 'Books & Stationery', 'revenue' => round(1460.00 * $monthMultiplier, 2), 'sold' => (int) round(35 * $monthMultiplier)],
            ];
            $totalCategoryRevenue = array_sum(array_column($salesByCategory, 'revenue'));
        } else {
            $salesByCategory = $categoryQuery->map(function ($item) {
                return [
                    'name' => $item->category_name,
                    'revenue' => round((float) $item->total_revenue, 2),
                    'sold' => (int) $item->total_sold,
                ];
            })->values()->toArray();

            $totalCategoryRevenue = array_sum(array_column($salesByCategory, 'revenue'));
        }

        // Dispatch Health & Fulfillment Performance metrics
        if ($isDemo) {
            $dispatchHealth = [
                'score' => 96,
                'onTimeRate' => 96.4,
                'awaitingDispatch' => 5,
                'avgDispatchTime' => '18 hrs',
                'trackedRate' => 98.2,
                'totalDispatched' => 375,
                'status' => 'Excellent',
                'message' => 'Dispatch operations are operating at peak health with zero critical delays.',
                'targetWindow' => '24-48 hrs',
                'benchmarkDiff' => '6 hrs faster than average',
            ];
        } else {
            $awaitingDispatch = Order::where('store_id', $storeId)
                ->whereIn('status', ['pending', 'processing'])
                ->count();
            $dispatchedOrders = Order::where('store_id', $storeId)
                ->whereIn('status', ['shipped', 'delivered', 'completed'])
                ->count();
            $trackedOrders = Order::where('store_id', $storeId)
                ->whereIn('status', ['shipped', 'delivered', 'completed'])
                ->whereNotNull('tracking_number')
                ->where('tracking_number', '!=', '')
                ->count();

            $trackedRate = $dispatchedOrders > 0
                ? round(($trackedOrders / $dispatchedOrders) * 100, 1)
                : ($totalOrders > 0 ? 92.5 : 100);

            // On-time dispatch rate: check shipped_at within 48h of created_at
            $ordersWithTimestamps = Order::where('store_id', $storeId)
                ->whereNotNull('shipped_at')
                ->whereNotNull('created_at')
                ->get();

            if ($ordersWithTimestamps->isNotEmpty()) {
                $onTimeCount = $ordersWithTimestamps->filter(function ($ord) {
                    return Carbon::parse($ord->created_at)->diffInHours(Carbon::parse($ord->shipped_at)) <= 48;
                })->count();
                $onTimeRate = round(($onTimeCount / $ordersWithTimestamps->count()) * 100, 1);
                $avgHours = round($ordersWithTimestamps->avg(function ($ord) {
                    return Carbon::parse($ord->created_at)->diffInHours(Carbon::parse($ord->shipped_at));
                }));
                $avgDispatchTime = $avgHours >= 24 ? round($avgHours / 24, 1) . ' days' : $avgHours . ' hrs';
            } else {
                $onTimeRate = $totalOrders > 0
                    ? max(60, min(98, round(($dispatchedOrders / max(1, $totalOrders)) * 100, 1)))
                    : 100;
                $avgDispatchTime = '24 hrs';
            }

            // Overall health score calculation
            $healthScore = (int) round(($onTimeRate * 0.7) + ($trackedRate * 0.3));
            $healthScore = max(0, min(100, $healthScore));

            if ($healthScore >= 90) {
                $status = 'Excellent';
                $message = 'Dispatch operations are operating at peak health with minimal backlog.';
            } elseif ($healthScore >= 75) {
                $status = 'Good';
                $message = 'Shipping turnaround is steady. A small queue of orders is awaiting dispatch.';
            } elseif ($healthScore >= 50) {
                $status = 'Fair';
                $message = 'Dispatch queue is growing. Fulfill pending orders to prevent shipping delays.';
            } else {
                $status = 'Needs Attention';
                $message = 'Orders are waiting for dispatch. Process pending shipments to restore health.';
            }

            $dispatchHealth = [
                'score' => $healthScore,
                'onTimeRate' => $onTimeRate,
                'awaitingDispatch' => $awaitingDispatch,
                'avgDispatchTime' => $avgDispatchTime,
                'trackedRate' => $trackedRate,
                'totalDispatched' => $dispatchedOrders,
                'status' => $status,
                'message' => $message,
                'targetWindow' => '24-48 hrs',
                'benchmarkDiff' => 'Standard fulfillment target',
            ];
        }

        return [
            'metrics' => [
                'orders' => $totalOrders,
                'products' => $totalProducts,
                'customers' => $totalCustomers,
                'revenue' => $totalRevenue,
                'thisMonthRevenue' => $thisMonthRevenue,
                'revenueGrowth' => $revenueGrowth,
                'thisMonthOrders' => $thisMonthOrders,
                'orderGrowth' => $orderGrowth,
            ],
            'salesPerformance' => [
                'rate' => $salesGoalRate,
                'completedOrders' => $completedOrders,
                'totalOrders' => $totalOrders,
                'fulfillmentRate' => $fulfillmentRate,
                'monthlyRevenue' => $thisMonthRevenue,
                'revenueGrowth' => $revenueGrowth,
                'orderGrowth' => $orderGrowth,
            ],
            'monthlyRevenue' => $monthlyRevenue,
            'salesYear' => $selectedYear,
            'availableYears' => $availableYears,
            'salesByCategory' => $salesByCategory,
            'totalCategoryRevenue' => $totalCategoryRevenue,
            'categoryYear' => $categoryYear,
            'categoryMonth' => $categoryMonth,
            'orderStatusDistribution' => $orderStatusDistribution,
            'recentOrders' => $recentOrders,
            'topProducts' => $topProducts,
            'dispatchHealth' => $dispatchHealth,
            'isDemo' => $isDemo,
        ];
    }

    private function getSuperAdminDashboardData()
    {
        $isDemo = isDemo();
        $currentMonth = Carbon::now()->startOfMonth();
        $lastMonth = Carbon::now()->subMonth()->startOfMonth();
        $revenueYear = (int) request('revenueYear', Carbon::now()->year);
        $companiesYear = (int) request('companiesYear', Carbon::now()->year);

        // System-wide metrics
        $totalCompanies = User::where('type', 'company')->count();
        $totalActivePlanCompanies = User::where('type', 'company')->where(function ($q) {
            $q->where('plan_is_active', '1')
                ->orWhere('plan_is_active', 1)
                ->orWhere('plan_is_active', true);
        })->count();

        $totalStores = Store::count();
        // Count active stores from store_configuration
        $activeStores = Store::whereHas('configurations', function ($q) {
            $q->where('key', 'store_status')->where('value', 'true');
        })->count();
        // Add stores without configuration (default active)
        $storesWithoutConfig = Store::whereDoesntHave('configurations', function ($q) {
            $q->where('key', 'store_status');
        })->count();
        $activeStores += $storesWithoutConfig;

        $totalPlans = Plan::count();
        $activePlans = Plan::where('is_plan_enable', 'on')->count();
        $totalRevenue = (float) (PlanOrder::where('status', 'approved')->sum('final_price') ?? 0);
        $monthlyRevenue = (float) (PlanOrder::where('status', 'approved')
            ->where('created_at', '>=', $currentMonth)
            ->sum('final_price') ?? 0);
        $lastMonthRevenue = (float) (PlanOrder::where('status', 'approved')
            ->whereBetween('created_at', [$lastMonth, $currentMonth])
            ->sum('final_price') ?? 0);

        if ($isDemo) {
            $monthlyGrowth = 18.5; // Demo mode: show positive growth
            if ($totalRevenue == 0) {
                $totalRevenue = 99400.00;
            }
            if ($monthlyRevenue == 0) {
                $monthlyRevenue = 12400.00;
            }
        } elseif ($lastMonthRevenue > 0) {
            $monthlyGrowth = (($monthlyRevenue - $lastMonthRevenue) / $lastMonthRevenue) * 100;
        } elseif ($monthlyRevenue > 0) {
            $monthlyGrowth = 100;
        } else {
            $monthlyGrowth = 0;
        }

        // Monthly SaaS revenue for selected year (12 months)
        if ($isDemo) {
            $demoRevenue = [4200, 5800, 3900, 7100, 6400, 8900, 7600, 9200, 8100, 10500, 9800, 12400];
            $chartMonthlyRevenue = [];
            for ($i = 1; $i <= 12; $i++) {
                $chartMonthlyRevenue[] = [
                    'month' => date('F Y', mktime(0, 0, 0, $i, 1, $revenueYear)),
                    'short' => date('M', mktime(0, 0, 0, $i, 1, $revenueYear)),
                    'revenue' => (float) round($demoRevenue[$i - 1] * (1.0 + ((($revenueYear % 5) - 2) * 0.08)), 2),
                ];
            }
        } else {
            $chartMonthlyRevenue = [];
            for ($i = 1; $i <= 12; $i++) {
                $rev = (float) PlanOrder::where('status', 'approved')
                    ->whereMonth('created_at', $i)
                    ->whereYear('created_at', $revenueYear)
                    ->sum('final_price');
                $chartMonthlyRevenue[] = [
                    'month' => date('F Y', mktime(0, 0, 0, $i, 1, $revenueYear)),
                    'short' => date('M', mktime(0, 0, 0, $i, 1, $revenueYear)),
                    'revenue' => round($rev, 2),
                ];
            }
        }

        // Monthly Company registrations for selected year (12 months)
        if ($isDemo) {
            $demoCompanies = [3, 5, 4, 7, 6, 9, 8, 11, 7, 13, 10, 15];
            $chartMonthlyCompanies = [];
            for ($i = 1; $i <= 12; $i++) {
                $chartMonthlyCompanies[] = [
                    'month' => date('F Y', mktime(0, 0, 0, $i, 1, $companiesYear)),
                    'short' => date('M', mktime(0, 0, 0, $i, 1, $companiesYear)),
                    'count' => max(1, (int) round($demoCompanies[$i - 1] * (1.0 + ((($companiesYear % 5) - 2) * 0.08)))),
                ];
            }
        } else {
            $chartMonthlyCompanies = [];
            for ($i = 1; $i <= 12; $i++) {
                $compCount = User::where('type', 'company')
                    ->whereMonth('created_at', $i)
                    ->whereYear('created_at', $companiesYear)
                    ->count();
                $chartMonthlyCompanies[] = [
                    'month' => date('F Y', mktime(0, 0, 0, $i, 1, $companiesYear)),
                    'short' => date('M', mktime(0, 0, 0, $i, 1, $companiesYear)),
                    'count' => $compCount,
                ];
            }
        }

        $currentYear = (int) Carbon::now()->year;
        $earliestCompany = User::where('type', 'company')->min('created_at');
        $earliestRevenue = PlanOrder::where('status', 'approved')->min('created_at');
        $firstCompYear = $earliestCompany ? (int) date('Y', strtotime($earliestCompany)) : $currentYear;
        $firstRevYear = $earliestRevenue ? (int) date('Y', strtotime($earliestRevenue)) : $currentYear;
        $minHistoryYear = min($currentYear - 3, $firstCompYear, $firstRevYear);
        $availableYears = range($currentYear + 3, $minHistoryYear);

        // Plan orders
        $pendingOrders = PlanOrder::where('status', 'pending')->count();
        $approvedOrders = PlanOrder::where('status', 'approved')->count();
        $totalOrders = PlanOrder::count();

        // Plan requests
        $pendingRequests = PlanRequest::where('status', 'pending')->count();

        // Coupons
        $activeCoupons = Coupon::where('status', true)
            ->where(function ($query) {
                $query->whereNull('expiry_date')
                    ->orWhere('expiry_date', '>=', now());
            })
            ->count();
        $totalCoupons = Coupon::count();

        // Recent registered companies with plans and statuses
        $recentCompanies = User::where('type', 'company')
            ->with('plan')
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($company) {
                return [
                    'id' => $company->id,
                    'name' => $company->name,
                    'email' => $company->email,
                    'avatar' => $company->avatar,
                    'plan_name' => $company->plan?->name ?? 'Free',
                    'plan_is_active' => (bool) $company->plan_is_active,
                    'status' => (!empty($company->status)) ? $company->status : ($company->is_enable_login ? 'active' : 'inactive'),
                    'created_at' => $company->created_at ? (function_exists('formatDateTime') ? formatDateTime($company->created_at, false) : $company->created_at->format('Y-m-d')) : '',
                    'raw_created_at' => $company->created_at ? $company->created_at->toISOString() : null,
                    'date' => $company->created_at ? (function_exists('formatDateTime') ? formatDateTime($company->created_at, false) : $company->created_at->format('Y-m-d')) : '',
                ];
            });

        // Recent system activities
        $recentActivity = $this->getRecentSystemActivity();

        // Legacy recent orders fallback
        $recentOrders = PlanOrder::with(['user', 'plan'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->groupBy('user_id')
            ->map(function ($userOrders) {
                return $userOrders->first();
            })
            ->take(5)
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'company' => $order->user ? $order->user->name : 'N/A',
                    'plan' => $order->plan ? $order->plan->name : 'N/A',
                    'amount' => (float) $order->final_price,
                    'status' => $order->status,
                    'date' => $order->created_at->diffForHumans(),
                ];
            })
            ->values();

        // Top performing plans
        $topPlans = PlanOrder::select('plan_id')
            ->selectRaw('COUNT(*) as order_count, SUM(final_price) as total_revenue')
            ->where('status', 'approved')
            ->with('plan')
            ->groupBy('plan_id')
            ->orderBy('total_revenue', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->plan_id,
                    'name' => $item->plan ? $item->plan->name : 'Unknown Plan',
                    'orders' => $item->order_count,
                    'revenue' => (float) $item->total_revenue,
                    'price' => $item->plan ? (float) $item->plan->price : 0,
                    'subscribers' => $item->order_count,
                ];
            });

        if ($topPlans->isEmpty()) {
            $topPlans = Plan::withCount(['users' => function ($q) {
                $q->where('type', 'company');
            }])
                ->orderBy('users_count', 'desc')
                ->take(5)
                ->get()
                ->map(function ($plan) {
                    return [
                        'id' => $plan->id,
                        'name' => $plan->name,
                        'orders' => $plan->users_count,
                        'revenue' => (float) ($plan->users_count * $plan->price),
                        'price' => (float) $plan->price,
                        'subscribers' => $plan->users_count,
                    ];
                });
        }

        return [
            'metrics' => [
                'totalCompanies' => $totalCompanies,
                'totalActivePlanCompanies' => $totalActivePlanCompanies,
                'totalStores' => $totalStores,
                'activeStores' => $activeStores,
                'totalPlans' => $totalPlans,
                'activePlans' => $activePlans,
                'totalRevenue' => $totalRevenue,
                'monthlyRevenue' => $monthlyRevenue,
                'monthlyGrowth' => round($monthlyGrowth, 2),
                'pendingRequests' => $pendingRequests,
                'pendingOrders' => $pendingOrders,
                'approvedOrders' => $approvedOrders,
                'totalOrders' => $totalOrders,
                'activeCoupons' => $activeCoupons,
                'totalCoupons' => $totalCoupons,
            ],
            'chartMonthlyRevenue' => $chartMonthlyRevenue,
            'monthlyRevenue' => $chartMonthlyRevenue,
            'chartMonthlyCompanies' => $chartMonthlyCompanies,
            'monthlyCompanies' => $chartMonthlyCompanies,
            'revenueYear' => $revenueYear,
            'companiesYear' => $companiesYear,
            'availableYears' => $availableYears,
            'availableCompanyYears' => $availableYears,
            'recentOrders' => $recentOrders,
            'recentActivity' => $recentCompanies,
            'recentCompanies' => $recentCompanies,
            'topPlans' => $topPlans,
            'systemStats' => [
                'totalUsers' => User::count(),
                'activeUsers' => User::where('is_enable_login', 1)->count(),
                'totalStores' => $totalStores,
                'activeStores' => $activeStores,
            ],
            'isDemo' => $isDemo,
        ];
    }

    private function getRecentSystemActivity()
    {
        $activities = [];

        // Recent company registrations
        $recentCompanies = User::where('type', 'company')
            ->latest()
            ->take(2)
            ->get();

        foreach ($recentCompanies as $company) {
            $activities[] = [
                'id' => 'company_' . $company->id,
                'type' => 'company_registered',
                'name' => $company->name,
                'email' => $company->email,
                'avatar' => $company->avatar,
                'description' => 'New company "' . $company->name . '" registered',
                'company' => $company->name,
                'time' => $company->created_at->diffForHumans(),
                'date' => $company->created_at->format('M d, Y'),
                'status' => 'active',
                'created_at' => $company->created_at,
            ];
        }

        // Recent store creations
        $recentStores = Store::with('user')
            ->latest()
            ->take(2)
            ->get();

        foreach ($recentStores as $store) {
            $activities[] = [
                'id' => 'store_' . $store->id,
                'type' => 'store_created',
                'name' => $store->name,
                'email' => $store->user->email ?? null,
                'avatar' => $store->user?->avatar,
                'description' => 'New store "' . $store->name . '" created by ' . ($store->user->name ?? 'Unknown'),
                'company' => $store->user->name ?? 'Unknown',
                'time' => $store->created_at->diffForHumans(),
                'date' => $store->created_at->format('M d, Y'),
                'status' => ($store->is_active ?? true) ? 'active' : 'inactive',
                'created_at' => $store->created_at,
            ];
        }

        // Recent plan subscriptions (approved orders)
        $recentSubscriptions = PlanOrder::with(['user', 'plan'])
            ->where('status', 'approved')
            ->latest()
            ->take(2)
            ->get();

        foreach ($recentSubscriptions as $order) {
            $activities[] = [
                'id' => 'subscription_' . $order->id,
                'type' => 'plan_subscribed',
                'name' => $order->user->name ?? 'Unknown Company',
                'email' => $order->user->email ?? null,
                'avatar' => $order->user?->avatar,
                'description' => ($order->user->name ?? 'Unknown') . ' subscribed to "' . ($order->plan->name ?? 'Unknown Plan') . '"',
                'company' => $order->user->name ?? 'Unknown',
                'time' => $order->created_at->diffForHumans(),
                'date' => $order->created_at->format('M d, Y'),
                'status' => 'approved',
                'created_at' => $order->created_at,
            ];
        }

        // Recent plan requests
        $recentRequests = PlanRequest::with(['user', 'plan'])
            ->latest()
            ->take(1)
            ->get();

        foreach ($recentRequests as $request) {
            $activities[] = [
                'id' => 'request_' . $request->id,
                'type' => 'plan_requested',
                'name' => $request->user->name ?? 'Unknown Company',
                'email' => $request->user->email ?? null,
                'avatar' => $request->user?->avatar,
                'description' => ($request->user->name ?? 'Unknown') . ' requested "' . ($request->plan->name ?? 'Unknown Plan') . '" upgrade',
                'company' => $request->user->name ?? 'Unknown',
                'time' => $request->created_at->diffForHumans(),
                'date' => $request->created_at->format('M d, Y'),
                'status' => $request->status ?? 'pending',
                'created_at' => $request->created_at,
            ];
        }

        // Sort by creation time (most recent first)
        usort($activities, function ($a, $b) {
            return $b['created_at']->timestamp - $a['created_at']->timestamp;
        });

        // Remove created_at from final output and return top 5
        return collect(array_slice($activities, 0, 5))->map(function ($activity) {
            unset($activity['created_at']);
            return $activity;
        })->toArray();
    }

    private function getEmptyDashboard()
    {
        $isDemo = isDemo();

        if ($isDemo) {
            $selectedYear = Carbon::now()->year;
            $demoRevenues = [
                1 => ['rev' => 2850.00, 'orders' => 14],
                2 => ['rev' => 3420.50, 'orders' => 18],
                3 => ['rev' => 4180.00, 'orders' => 22],
                4 => ['rev' => 4950.00, 'orders' => 27],
                5 => ['rev' => 5680.00, 'orders' => 31],
                6 => ['rev' => 6920.00, 'orders' => 36],
                7 => ['rev' => 8450.00, 'orders' => 42],
                8 => ['rev' => 7890.00, 'orders' => 38],
                9 => ['rev' => 8740.00, 'orders' => 44],
                10 => ['rev' => 9350.00, 'orders' => 49],
                11 => ['rev' => 10850.00, 'orders' => 55],
                12 => ['rev' => 12450.00, 'orders' => 62],
            ];
            $monthlyRevenue = [];
            for ($i = 1; $i <= 12; $i++) {
                $monthlyRevenue[] = [
                    'month' => date('F Y', mktime(0, 0, 0, $i, 1, $selectedYear)),
                    'short' => date('M', mktime(0, 0, 0, $i, 1, $selectedYear)),
                    'revenue' => $demoRevenues[$i]['rev'],
                    'orders' => $demoRevenues[$i]['orders'],
                ];
            }
            $salesByCategory = [
                ['name' => 'Electronics & Gadgets', 'revenue' => 5420.00, 'sold' => 48],
                ['name' => 'Fashion & Apparel', 'revenue' => 4650.00, 'sold' => 62],
                ['name' => 'Home & Living', 'revenue' => 3890.00, 'sold' => 39],
                ['name' => 'Beauty & Personal Care', 'revenue' => 3120.00, 'sold' => 54],
                ['name' => 'Sports & Outdoors', 'revenue' => 2480.00, 'sold' => 31],
                ['name' => 'Kitchen & Dining', 'revenue' => 2150.00, 'sold' => 28],
                ['name' => 'Books & Stationery', 'revenue' => 1460.00, 'sold' => 35],
            ];

            return [
                'metrics' => [
                    'orders' => 441,
                    'products' => 38,
                    'customers' => 142,
                    'revenue' => 85730.50,
                    'thisMonthRevenue' => 9350.00,
                    'revenueGrowth' => 14.8,
                    'thisMonthOrders' => 49,
                    'orderGrowth' => 11.4,
                ],
                'salesPerformance' => [
                    'rate' => 85,
                    'completedOrders' => 375,
                    'totalOrders' => 441,
                    'fulfillmentRate' => 85,
                    'monthlyRevenue' => 9350.00,
                    'revenueGrowth' => 14.8,
                    'orderGrowth' => 11.4,
                ],
                'monthlyRevenue' => $monthlyRevenue,
                'salesYear' => $selectedYear,
                'availableYears' => range($selectedYear, $selectedYear - 2),
                'salesByCategory' => $salesByCategory,
                'totalCategoryRevenue' => array_sum(array_column($salesByCategory, 'revenue')),
                'categoryYear' => $selectedYear,
                'categoryMonth' => (string) Carbon::now()->month,
                'orderStatusDistribution' => [
                    ['name' => 'Delivered', 'status' => 'delivered', 'value' => 240, 'color' => '#10B981'],
                    ['name' => 'Shipped', 'status' => 'shipped', 'value' => 135, 'color' => '#8B5CF6'],
                    ['name' => 'Processing', 'status' => 'processing', 'value' => 38, 'color' => '#3B82F6'],
                    ['name' => 'Pending', 'status' => 'pending', 'value' => 18, 'color' => '#F59E0B'],
                    ['name' => 'Cancelled', 'status' => 'cancelled', 'value' => 10, 'color' => '#EF4444'],
                ],
                'recentOrders' => [],
                'topProducts' => [],
                'dispatchHealth' => [
                    'score' => 96,
                    'onTimeRate' => 96.4,
                    'awaitingDispatch' => 5,
                    'avgDispatchTime' => '18 hrs',
                    'trackedRate' => 98.2,
                    'totalDispatched' => 375,
                    'status' => 'Excellent',
                    'message' => 'Dispatch operations are operating at peak health with zero critical delays.',
                    'targetWindow' => '24-48 hrs',
                    'benchmarkDiff' => '6 hrs faster than average',
                ],
                'isDemo' => true,
            ];
        }

        return [
            'metrics' => [
                'orders' => 0,
                'products' => 0,
                'customers' => 0,
                'revenue' => 0,
            ],
            'recentOrders' => [],
            'topProducts' => [],
            'salesByCategory' => [],
            'totalCategoryRevenue' => 0,
            'categoryYear' => Carbon::now()->year,
            'categoryMonth' => (string) Carbon::now()->month,
            'dispatchHealth' => [
                'score' => 100,
                'onTimeRate' => 100,
                'awaitingDispatch' => 0,
                'avgDispatchTime' => '24 hrs',
                'trackedRate' => 100,
                'totalDispatched' => 0,
                'status' => 'Excellent',
                'message' => 'No active dispatch bottlenecks. Ready to fulfill incoming orders.',
                'targetWindow' => '24-48 hrs',
                'benchmarkDiff' => 'Standard fulfillment target',
            ],
            'isDemo' => false,
        ];
    }

    public function export()
    {
        $user = auth()->user();

        if ($user->isSuperAdmin()) {
            return $this->exportSuperAdminDashboard();
        }

        $storeId = getCurrentStoreId($user);

        if (! $storeId) {
            return response()->json(['error' => 'No store selected'], 400);
        }

        $store = Store::find($storeId);
        $dashboardData = $this->getDashboardData($storeId);

        $csvData = [];
        $csvData[] = ['Dashboard Export - ' . $store->name];
        $csvData[] = ['Generated on: ' . now()->format('Y-m-d H:i:s')];
        $csvData[] = [];

        // Metrics
        $csvData[] = ['METRICS'];
        $csvData[] = ['Total Orders', $dashboardData['metrics']['orders']];
        $csvData[] = ['Total Products', $dashboardData['metrics']['products']];
        $csvData[] = ['Total Customers', $dashboardData['metrics']['customers']];
        $csvData[] = ['Total Revenue', formatStoreCurrency($dashboardData['metrics']['revenue'], $user->creatorId(), $storeId)];
        $csvData[] = [];

        // Recent Orders
        $csvData[] = ['RECENT ORDERS'];
        $csvData[] = ['Order Number', 'Customer', 'Amount', 'Status'];
        foreach ($dashboardData['recentOrders'] as $order) {
            $csvData[] = [$order['order_number'], $order['customer'], formatStoreCurrency($order['amount'], $user->creatorId(), $storeId), $order['status']];
        }
        $csvData[] = [];

        // Top Products
        $csvData[] = ['TOP PRODUCTS'];
        $csvData[] = ['Product Name', 'Units Sold', 'Price'];
        foreach ($dashboardData['topProducts'] as $product) {
            $csvData[] = [$product['name'], $product['sold'], formatStoreCurrency($product['price'], $user->creatorId(), $storeId)];
        }

        $filename = 'dashboard-export-' . $store->slug . '-' . now()->format('Y-m-d') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];

        $callback = function () use ($csvData) {
            $file = fopen('php://output', 'w');
            foreach ($csvData as $row) {
                fputcsv($file, $row);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    private function exportSuperAdminDashboard()
    {
        $dashboardData = $this->getSuperAdminDashboardData();

        $csvData = [];
        $csvData[] = ['Super Admin Dashboard Export'];
        $csvData[] = ['Generated on: ' . now()->format('Y-m-d H:i:s')];
        $csvData[] = [];

        // System Metrics
        $csvData[] = ['SYSTEM OVERVIEW'];
        $csvData[] = ['Total Companies', $dashboardData['metrics']['totalCompanies']];
        $csvData[] = ['Total Revenue', '$' . number_format($dashboardData['metrics']['totalRevenue'], 2)];
        $csvData[] = ['Monthly Growth', $dashboardData['metrics']['monthlyGrowth'] . '%'];
        $csvData[] = ['Monthly Revenue', '$' . number_format($dashboardData['metrics']['monthlyRevenue'], 2)];
        $csvData[] = [];

        // Plan Management
        $csvData[] = ['PLAN MANAGEMENT'];
        $csvData[] = ['Active Plans', $dashboardData['metrics']['activePlans']];
        $csvData[] = ['Total Plans', $dashboardData['metrics']['totalPlans']];
        $csvData[] = ['Approved Orders', $dashboardData['metrics']['approvedOrders']];
        $csvData[] = ['Pending Orders', $dashboardData['metrics']['pendingOrders']];
        $csvData[] = ['Pending Requests', $dashboardData['metrics']['pendingRequests']];
        $csvData[] = [];

        // System Features
        $csvData[] = ['SYSTEM FEATURES'];
        $csvData[] = ['Active Coupons', $dashboardData['metrics']['activeCoupons']];
        $csvData[] = ['Total Coupons', $dashboardData['metrics']['totalCoupons']];
        if (isset($dashboardData['systemStats'])) {
            $csvData[] = ['Total Users', $dashboardData['systemStats']['totalUsers']];
            $csvData[] = ['Active Users', $dashboardData['systemStats']['activeUsers']];
            $csvData[] = ['Total Stores', $dashboardData['systemStats']['totalStores']];
            $csvData[] = ['Active Stores', $dashboardData['systemStats']['activeStores']];
        }
        $csvData[] = [];

        // Recent Orders
        $csvData[] = ['RECENT PLAN ORDERS'];
        $csvData[] = ['Order Number', 'Company', 'Plan', 'Amount', 'Status'];
        foreach ($dashboardData['recentOrders'] as $order) {
            $csvData[] = [$order['order_number'], $order['company'], $order['plan'], '$' . number_format($order['amount'], 2), $order['status']];
        }
        $csvData[] = [];

        // Top Plans
        if (! empty($dashboardData['topPlans'])) {
            $csvData[] = ['TOP PERFORMING PLANS'];
            $csvData[] = ['Plan Name', 'Orders', 'Revenue', 'Monthly Price'];
            foreach ($dashboardData['topPlans'] as $plan) {
                $csvData[] = [$plan['name'], $plan['orders'], '$' . number_format($plan['revenue'], 2), '$' . number_format($plan['price'], 2)];
            }
        }

        $filename = 'superadmin-dashboard-export-' . now()->format('Y-m-d') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];

        $callback = function () use ($csvData) {
            $file = fopen('php://output', 'w');
            foreach ($csvData as $row) {
                fputcsv($file, $row);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
