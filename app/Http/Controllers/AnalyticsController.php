<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Customer;
use App\Models\Product;
use App\Models\OrderItem;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Carbon\Carbon;

class AnalyticsController extends BaseController
{
    public function index(Request $request)
    {
        $user = Auth::user();
        $storeId = getCurrentStoreId($user);

        // Sanitize and validate trend $days parameters for both charts independently
        $revenueDaysInput = $request->input('revenue_days', $request->input('days', 15));
        $revenueDays = (is_scalar($revenueDaysInput) && is_numeric($revenueDaysInput)) ? (int) $revenueDaysInput : 15;
        if (!in_array($revenueDays, [7, 15, 30], true)) {
            $revenueDays = 15;
        }

        $orderDaysInput = $request->input('order_days', $request->input('days', 15));
        $orderDays = (is_scalar($orderDaysInput) && is_numeric($orderDaysInput)) ? (int) $orderDaysInput : 15;
        if (!in_array($orderDays, [7, 15, 30], true)) {
            $orderDays = 15;
        }
        $days = $revenueDays;

        $now = Carbon::now();
        $currentYear = (int) $now->format('Y');
        $currentMonth = (int) $now->format('n');

        // Robust Month & Year parameter sanitization against tampering
        $monthInput = $request->input('month');
        $yearInput = $request->input('year');
        $periodInput = $request->input('period');

        $selectedMonth = null;
        $selectedYear = null;

        if ($monthInput !== null && is_scalar($monthInput) && is_numeric($monthInput)) {
            $m = (int) $monthInput;
            if ($m >= 1 && $m <= 12) {
                $selectedMonth = $m;
            }
        }

        if ($yearInput !== null && is_scalar($yearInput) && is_numeric($yearInput)) {
            $y = (int) $yearInput;
            if ($y >= 2000 && $y <= ($currentYear + 5)) {
                $selectedYear = $y;
            }
        }

        // If period is provided in YYYY-MM format and month/year were not fully specified
        if (($selectedMonth === null || $selectedYear === null) && is_string($periodInput) && preg_match('/^(\d{4})-(\d{2})$/', trim($periodInput), $matches)) {
            $pYear = (int) $matches[1];
            $pMonth = (int) $matches[2];
            if ($pMonth >= 1 && $pMonth <= 12 && $pYear >= 2000 && $pYear <= ($currentYear + 5)) {
                $selectedYear = $selectedYear ?? $pYear;
                $selectedMonth = $selectedMonth ?? $pMonth;
            }
        }

        // Safe fallback to current month & year
        $selectedMonth = $selectedMonth ?? $currentMonth;
        $selectedYear = $selectedYear ?? $currentYear;
        $period = sprintf('%04d-%02d', $selectedYear, $selectedMonth);

        // Sanitize custom date inputs with full exception shielding
        $startDateInput = $request->input('start_date');
        $endDateInput = $request->input('end_date');
        $startDate = (is_string($startDateInput) && preg_match('/^\d{4}-\d{2}-\d{2}$/', trim($startDateInput))) ? trim($startDateInput) : null;
        $endDate = (is_string($endDateInput) && preg_match('/^\d{4}-\d{2}-\d{2}$/', trim($endDateInput))) ? trim($endDateInput) : null;

        if ($startDate) {
            try {
                Carbon::parse($startDate);
            } catch (\Throwable $e) {
                $startDate = null;
            }
        }
        if ($endDate) {
            try {
                Carbon::parse($endDate);
            } catch (\Throwable $e) {
                $endDate = null;
            }
        }
        if ($startDate && $endDate && $startDate > $endDate) {
            $temp = $startDate;
            $startDate = $endDate;
            $endDate = $temp;
        }

        // Year options: current year down 5 years
        $availableYears = range($currentYear, max(2020, $currentYear - 5));

        // Month list: 1 to 12
        $availableMonths = [
            ['value' => 1, 'name' => 'January'],
            ['value' => 2, 'name' => 'February'],
            ['value' => 3, 'name' => 'March'],
            ['value' => 4, 'name' => 'April'],
            ['value' => 5, 'name' => 'May'],
            ['value' => 6, 'name' => 'June'],
            ['value' => 7, 'name' => 'July'],
            ['value' => 8, 'name' => 'August'],
            ['value' => 9, 'name' => 'September'],
            ['value' => 10, 'name' => 'October'],
            ['value' => 11, 'name' => 'November'],
            ['value' => 12, 'name' => 'December'],
        ];

        $isDemo = isDemo();

        if ($isDemo) {
            $analytics = $this->getDemoAnalytics($revenueDays, $orderDays, $period, $startDate, $endDate, $storeId);
        } elseif (!$storeId) {
            return Inertia::render('analytics/index', [
                'analytics' => $this->getEmptyAnalytics($period),
                'revenueChart' => [],
                'salesChart' => [],
                'chartDays' => $revenueDays,
                'revenueDays' => $revenueDays,
                'orderDays' => $orderDays,
                'selectedPeriod' => $period,
                'selectedMonth' => $selectedMonth,
                'selectedYear' => $selectedYear,
                'availableYears' => $availableYears,
                'availableMonths' => $availableMonths,
                'startDate' => $startDate,
                'endDate' => $endDate,
            ]);
        } else {
            $analytics = [
                'metrics' => $this->getKeyMetrics($storeId),
                'topProducts' => $this->getTopProducts($storeId),
                'topCustomers' => $this->getTopCustomers($storeId),
                'recentActivity' => $this->getRecentActivity($storeId),
                'revenueChart' => $this->getRevenueChartData($storeId, $revenueDays),
                'salesChart' => $this->getSalesChartData($storeId, $orderDays),
                'inventoryHealth' => $this->getInventoryHealth($storeId),
                'comparative' => $this->getComparativeAnalytics($storeId, $period, $startDate, $endDate),
            ];
        }

        $revenueChartData = $analytics['revenueChart'] ?? [];
        $salesChartData = $analytics['salesChart'] ?? [];

        return Inertia::render('analytics/index', [
            'analytics' => $analytics,
            'revenueChart' => $revenueChartData,
            'salesChart' => $salesChartData,
            'chartDays' => $revenueDays,
            'revenueDays' => $revenueDays,
            'orderDays' => $orderDays,
            'selectedPeriod' => $period,
            'selectedMonth' => $selectedMonth,
            'selectedYear' => $selectedYear,
            'availableYears' => $availableYears,
            'availableMonths' => $availableMonths,
            'startDate' => $startDate,
            'endDate' => $endDate,
        ]);
    }

    private function getKeyMetrics($storeId)
    {
        $now = Carbon::now();
        $currentMonth = $now->copy()->startOfMonth();
        $lastMonth = $now->copy()->subMonth()->startOfMonth();

        $totalRevenue = (float) Order::where('store_id', $storeId)
            ->where('payment_status', 'paid')
            ->sum('total_amount');

        $currentMonthRevenue = (float) Order::where('store_id', $storeId)
            ->where('payment_status', 'paid')
            ->where('created_at', '>=', $currentMonth)
            ->sum('total_amount');

        $lastMonthRevenue = (float) Order::where('store_id', $storeId)
            ->where('payment_status', 'paid')
            ->whereBetween('created_at', [$lastMonth, $currentMonth])
            ->sum('total_amount');

        $totalOrders = Order::where('store_id', $storeId)->count();

        $currentOrders = Order::where('store_id', $storeId)
            ->where('created_at', '>=', $currentMonth)
            ->count();

        $lastMonthOrders = Order::where('store_id', $storeId)
            ->whereBetween('created_at', [$lastMonth, $currentMonth])
            ->count();

        $totalCustomers = Customer::where('store_id', $storeId)->count();
        $newCustomers = Customer::where('store_id', $storeId)
            ->where('created_at', '>=', $currentMonth)
            ->count();

        $revenueGrowth = 0.0;
        if ($lastMonthRevenue > 0) {
            $revenueGrowth = (($currentMonthRevenue - $lastMonthRevenue) / $lastMonthRevenue) * 100;
        } elseif ($currentMonthRevenue > 0) {
            $revenueGrowth = 100.0;
        }

        $currentAov = $totalOrders > 0 ? round($totalRevenue / $totalOrders, 2) : 0.0;

        $customersWithOrders = (int) Order::where('store_id', $storeId)
            ->whereNotNull('customer_id')
            ->distinct('customer_id')
            ->count('customer_id');

        $conversionRate = $totalCustomers > 0
            ? round(($customersWithOrders / $totalCustomers) * 100, 1)
            : 0.0;

        return [
            'revenue' => [
                'current' => $totalRevenue,
                'change' => round($revenueGrowth, 1),
                'current_month' => $currentMonthRevenue,
            ],
            'orders' => [
                'current' => $currentOrders,
                'total' => $totalOrders,
                'change' => $currentOrders - $lastMonthOrders,
            ],
            'customers' => [
                'total' => $totalCustomers,
                'new' => $newCustomers,
            ],
            'aov' => [
                'current' => $currentAov,
                'change' => 0.0,
            ],
            'conversion' => [
                'rate' => $conversionRate,
                'change' => 0.0,
            ]
        ];
    }

    private function getTopProducts($storeId)
    {
        $user = Auth::user();
        return OrderItem::select('order_items.product_name', 'order_items.product_id')
            ->selectRaw('SUM(order_items.quantity) as total_sold')
            ->selectRaw('SUM(order_items.total_price) as total_revenue')
            ->selectRaw('MAX(products.cover_image) as cover_image')
            ->leftJoin('products', 'order_items.product_id', '=', 'products.id')
            ->whereHas('order', function ($query) use ($storeId) {
                $query->where('store_id', $storeId);
            })
            ->groupBy('order_items.product_id', 'order_items.product_name')
            ->orderBy('total_revenue', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($item) use ($storeId, $user) {
                return [
                    'product_id' => $item->product_id,
                    'name' => $item->product_name ?: 'Unnamed Product',
                    'sales' => (int) $item->total_sold,
                    'revenue' => formatStoreCurrency($item->total_revenue, $user ? $user->creatorId() : null, $storeId),
                    'revenue_raw' => (float) $item->total_revenue,
                    'cover_image' => $item->cover_image,
                ];
            });
    }

    private function getTopCustomers($storeId)
    {
        $user = Auth::user();
        return Customer::select('customers.*')
            ->selectRaw('COUNT(orders.id) as order_count')
            ->selectRaw('SUM(orders.total_amount) as total_spent')
            ->leftJoin('orders', 'customers.id', '=', 'orders.customer_id')
            ->where('customers.store_id', $storeId)
            ->groupBy('customers.id')
            ->orderBy('total_spent', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($customer) use ($storeId, $user) {
                $fullName = trim(($customer->first_name ?? '') . ' ' . ($customer->last_name ?? ''));
                $spent = (float) ($customer->total_spent ?: 0);
                $orders = (int) ($customer->order_count ?: 0);
                $aov = $orders > 0 ? $spent / $orders : 0;

                return [
                    'id' => $customer->id,
                    'name' => $fullName ?: ('Customer #' . $customer->id),
                    'email' => $customer->email,
                    'phone' => $customer->phone,
                    'customer_group' => $customer->customer_group ?: 'Regular',
                    'is_active' => (bool) $customer->is_active,
                    'avatar' => $customer->avatar ? (str_starts_with($customer->avatar, 'http') || str_starts_with($customer->avatar, '/') ? $customer->avatar : '/storage/' . ltrim($customer->avatar, '/')) : null,
                    'orders' => $orders,
                    'spent' => formatStoreCurrency($spent, $user ? $user->creatorId() : null, $storeId),
                    'spent_raw' => $spent,
                    'avg_order_value' => formatStoreCurrency($aov, $user ? $user->creatorId() : null, $storeId),
                    'joined' => $customer->created_at ? (formatDateTime($customer->created_at, false) ?: $customer->created_at->format('Y-m-d')) : null,
                    'created_at' => $customer->created_at ? $customer->created_at->format('Y-m-d H:i:s') : null,
                ];
            });
    }

    private function getRecentActivity($storeId)
    {
        $user = Auth::user();
        return Order::where('store_id', $storeId)
            ->with('customer')
            ->orderBy('created_at', 'desc')
            ->limit(6)
            ->get()
            ->map(function ($order) use ($storeId, $user) {
                $custName = trim(($order->customer_first_name ?? '') . ' ' . ($order->customer_last_name ?? ''));
                if (!$custName && $order->customer) {
                    $custName = trim(($order->customer->first_name ?? '') . ' ' . ($order->customer->last_name ?? ''));
                }
                $custName = $custName ?: 'Customer';

                return [
                    'type' => 'Order',
                    'order_number' => $order->order_number,
                    'customer_name' => $custName,
                    'customer_email' => $order->customer_email ?: ($order->customer ? $order->customer->email : null),
                    'avatar' => ($order->customer && $order->customer->avatar) ? (str_starts_with($order->customer->avatar, 'http') || str_starts_with($order->customer->avatar, '/') ? $order->customer->avatar : '/storage/' . ltrim($order->customer->avatar, '/')) : null,
                    'payment_status' => $order->payment_status ?: 'paid',
                    'description' => "New order {$order->order_number} from {$custName}",
                    'amount' => formatStoreCurrency($order->total_amount, $user ? $user->creatorId() : null, $storeId),
                    'amount_raw' => (float) $order->total_amount,
                    'date' => $order->created_at ? (formatDateTime($order->created_at, false) ?: $order->created_at->format('Y-m-d')) : null,
                    'time' => $order->created_at ? $order->created_at->diffForHumans() : '',
                    'created_at' => $order->created_at ? $order->created_at->format('Y-m-d H:i:s') : null,
                ];
            });
    }

    private function getRevenueChartData($storeId, int $days = 15)
    {
        try {
            $start = Carbon::now()->subDays($days - 1)->startOfDay();
            $end = Carbon::now()->endOfDay();
            $ordersByDate = Order::where('store_id', $storeId)
                ->where('payment_status', 'paid')
                ->whereBetween('created_at', [$start, $end])
                ->selectRaw('DATE(created_at) as date, SUM(total_amount) as revenue')
                ->groupBy('date')
                ->pluck('revenue', 'date')
                ->toArray();

            $data = [];
            for ($i = $days - 1; $i >= 0; $i--) {
                $d = Carbon::now()->subDays($i);
                $key = $d->format('Y-m-d');
                $data[] = [
                    'date' => $d->format('M d'),
                    'revenue' => (float) round($ordersByDate[$key] ?? 0.0, 2),
                ];
            }
            return $data;
        } catch (\Throwable $e) {
            return [];
        }
    }

    private function getSalesChartData($storeId, int $days = 15)
    {
        try {
            $start = Carbon::now()->subDays($days - 1)->startOfDay();
            $end = Carbon::now()->endOfDay();
            $ordersByDate = Order::where('store_id', $storeId)
                ->whereBetween('created_at', [$start, $end])
                ->selectRaw('DATE(created_at) as date, COUNT(*) as orders')
                ->groupBy('date')
                ->pluck('orders', 'date')
                ->toArray();

            $data = [];
            for ($i = $days - 1; $i >= 0; $i--) {
                $d = Carbon::now()->subDays($i);
                $key = $d->format('Y-m-d');
                $data[] = [
                    'date' => $d->format('M d'),
                    'orders' => (int) ($ordersByDate[$key] ?? 0),
                ];
            }
            return $data;
        } catch (\Throwable $e) {
            return [];
        }
    }

    private function getInventoryHealth($storeId)
    {
        $products = Product::where('store_id', $storeId)->get();

        $inStock = 0;
        $lowStock = 0;
        $outOfStock = 0;
        $digital = 0;
        $totalStockUnits = 0;
        $totalStockValue = 0.0;

        foreach ($products as $product) {
            if ($product->is_downloadable) {
                $digital++;
            } else {
                $stock = (int) $product->stock;
                $totalStockUnits += max(0, $stock);
                $price = (float) ($product->sale_price ?: $product->price ?: 0);
                $totalStockValue += (max(0, $stock) * $price);

                if ($stock <= 0) {
                    $outOfStock++;
                } elseif ($stock <= 5) {
                    $lowStock++;
                } else {
                    $inStock++;
                }
            }
        }

        $totalProducts = $products->count();

        $lowStockItems = Product::where('store_id', $storeId)
            ->where('is_downloadable', false)
            ->where('stock', '<=', 5)
            ->orderBy('stock', 'asc')
            ->limit(4)
            ->get(['id', 'name', 'stock', 'price', 'sale_price', 'cover_image'])
            ->map(function ($p) {
                return [
                    'id' => $p->id,
                    'name' => $p->name,
                    'stock' => (int) $p->stock,
                    'price' => (float) ($p->sale_price ?: $p->price ?: 0),
                    'cover_image' => $p->cover_image,
                ];
            });

        return [
            'totalProducts' => $totalProducts,
            'inStock' => $inStock,
            'lowStock' => $lowStock,
            'outOfStock' => $outOfStock,
            'digital' => $digital,
            'totalStockUnits' => $totalStockUnits,
            'totalStockValue' => round($totalStockValue, 2),
            'lowStockItems' => $lowStockItems,
        ];
    }

    private function getComparativeAnalytics($storeId, $period = 'this_month', $startDate = null, $endDate = null)
    {
        try {
            $now = Carbon::now();
            $presetLabel = 'This Month vs Last Month';
            $currentMonthName = $now->format('F Y');
            $previousMonthName = $now->copy()->subMonth()->format('F Y');

            if ($period === 'this_month') {
                $currentStart = $now->copy()->startOfMonth();
                $currentEnd = $now->copy()->endOfDay();
                $previousStart = $now->copy()->subMonth()->startOfMonth();
                $previousEnd = $now->copy()->subMonth()->endOfMonth();
                $daysCount = (int) $currentStart->diffInDays($currentEnd) + 1;
                $currentMonthName = $now->format('F Y');
                $previousMonthName = $now->copy()->subMonth()->format('F Y');
                $presetLabel = $currentMonthName . ' vs ' . $previousMonthName;
                $currentRangeText = $currentStart->format('M d, Y') . ' – ' . $currentEnd->format('M d, Y');
                $previousRangeText = $previousStart->format('M d, Y') . ' – ' . $previousEnd->format('M d, Y');
            } elseif ($period === 'last_month') {
                $currentStart = $now->copy()->subMonth()->startOfMonth();
                $currentEnd = $now->copy()->subMonth()->endOfMonth();
                $previousStart = $now->copy()->subMonths(2)->startOfMonth();
                $previousEnd = $now->copy()->subMonths(2)->endOfMonth();
                $daysCount = (int) $currentStart->diffInDays($currentEnd) + 1;
                $currentMonthName = $now->copy()->subMonth()->format('F Y');
                $previousMonthName = $now->copy()->subMonths(2)->format('F Y');
                $presetLabel = $currentMonthName . ' vs ' . $previousMonthName;
                $currentRangeText = $currentStart->format('M d, Y') . ' – ' . $currentEnd->format('M d, Y');
                $previousRangeText = $previousStart->format('M d, Y') . ' – ' . $previousEnd->format('M d, Y');
            } elseif (is_string($period) && preg_match('/^\d{4}-\d{2}$/', $period)) {
                try {
                    $target = Carbon::createFromFormat('Y-m', $period);
                    if (!$target || $target->year < 2000 || $target->year > ($now->year + 5)) {
                        $target = $now->copy();
                    }
                } catch (\Throwable $e) {
                    $target = $now->copy();
                }
                $currentStart = $target->copy()->startOfMonth();
                $currentEnd = $target->copy()->endOfMonth();
                $previousStart = $target->copy()->subMonth()->startOfMonth();
                $previousEnd = $target->copy()->subMonth()->endOfMonth();
                $daysCount = (int) $target->daysInMonth;
                $currentMonthName = $target->format('F Y');
                $previousMonthName = $target->copy()->subMonth()->format('F Y');
                $presetLabel = $currentMonthName . ' vs ' . $previousMonthName;
                $currentRangeText = $currentStart->format('M d, Y') . ' – ' . $currentEnd->format('M d, Y');
                $previousRangeText = $previousStart->format('M d, Y') . ' – ' . $previousEnd->format('M d, Y');
            } elseif ($period === 'today') {
                $currentStart = $now->copy()->startOfDay();
                $currentEnd = $now->copy()->endOfDay();
                $previousStart = $now->copy()->subDay()->startOfDay();
                $previousEnd = $now->copy()->subDay()->endOfDay();
                $daysCount = 1;
                $currentMonthName = 'Today';
                $previousMonthName = 'Yesterday';
                $presetLabel = 'Today vs Yesterday';
                $currentRangeText = $currentStart->format('M d, Y');
                $previousRangeText = $previousStart->format('M d, Y');
            } elseif ($period === 'last_7_days') {
                $currentStart = $now->copy()->subDays(6)->startOfDay();
                $currentEnd = $now->copy()->endOfDay();
                $previousStart = $currentStart->copy()->subDays(7)->startOfDay();
                $previousEnd = $currentStart->copy()->subSecond();
                $daysCount = 7;
                $currentMonthName = 'Current 7 Days';
                $previousMonthName = 'Previous 7 Days';
                $presetLabel = 'Last 7 Days Comparison';
                $currentRangeText = $currentStart->format('M d') . ' – ' . $currentEnd->format('M d, Y');
                $previousRangeText = $previousStart->format('M d') . ' – ' . $previousEnd->format('M d, Y');
            } elseif ($period === 'last_90_days') {
                $currentStart = $now->copy()->subDays(89)->startOfDay();
                $currentEnd = $now->copy()->endOfDay();
                $previousStart = $currentStart->copy()->subDays(90)->startOfDay();
                $previousEnd = $currentStart->copy()->subSecond();
                $daysCount = 90;
                $currentMonthName = 'Current Quarter (90d)';
                $previousMonthName = 'Previous Quarter (90d)';
                $presetLabel = 'Last 90 Days Comparison';
                $currentRangeText = $currentStart->format('M d') . ' – ' . $currentEnd->format('M d, Y');
                $previousRangeText = $previousStart->format('M d') . ' – ' . $previousEnd->format('M d, Y');
            } elseif ($period === 'last_6_months') {
                $currentStart = $now->copy()->subMonths(6)->startOfDay();
                $currentEnd = $now->copy()->endOfDay();
                $daysCount = (int) $currentStart->diffInDays($currentEnd) + 1;
                $previousStart = $currentStart->copy()->subDays($daysCount)->startOfDay();
                $previousEnd = $currentStart->copy()->subSecond();
                $currentMonthName = 'Current 6 Months';
                $previousMonthName = 'Previous 6 Months';
                $presetLabel = 'Last 6 Months Comparison';
                $currentRangeText = $currentStart->format('M d, Y') . ' – ' . $currentEnd->format('M d, Y');
                $previousRangeText = $previousStart->format('M d, Y') . ' – ' . $previousEnd->format('M d, Y');
            } elseif ($period === 'this_year') {
                $currentStart = $now->copy()->startOfYear();
                $currentEnd = $now->copy()->endOfDay();
                $daysCount = (int) $currentStart->diffInDays($currentEnd) + 1;
                $previousStart = $currentStart->copy()->subYear();
                $previousEnd = $currentEnd->copy()->subYear();
                $currentMonthName = 'Year ' . $now->format('Y');
                $previousMonthName = 'Year ' . $now->copy()->subYear()->format('Y');
                $presetLabel = 'This Year vs Last Year';
                $currentRangeText = $currentStart->format('M d, Y') . ' – ' . $currentEnd->format('M d, Y');
                $previousRangeText = $previousStart->format('M d, Y') . ' – ' . $previousEnd->format('M d, Y');
            } elseif ($period === 'custom') {
                if ($startDate && $endDate) {
                    try {
                        $currentStart = Carbon::parse($startDate)->startOfDay();
                        $currentEnd = Carbon::parse($endDate)->endOfDay();
                        if ($currentStart > $currentEnd) {
                            $temp = $currentStart;
                            $currentStart = $currentEnd->copy()->startOfDay();
                            $currentEnd = $temp->endOfDay();
                        }
                    } catch (\Throwable $e) {
                        $currentStart = $now->copy()->subDays(29)->startOfDay();
                        $currentEnd = $now->copy()->endOfDay();
                    }
                } else {
                    $currentStart = $now->copy()->subDays(29)->startOfDay();
                    $currentEnd = $now->copy()->endOfDay();
                }
                $daysCount = min(365, max(1, (int) $currentStart->diffInDays($currentEnd) + 1));
                $previousStart = $currentStart->copy()->subDays($daysCount)->startOfDay();
                $previousEnd = $currentStart->copy()->subSecond();
                $currentMonthName = 'Custom Period';
                $previousMonthName = 'Prior Period';
                $presetLabel = 'Custom Range Comparison';
                $currentRangeText = $currentStart->format('M d, Y') . ' – ' . $currentEnd->format('M d, Y');
                $previousRangeText = $previousStart->format('M d, Y') . ' – ' . $previousEnd->format('M d, Y');
            } else {
                // Default last_30_days
                $currentStart = $now->copy()->subDays(29)->startOfDay();
                $currentEnd = $now->copy()->endOfDay();
                $previousStart = $currentStart->copy()->subDays(30)->startOfDay();
                $previousEnd = $currentStart->copy()->subSecond();
                $daysCount = 30;
                $currentMonthName = 'Current 30 Days';
                $previousMonthName = 'Prior 30 Days';
                $presetLabel = 'Last 30 Days Comparison';
                $currentRangeText = $currentStart->format('M d') . ' – ' . $currentEnd->format('M d, Y');
                $previousRangeText = $previousStart->format('M d') . ' – ' . $previousEnd->format('M d, Y');
            }


            $currentTotalOrders = (int) Order::where('store_id', $storeId)
                ->whereBetween('created_at', [$currentStart, $currentEnd])
                ->count();

            $currentRevenue = (float) Order::where('store_id', $storeId)
                ->where('payment_status', 'paid')
                ->whereBetween('created_at', [$currentStart, $currentEnd])
                ->sum('total_amount');

            $previousTotalOrders = (int) Order::where('store_id', $storeId)
                ->whereBetween('created_at', [$previousStart, $previousEnd])
                ->count();

            $previousRevenue = (float) Order::where('store_id', $storeId)
                ->where('payment_status', 'paid')
                ->whereBetween('created_at', [$previousStart, $previousEnd])
                ->sum('total_amount');

            // Revenue Growth
            $revenueDiff = round($currentRevenue - $previousRevenue, 2);
            if ($previousRevenue > 0) {
                $revenueGrowth = round((($currentRevenue - $previousRevenue) / $previousRevenue) * 100, 1);
            } else {
                $revenueGrowth = $currentRevenue > 0 ? 100.0 : 0.0;
            }

            // Orders Growth
            $ordersDiff = $currentTotalOrders - $previousTotalOrders;
            if ($previousTotalOrders > 0) {
                $ordersGrowth = round((($currentTotalOrders - $previousTotalOrders) / $previousTotalOrders) * 100, 1);
            } else {
                $ordersGrowth = $currentTotalOrders > 0 ? 100.0 : 0.0;
            }

            // AOV Growth
            $currentAov = $currentTotalOrders > 0 ? round($currentRevenue / $currentTotalOrders, 2) : 0.0;
            $previousAov = $previousTotalOrders > 0 ? round($previousRevenue / $previousTotalOrders, 2) : 0.0;
            $aovDiff = round($currentAov - $previousAov, 2);
            if ($previousAov > 0) {
                $aovGrowth = round((($currentAov - $previousAov) / $previousAov) * 100, 1);
            } else {
                $aovGrowth = $currentAov > 0 ? 100.0 : 0.0;
            }

            // Category Breakdown
            $categories = Category::where('store_id', $storeId)->get();
            $categoryList = [];

            foreach ($categories as $cat) {
                $curSales = (float) OrderItem::whereHas('order', function ($q) use ($storeId, $currentStart, $currentEnd) {
                    $q->where('store_id', $storeId)
                        ->where('payment_status', 'paid')
                        ->whereBetween('created_at', [$currentStart, $currentEnd]);
                })->whereHas('product', function ($q) use ($cat) {
                    $q->where('category_id', $cat->id);
                })->sum('total_price');

                $curOrders = (int) OrderItem::whereHas('order', function ($q) use ($storeId, $currentStart, $currentEnd) {
                    $q->where('store_id', $storeId)
                        ->whereBetween('created_at', [$currentStart, $currentEnd]);
                })->whereHas('product', function ($q) use ($cat) {
                    $q->where('category_id', $cat->id);
                })->distinct('order_id')->count('order_id');

                $prevSales = (float) OrderItem::whereHas('order', function ($q) use ($storeId, $previousStart, $previousEnd) {
                    $q->where('store_id', $storeId)
                        ->where('payment_status', 'paid')
                        ->whereBetween('created_at', [$previousStart, $previousEnd]);
                })->whereHas('product', function ($q) use ($cat) {
                    $q->where('category_id', $cat->id);
                })->sum('total_price');

                $prevOrders = (int) OrderItem::whereHas('order', function ($q) use ($storeId, $previousStart, $previousEnd) {
                    $q->where('store_id', $storeId)
                        ->whereBetween('created_at', [$previousStart, $previousEnd]);
                })->whereHas('product', function ($q) use ($cat) {
                    $q->where('category_id', $cat->id);
                })->distinct('order_id')->count('order_id');

                $salesGrowth = $prevSales > 0 ? round((($curSales - $prevSales) / $prevSales) * 100, 1) : ($curSales > 0 ? 100.0 : 0.0);
                $ordersGrowth = $prevOrders > 0 ? round((($curOrders - $prevOrders) / $prevOrders) * 100, 1) : ($curOrders > 0 ? 100.0 : 0.0);

                $categoryList[] = [
                    'category' => $cat->name,
                    'current_sales' => round($curSales, 2),
                    'previous_sales' => round($prevSales, 2),
                    'sales_growth' => $salesGrowth,
                    'current_orders' => $curOrders,
                    'previous_orders' => $prevOrders,
                    'orders_growth' => $ordersGrowth,
                ];
            }

            if (empty($categoryList)) {
                $categoryList = $this->getFallbackCategoryComparison();
            }

            $timelineData = $this->buildTimelinePoints($storeId, $daysCount, $currentStart, $currentEnd, $previousStart, $previousEnd);

            $currentTimeline = $timelineData['current'];
            $previousTimeline = $timelineData['previous'];
            $timeline = $timelineData['timeline'];

            return [
                'period' => $period,
                'preset_label' => $presetLabel,
                'current_month_name' => $currentMonthName,
                'previous_month_name' => $previousMonthName,
                'days_count' => $daysCount,
                'current_range_text' => $currentRangeText,
                'previous_range_text' => $previousRangeText,
                'metrics' => [
                    'revenue' => [
                        'current' => round($currentRevenue, 2),
                        'previous' => round($previousRevenue, 2),
                        'difference' => $revenueDiff,
                        'growth' => $revenueGrowth,
                    ],
                    'orders' => [
                        'current' => $currentTotalOrders,
                        'previous' => $previousTotalOrders,
                        'difference' => $ordersDiff,
                        'growth' => $ordersGrowth,
                    ],
                    'aov' => [
                        'current' => $currentAov,
                        'previous' => $previousAov,
                        'difference' => $aovDiff,
                        'growth' => $aovGrowth,
                    ],
                ],
                'categories' => $categoryList,
                'timeline' => $timeline,
                'current_timeline' => $currentTimeline,
                'previous_timeline' => $previousTimeline,
            ];
        } catch (\Throwable $e) {
            \Log::warning('Analytics comparative error: ' . $e->getMessage());
            return $this->getEmptyAnalytics($period)['comparative'];
        }
    }

    private function buildTimelinePoints($storeId, $daysCount, $curStart, $curEnd, $prevStart, $prevEnd)
    {
        $curDays = max(1, (int) $curStart->diffInDays($curEnd) + 1);
        $prevDays = max(1, (int) $prevStart->diffInDays($prevEnd) + 1);

        if ($daysCount <= 35) {
            $curSalesByDate = Order::where('store_id', $storeId)
                ->where('payment_status', 'paid')
                ->whereBetween('created_at', [$curStart, $curEnd])
                ->selectRaw('DATE(created_at) as date, SUM(total_amount) as sales')
                ->groupBy('date')
                ->pluck('sales', 'date')
                ->toArray();

            $curOrdersByDate = Order::where('store_id', $storeId)
                ->whereBetween('created_at', [$curStart, $curEnd])
                ->selectRaw('DATE(created_at) as date, COUNT(*) as orders')
                ->groupBy('date')
                ->pluck('orders', 'date')
                ->toArray();

            $prevSalesByDate = Order::where('store_id', $storeId)
                ->where('payment_status', 'paid')
                ->whereBetween('created_at', [$prevStart, $prevEnd])
                ->selectRaw('DATE(created_at) as date, SUM(total_amount) as sales')
                ->groupBy('date')
                ->pluck('sales', 'date')
                ->toArray();

            $prevOrdersByDate = Order::where('store_id', $storeId)
                ->whereBetween('created_at', [$prevStart, $prevEnd])
                ->selectRaw('DATE(created_at) as date, COUNT(*) as orders')
                ->groupBy('date')
                ->pluck('orders', 'date')
                ->toArray();

            $currentTimeline = [];
            for ($i = 0; $i < $curDays; $i++) {
                $d = $curStart->copy()->addDays($i);
                $key = $d->format('Y-m-d');
                $currentTimeline[] = [
                    'day' => (int) $d->format('j'),
                    'label' => (string) $d->format('j'),
                    'date' => $d->format('M d, Y'),
                    'sales' => (float) ($curSalesByDate[$key] ?? 0),
                    'orders' => (int) ($curOrdersByDate[$key] ?? 0),
                ];
            }

            $previousTimeline = [];
            for ($i = 0; $i < $prevDays; $i++) {
                $d = $prevStart->copy()->addDays($i);
                $key = $d->format('Y-m-d');
                $previousTimeline[] = [
                    'day' => (int) $d->format('j'),
                    'label' => (string) $d->format('j'),
                    'date' => $d->format('M d, Y'),
                    'sales' => (float) ($prevSalesByDate[$key] ?? 0),
                    'orders' => (int) ($prevOrdersByDate[$key] ?? 0),
                ];
            }

            return [
                'current' => $currentTimeline,
                'previous' => $previousTimeline,
                'timeline' => $currentTimeline,
            ];
        }

        $numPoints = 12;
        $curStep = ($curEnd->timestamp - $curStart->timestamp) / max(1, $numPoints - 1);
        $prevStep = ($prevEnd->timestamp - $prevStart->timestamp) / max(1, $numPoints - 1);

        $currentTimeline = [];
        $previousTimeline = [];

        for ($i = 0; $i < $numPoints; $i++) {
            $sliceCurStart = Carbon::createFromTimestamp((int) ($curStart->timestamp + ($i * $curStep)))->startOfDay();
            $sliceCurEnd = Carbon::createFromTimestamp((int) ($curStart->timestamp + (($i + 1) * $curStep)))->endOfDay();

            $slicePrevStart = Carbon::createFromTimestamp((int) ($prevStart->timestamp + ($i * $prevStep)))->startOfDay();
            $slicePrevEnd = Carbon::createFromTimestamp((int) ($prevStart->timestamp + (($i + 1) * $prevStep)))->endOfDay();

            $curSales = (float) Order::where('store_id', $storeId)
                ->where('payment_status', 'paid')
                ->whereBetween('created_at', [$sliceCurStart, $sliceCurEnd])
                ->sum('total_amount');

            $prevSales = (float) Order::where('store_id', $storeId)
                ->where('payment_status', 'paid')
                ->whereBetween('created_at', [$slicePrevStart, $slicePrevEnd])
                ->sum('total_amount');

            $curOrders = (int) Order::where('store_id', $storeId)
                ->whereBetween('created_at', [$sliceCurStart, $sliceCurEnd])
                ->count();

            $prevOrders = (int) Order::where('store_id', $storeId)
                ->whereBetween('created_at', [$slicePrevStart, $slicePrevEnd])
                ->count();

            $isYear = $daysCount > 120;
            $currentTimeline[] = [
                'label' => $isYear ? $sliceCurStart->format('M Y') : $sliceCurStart->format('M d'),
                'date' => $isYear ? $sliceCurStart->format('F Y') : $sliceCurStart->format('M d, Y'),
                'sales' => round($curSales, 2),
                'orders' => $curOrders,
            ];

            $previousTimeline[] = [
                'label' => $isYear ? $slicePrevStart->format('M Y') : $slicePrevStart->format('M d'),
                'date' => $isYear ? $slicePrevStart->format('F Y') : $slicePrevStart->format('M d, Y'),
                'sales' => round($prevSales, 2),
                'orders' => $prevOrders,
            ];
        }

        return [
            'current' => $currentTimeline,
            'previous' => $previousTimeline,
            'timeline' => $currentTimeline,
        ];
    }

    private function getOrderStatusDistribution($storeId)
    {
        try {
            $statusData = Order::where('store_id', $storeId)
                ->selectRaw('status, COUNT(*) as count, (COUNT(*) * 100.0 / (SELECT COUNT(*) FROM orders WHERE store_id = ?)) as percentage', [$storeId])
                ->groupBy('status')
                ->orderBy('count', 'desc')
                ->get()
                ->map(function ($item) {
                    $statusName = ucfirst(str_replace(['_', '-'], ' ', $item->status));
                    $colors = [
                        'shipped' => '#84cc16',
                        'cancelled' => '#ef4444',
                        'pending' => '#f59e0b',
                        'confirmed' => '#3b82f6',
                        'processing' => '#8b5cf6',
                        'delivered' => '#10b77f'
                    ];

                    return [
                        'status' => $statusName,
                        'count' => (int) $item->count,
                        'percentage' => round($item->percentage, 1),
                        'color' => $colors[strtolower($item->status)] ?? '#6b7280'
                    ];
                });

            return $statusData;
        } catch (\Exception $e) {
            return collect([]);
        }
    }

    private function getPaymentMethodsChart($storeId)
    {
        try {
            $user = Auth::user();
            $paymentData = Order::where('store_id', $storeId)
                ->whereNotNull('payment_method')
                ->selectRaw('payment_method, COUNT(*) as count, SUM(total_amount) as revenue')
                ->groupBy('payment_method')
                ->orderBy('revenue', 'desc')
                ->limit(5)
                ->get()
                ->map(function ($item) use ($storeId, $user) {
                    $methodName = ucfirst(str_replace(['_', '-'], ' ', $item->payment_method));
                    if (strtolower($methodName) === 'cod') {
                        $methodName = 'Cash on Delivery';
                    }

                    return [
                        'method' => $methodName,
                        'count' => (int) $item->count,
                        'revenue' => (float) $item->revenue,
                        'formatted_revenue' => formatStoreCurrency($item->revenue, $user ? $user->creatorId() : null, $storeId)
                    ];
                });

            return $paymentData;
        } catch (\Exception $e) {
            return collect([]);
        }
    }

    private function getFallbackCategoryComparison()
    {
        return [];
    }

    private function getEmptyAnalytics($period = 'this_month')
    {
        $now = Carbon::now();
        $curMonthName = $now->format('F Y');
        $prevMonthName = $now->copy()->subMonth()->format('F Y');
        $days = (int) $now->daysInMonth;
        $curRange = $now->copy()->startOfMonth()->format('M d, Y') . ' – ' . $now->format('M d, Y');
        $prevRange = $now->copy()->subMonth()->startOfMonth()->format('M d, Y') . ' – ' . $now->copy()->subMonth()->endOfMonth()->format('M d, Y');

        if (is_string($period) && preg_match('/^\d{4}-\d{2}$/', $period)) {
            try {
                $target = Carbon::createFromFormat('Y-m', $period);
                if ($target && $target->year >= 2000 && $target->year <= ($now->year + 5)) {
                    $curMonthName = $target->format('F Y');
                    $prevMonthName = $target->copy()->subMonth()->format('F Y');
                    $days = (int) $target->daysInMonth;
                    $curRange = $target->copy()->startOfMonth()->format('M d, Y') . ' – ' . $target->copy()->endOfMonth()->format('M d, Y');
                    $prevRange = $target->copy()->subMonth()->startOfMonth()->format('M d, Y') . ' – ' . $target->copy()->subMonth()->endOfMonth()->format('M d, Y');
                }
            } catch (\Throwable $e) {
                // Keep default
            }
        }

        return [
            'metrics' => [
                'revenue' => ['current' => 0, 'change' => 0, 'current_month' => 0],
                'orders' => ['current' => 0, 'total' => 0, 'change' => 0],
                'customers' => ['total' => 0, 'new' => 0],
                'aov' => ['current' => 0, 'change' => 0],
                'conversion' => ['rate' => 0, 'change' => 0],
            ],
            'topProducts' => [],
            'topCustomers' => [],
            'recentActivity' => [],
            'revenueChart' => [],
            'salesChart' => [],
            'inventoryHealth' => [
                'totalProducts' => 0,
                'inStock' => 0,
                'lowStock' => 0,
                'outOfStock' => 0,
                'digital' => 0,
                'totalStockUnits' => 0,
                'totalStockValue' => 0,
                'lowStockItems' => [],
            ],
            'comparative' => [
                'period' => $period,
                'preset_label' => $curMonthName . ' vs ' . $prevMonthName,
                'current_month_name' => $curMonthName,
                'previous_month_name' => $prevMonthName,
                'days_count' => $days,
                'current_range_text' => $curRange,
                'previous_range_text' => $prevRange,
                'metrics' => [
                    'revenue' => ['current' => 0, 'previous' => 0, 'difference' => 0, 'growth' => 0],
                    'orders' => ['current' => 0, 'previous' => 0, 'difference' => 0, 'growth' => 0],
                    'aov' => ['current' => 0, 'previous' => 0, 'difference' => 0, 'growth' => 0],
                ],
                'categories' => $this->getFallbackCategoryComparison(),
                'timeline' => [],
                'current_timeline' => [],
                'previous_timeline' => [],
            ]
        ];
    }

    private function getDemoAnalytics($revenueDays, $orderDays, $period, $startDate, $endDate, $storeId = null)
    {
        $now = Carbon::now();

        // Inventory health must strictly be based on the store
        $inventoryHealth = null;
        if ($storeId) {
            $inventoryHealth = $this->getInventoryHealth($storeId);
        }
        if (!$inventoryHealth) {
            $inventoryHealth = [
                'totalProducts' => 28,
                'inStock' => 19,
                'lowStock' => 5,
                'outOfStock' => 2,
                'digital' => 2,
                'totalStockUnits' => 840,
                'totalStockValue' => 29450.00,
                'lowStockItems' => [
                    ['id' => 1, 'name' => 'Ceramic Minimalist Vase', 'stock' => 3, 'price' => 59.00, 'cover_image' => '/storage/media/70/bathroom-accessories1.png'],
                    ['id' => 2, 'name' => 'Nordic Dining Pendant Light', 'stock' => 2, 'price' => 85.00, 'cover_image' => '/storage/media/121/mirrors1.png'],
                    ['id' => 3, 'name' => 'Linen Textured Throw Cushion', 'stock' => 0, 'price' => 25.00, 'cover_image' => '/storage/media/60/table-runners1.png'],
                    ['id' => 4, 'name' => 'Brass Desk Reading Lamp', 'stock' => 1, 'price' => 65.00, 'cover_image' => '/storage/media/116/shop-dispenser1.png'],
                ],
            ];
        }

        // Top products based on store orders if present, or demo products with real images
        $topProducts = null;
        if ($storeId) {
            $storeTop = $this->getTopProducts($storeId);
            if ($storeTop && $storeTop->isNotEmpty()) {
                $topProducts = $storeTop;
            }
        }
        if (!$topProducts) {
            $topProducts = [
                ['product_id' => 1, 'name' => 'Ceramic Minimalist Vase', 'sales' => 48, 'revenue' => '$2,832.00', 'revenue_raw' => 2832.00, 'cover_image' => '/storage/media/70/bathroom-accessories1.png'],
                ['product_id' => 2, 'name' => 'Nordic Dining Pendant Light', 'sales' => 36, 'revenue' => '$2,520.00', 'revenue_raw' => 2520.00, 'cover_image' => '/storage/media/121/mirrors1.png'],
                ['product_id' => 3, 'name' => 'Solid Oak Accent Armchair', 'sales' => 18, 'revenue' => '$2,340.00', 'revenue_raw' => 2340.00, 'cover_image' => '/storage/media/95/chairs1.png'],
                ['product_id' => 4, 'name' => 'Linen Textured Throw Cushion', 'sales' => 64, 'revenue' => '$1,600.00', 'revenue_raw' => 1600.00, 'cover_image' => '/storage/media/60/table-runners1.png'],
                ['product_id' => 5, 'name' => 'Brass Desk Reading Lamp', 'sales' => 22, 'revenue' => '$1,430.00', 'revenue_raw' => 1430.00, 'cover_image' => '/storage/media/116/shop-dispenser1.png'],
            ];
        }

        return [
            'metrics' => [
                'revenue' => ['current' => 45250.75, 'change' => 12.5, 'current_month' => 18450.00],
                'orders' => ['current' => 156, 'total' => 482, 'change' => 23],
                'customers' => ['total' => 342, 'new' => 28],
                'aov' => ['current' => 93.88, 'change' => 4.2],
                'conversion' => ['rate' => 3.4, 'change' => 0.6],
            ],
            'topProducts' => $topProducts,
            'topCustomers' => [
                ['id' => 1, 'name' => 'David Wilson', 'email' => 'david.wilson@example.com', 'phone' => '+1 (555) 234-5670', 'customer_group' => 'VIP', 'is_active' => true, 'avatar' => '/storage/media/avatars/boys1.png', 'orders' => 5, 'spent' => '$360.07', 'spent_raw' => 360.07, 'avg_order_value' => '$72.01', 'joined' => formatDateTime('2025-01-15', false) ?: '2025-01-15', 'created_at' => '2025-01-15 10:20:00'],
                ['id' => 2, 'name' => 'Amanda Rodriguez', 'email' => 'amanda.r@example.com', 'phone' => '+1 (555) 876-5432', 'customer_group' => 'Wholesale', 'is_active' => true, 'avatar' => '/storage/media/avatars/girls1.png', 'orders' => 4, 'spent' => '$318.94', 'spent_raw' => 318.94, 'avg_order_value' => '$79.74', 'joined' => formatDateTime('2025-03-20', false) ?: '2025-03-20', 'created_at' => '2025-03-20 14:15:00'],
                ['id' => 3, 'name' => 'Lisa Anderson', 'email' => 'lisa.anderson@example.com', 'phone' => '+1 (555) 345-6789', 'customer_group' => 'Regular', 'is_active' => true, 'avatar' => '/storage/media/avatars/girls3.png', 'orders' => 3, 'spent' => '$190.91', 'spent_raw' => 190.91, 'avg_order_value' => '$63.64', 'joined' => formatDateTime('2025-06-12', false) ?: '2025-06-12', 'created_at' => '2025-06-12 09:30:00'],
                ['id' => 4, 'name' => 'Robert Garcia', 'email' => 'robert.garcia@example.com', 'phone' => '+1 (555) 456-7890', 'customer_group' => 'Regular', 'is_active' => false, 'avatar' => '/storage/media/avatars/boys4.png', 'orders' => 2, 'spent' => '$175.14', 'spent_raw' => 175.14, 'avg_order_value' => '$87.57', 'joined' => formatDateTime('2025-11-05', false) ?: '2025-11-05', 'created_at' => '2025-11-05 16:45:00'],
                ['id' => 5, 'name' => 'Sarah Jenkins', 'email' => 'sarah.j@example.com', 'phone' => '+1 (555) 567-8901', 'customer_group' => 'VIP', 'is_active' => true, 'avatar' => '/storage/media/avatars/girls5.png', 'orders' => 2, 'spent' => '$142.50', 'spent_raw' => 142.50, 'avg_order_value' => '$71.25', 'joined' => formatDateTime('2026-01-18', false) ?: '2026-01-18', 'created_at' => '2026-01-18 11:10:00'],
            ],
            'recentActivity' => [
                ['type' => 'Order', 'order_number' => 'ORD-5AC5E75793699', 'customer_name' => 'John Doe', 'customer_email' => 'john.doe@example.com', 'avatar' => '/storage/media/avatars/boys2.png', 'payment_status' => 'paid', 'description' => 'New order ORD-5AC5E75793699 from John Doe', 'amount' => '$22.99', 'amount_raw' => 22.99, 'date' => formatDateTime('2026-10-07', false) ?: '2026-10-07', 'time' => '15 minutes ago', 'created_at' => '2026-10-07 14:30:00'],
                ['type' => 'Order', 'order_number' => 'ORD-69585F25AF3A', 'customer_name' => 'David Wilson', 'customer_email' => 'david.wilson@example.com', 'avatar' => '/storage/media/avatars/boys1.png', 'payment_status' => 'paid', 'description' => 'New order ORD-69585F25AF3A from David Wilson', 'amount' => '$360.07', 'amount_raw' => 360.07, 'date' => formatDateTime('2026-07-15', false) ?: '2026-07-15', 'time' => '1 hour ago', 'created_at' => '2026-07-15 11:20:00'],
                ['type' => 'Order', 'order_number' => 'ORD-89585F25AFF4D', 'customer_name' => 'Lisa Anderson', 'customer_email' => 'lisa.anderson@example.com', 'avatar' => '/storage/media/avatars/girls3.png', 'payment_status' => 'paid', 'description' => 'New order ORD-89585F25AFF4D from Lisa Anderson', 'amount' => '$102.95', 'amount_raw' => 102.95, 'date' => formatDateTime('2026-06-12', false) ?: '2026-06-12', 'time' => '3 hours ago', 'created_at' => '2026-06-12 09:15:00'],
                ['type' => 'Order', 'order_number' => 'ORD-7BC4E9281C4F', 'customer_name' => 'Amanda Rodriguez', 'customer_email' => 'amanda.r@example.com', 'avatar' => '/storage/media/avatars/girls1.png', 'payment_status' => 'paid', 'description' => 'New order ORD-7BC4E9281C4F from Amanda Rodriguez', 'amount' => '$185.00', 'amount_raw' => 185.00, 'date' => formatDateTime('2026-05-20', false) ?: '2026-05-20', 'time' => '1 day ago', 'created_at' => '2026-05-20 16:40:00'],
                ['type' => 'Order', 'order_number' => 'ORD-4EA2F8175D3B', 'customer_name' => 'Robert Garcia', 'customer_email' => 'robert.garcia@example.com', 'avatar' => '/storage/media/avatars/boys4.png', 'payment_status' => 'paid', 'description' => 'New order ORD-4EA2F8175D3B from Robert Garcia', 'amount' => '$87.50', 'amount_raw' => 87.50, 'date' => formatDateTime('2026-04-11', false) ?: '2026-04-11', 'time' => '2 days ago', 'created_at' => '2026-04-11 13:10:00'],
                ['type' => 'Order', 'order_number' => 'ORD-3DF1A6249E8C', 'customer_name' => 'Sarah Jenkins', 'customer_email' => 'sarah.j@example.com', 'avatar' => '/storage/media/avatars/girls5.png', 'payment_status' => 'paid', 'description' => 'New order ORD-3DF1A6249E8C from Sarah Jenkins', 'amount' => '$142.50', 'amount_raw' => 142.50, 'date' => formatDateTime('2026-03-05', false) ?: '2026-03-05', 'time' => '3 days ago', 'created_at' => '2026-03-05 10:05:00'],
            ],
            'revenueChart' => $this->getStaticRevenueChart($revenueDays),
            'salesChart' => $this->getStaticSalesChart($orderDays),
            'inventoryHealth' => $inventoryHealth,
            'comparative' => $this->getDemoComparativeData($period, $revenueDays, $startDate, $endDate),
        ];
    }

    private function getDemoComparativeData($period, $daysCount, $startDate = null, $endDate = null)
    {
        try {
            $now = Carbon::now();
            $presetLabel = 'This Month vs Last Month';
            $currentMonthName = $now->format('F Y');
            $previousMonthName = $now->copy()->subMonth()->format('F Y');
            $days = 30;

            if ($period === 'this_month') {
                $days = (int) $now->daysInMonth;
                $currentMonthName = $now->format('F Y');
                $previousMonthName = $now->copy()->subMonth()->format('F Y');
                $presetLabel = $currentMonthName . ' vs ' . $previousMonthName;
                $curRange = $now->copy()->startOfMonth()->format('M d, Y') . ' – ' . $now->format('M d, Y');
                $prevRange = $now->copy()->subMonth()->startOfMonth()->format('M d, Y') . ' – ' . $now->copy()->subMonth()->endOfMonth()->format('M d, Y');
                $curStart = $now->copy()->startOfMonth();
                $curEnd = $now->copy()->endOfDay();
                $prevStart = $now->copy()->subMonth()->startOfMonth();
                $prevEnd = $now->copy()->subMonth()->endOfMonth();
            } elseif ($period === 'last_month') {
                $days = (int) $now->copy()->subMonth()->daysInMonth;
                $currentMonthName = $now->copy()->subMonth()->format('F Y');
                $previousMonthName = $now->copy()->subMonths(2)->format('F Y');
                $presetLabel = $currentMonthName . ' vs ' . $previousMonthName;
                $curRange = $now->copy()->subMonth()->startOfMonth()->format('M d, Y') . ' – ' . $now->copy()->subMonth()->endOfMonth()->format('M d, Y');
                $prevRange = $now->copy()->subMonths(2)->startOfMonth()->format('M d, Y') . ' – ' . $now->copy()->subMonths(2)->endOfMonth()->format('M d, Y');
                $curStart = $now->copy()->subMonth()->startOfMonth();
                $curEnd = $now->copy()->subMonth()->endOfMonth();
                $prevStart = $now->copy()->subMonths(2)->startOfMonth();
                $prevEnd = $now->copy()->subMonths(2)->endOfMonth();
            } elseif (is_string($period) && preg_match('/^\d{4}-\d{2}$/', $period)) {
                try {
                    $target = Carbon::createFromFormat('Y-m', $period);
                    if (!$target || $target->year < 2000 || $target->year > ($now->year + 5)) {
                        $target = $now->copy();
                    }
                } catch (\Throwable $e) {
                    $target = $now->copy();
                }
                $days = (int) $target->daysInMonth;
                $currentMonthName = $target->format('F Y');
                $previousMonthName = $target->copy()->subMonth()->format('F Y');
                $presetLabel = $currentMonthName . ' vs ' . $previousMonthName;
                $curRange = $target->copy()->startOfMonth()->format('M d, Y') . ' – ' . $target->copy()->endOfMonth()->format('M d, Y');
                $prevRange = $target->copy()->subMonth()->startOfMonth()->format('M d, Y') . ' – ' . $target->copy()->subMonth()->endOfMonth()->format('M d, Y');
                $curStart = $target->copy()->startOfMonth();
                $curEnd = $target->copy()->endOfMonth();
                $prevStart = $target->copy()->subMonth()->startOfMonth();
                $prevEnd = $target->copy()->subMonth()->endOfMonth();
            } elseif ($period === 'last_90_days') {
                $days = 90;
                $currentMonthName = 'Current Quarter (90d)';
                $previousMonthName = 'Previous Quarter (90d)';
                $presetLabel = 'Last 90 Days Comparison';
                $curRange = $now->copy()->subDays(89)->format('M d') . ' – ' . $now->format('M d, Y');
                $prevRange = $now->copy()->subDays(179)->format('M d') . ' – ' . $now->copy()->subDays(90)->format('M d, Y');
                $curStart = $now->copy()->subDays(89)->startOfDay();
                $curEnd = $now->copy()->endOfDay();
                $prevStart = $now->copy()->subDays(179)->startOfDay();
                $prevEnd = $now->copy()->subDays(90)->endOfDay();
            } elseif ($period === 'this_year') {
                $days = 365;
                $currentMonthName = 'Year ' . $now->format('Y');
                $previousMonthName = 'Year ' . $now->copy()->subYear()->format('Y');
                $presetLabel = 'This Year vs Last Year';
                $curRange = $now->copy()->startOfYear()->format('M d, Y') . ' – ' . $now->format('M d, Y');
                $prevRange = $now->copy()->subYear()->startOfYear()->format('M d, Y') . ' – ' . $now->copy()->subYear()->endOfYear()->format('M d, Y');
                $curStart = $now->copy()->startOfYear();
                $curEnd = $now->copy()->endOfDay();
                $prevStart = $now->copy()->subYear()->startOfYear();
                $prevEnd = $now->copy()->subYear()->endOfYear();
            } elseif ($period === 'custom' && $startDate && $endDate) {
                try {
                    $curStart = Carbon::parse($startDate)->startOfDay();
                    $curEnd = Carbon::parse($endDate)->endOfDay();
                    if ($curStart > $curEnd) {
                        $temp = $curStart;
                        $curStart = $curEnd->copy()->startOfDay();
                        $curEnd = $temp->endOfDay();
                    }
                } catch (\Throwable $e) {
                    $curStart = $now->copy()->subDays(29)->startOfDay();
                    $curEnd = $now->copy()->endOfDay();
                }
                $days = min(365, max(1, (int) $curStart->diffInDays($curEnd) + 1));
                $prevStart = $curStart->copy()->subDays($days)->startOfDay();
                $prevEnd = $curStart->copy()->subSecond();
                $currentMonthName = 'Custom Period';
                $previousMonthName = 'Prior Period';
                $presetLabel = 'Custom Range Comparison';
                $curRange = $curStart->format('M d, Y') . ' – ' . $curEnd->format('M d, Y');
                $prevRange = $prevStart->format('M d, Y') . ' – ' . $prevEnd->format('M d, Y');
            } else {
                // Default last_30_days
                $days = 30;
                $currentMonthName = 'Current 30 Days';
                $previousMonthName = 'Prior 30 Days';
                $presetLabel = 'Last 30 Days Comparison';
                $curRange = $now->copy()->subDays(29)->format('M d') . ' – ' . $now->format('M d, Y');
                $prevRange = $now->copy()->subDays(59)->format('M d') . ' – ' . $now->copy()->subDays(30)->format('M d, Y');
                $curStart = $now->copy()->subDays(29)->startOfDay();
                $curEnd = $now->copy()->endOfDay();
                $prevStart = $now->copy()->subDays(59)->startOfDay();
                $prevEnd = $now->copy()->subDays(30)->endOfDay();
            }

            $seed = crc32($period);
            $factor = 0.85 + (abs($seed % 25) * 0.01);

            $curRevenue = round($days * 845.50 * $factor, 2);
            $prevRevenue = round($curRevenue * 0.865, 2);
            $curOrders = max(1, (int) round($days * 5.2 * $factor));
            $prevOrders = max(1, (int) round($curOrders * 0.875));

            $revDiff = round($curRevenue - $prevRevenue, 2);
            $revGrowth = round((($curRevenue - $prevRevenue) / $prevRevenue) * 100, 1);

            $ordDiff = $curOrders - $prevOrders;
            $ordGrowth = round((($curOrders - $prevOrders) / $prevOrders) * 100, 1);

            $curAov = round($curRevenue / $curOrders, 2);
            $prevAov = round($prevRevenue / $prevOrders, 2);
            $aovDiff = round($curAov - $prevAov, 2);
            $aovGrowth = round((($curAov - $prevAov) / $prevAov) * 100, 1);

            $categories = [
                ['category' => 'Home & Living Decor', 'current_sales' => round($curRevenue * 0.38, 2), 'previous_sales' => round($prevRevenue * 0.34, 2), 'sales_growth' => 15.2, 'current_orders' => (int) round($curOrders * 0.38), 'previous_orders' => (int) round($prevOrders * 0.34), 'orders_growth' => 12.5],
                ['category' => 'Lighting & Fixtures', 'current_sales' => round($curRevenue * 0.28, 2), 'previous_sales' => round($prevRevenue * 0.25, 2), 'sales_growth' => 18.0, 'current_orders' => (int) round($curOrders * 0.28), 'previous_orders' => (int) round($prevOrders * 0.25), 'orders_growth' => 15.0],
                ['category' => 'Furniture & Accents', 'current_sales' => round($curRevenue * 0.20, 2), 'previous_sales' => round($prevRevenue * 0.24, 2), 'sales_growth' => -2.5, 'current_orders' => (int) round($curOrders * 0.20), 'previous_orders' => (int) round($prevOrders * 0.24), 'orders_growth' => -3.0],
                ['category' => 'Kitchen & Dining', 'current_sales' => round($curRevenue * 0.14, 2), 'previous_sales' => round($prevRevenue * 0.17, 2), 'sales_growth' => 8.4, 'current_orders' => (int) round($curOrders * 0.14), 'previous_orders' => (int) round($prevOrders * 0.17), 'orders_growth' => 5.2],
            ];

            $curDays = max(1, (int) $curStart->diffInDays($curEnd) + 1);
            $prevDays = max(1, (int) $prevStart->diffInDays($prevEnd) + 1);

            $currentTimeline = [];
            $previousTimeline = [];

            if ($days <= 35) {
                // Whole month day-by-day: Day 1 through Day 30/31
                for ($i = 0; $i < $curDays; $i++) {
                    $d = $curStart->copy()->addDays($i);
                    $variance = 0.80 + (sin(($i + 1) * 0.75) * 0.22) + (cos(($i + 2) * 0.4) * 0.14);
                    $sales = round(($curRevenue / $curDays) * $variance, 2);
                    $orders = max(1, (int) round(($curOrders / $curDays) * $variance));

                    $currentTimeline[] = [
                        'day' => (int) $d->format('j'),
                        'label' => (string) $d->format('j'),
                        'date' => $d->format('M d, Y'),
                        'sales' => $sales,
                        'orders' => $orders,
                    ];
                }

                for ($i = 0; $i < $prevDays; $i++) {
                    $d = $prevStart->copy()->addDays($i);
                    $variance = 0.78 + (cos(($i + 1) * 0.72) * 0.20) + (sin(($i + 2) * 0.38) * 0.12);
                    $sales = round(($prevRevenue / $prevDays) * $variance, 2);
                    $orders = max(1, (int) round(($prevOrders / $prevDays) * $variance));

                    $previousTimeline[] = [
                        'day' => (int) $d->format('j'),
                        'label' => (string) $d->format('j'),
                        'date' => $d->format('M d, Y'),
                        'sales' => $sales,
                        'orders' => $orders,
                    ];
                }
            } elseif ($days <= 120) {
                $numPoints = 12;
                $curStep = ($curEnd->timestamp - $curStart->timestamp) / max(1, $numPoints - 1);
                $prevStep = ($prevEnd->timestamp - $prevStart->timestamp) / max(1, $numPoints - 1);

                for ($i = 0; $i < $numPoints; $i++) {
                    $curD = Carbon::createFromTimestamp((int) ($curStart->timestamp + ($i * $curStep)));
                    $prevD = Carbon::createFromTimestamp((int) ($prevStart->timestamp + ($i * $prevStep)));
                    $variance = 0.85 + (sin($i + 1) * 0.25);

                    $currentTimeline[] = [
                        'label' => $curD->format('M d'),
                        'date' => $curD->format('M d, Y'),
                        'sales' => round(($curRevenue / $numPoints) * $variance, 2),
                        'orders' => max(1, (int) round(($curOrders / $numPoints) * $variance)),
                    ];

                    $previousTimeline[] = [
                        'label' => $prevD->format('M d'),
                        'date' => $prevD->format('M d, Y'),
                        'sales' => round(($prevRevenue / $numPoints) * $variance, 2),
                        'orders' => max(1, (int) round(($prevOrders / $numPoints) * $variance)),
                    ];
                }
            } else {
                for ($m = 0; $m < 12; $m++) {
                    $curD = $curStart->copy()->addMonths($m);
                    $prevD = $prevStart->copy()->addMonths($m);
                    $variance = 0.85 + (sin($m + 1) * 0.20);

                    $currentTimeline[] = [
                        'label' => $curD->format('M Y'),
                        'date' => $curD->format('F Y'),
                        'sales' => round(($curRevenue / 12) * $variance, 2),
                        'orders' => max(1, (int) round(($curOrders / 12) * $variance)),
                    ];

                    $previousTimeline[] = [
                        'label' => $prevD->format('M Y'),
                        'date' => $prevD->format('F Y'),
                        'sales' => round(($prevRevenue / 12) * $variance, 2),
                        'orders' => max(1, (int) round(($prevOrders / 12) * $variance)),
                    ];
                }
            }

            $timeline = $currentTimeline;

            return [
                'period' => $period,
                'preset_label' => $presetLabel,
                'current_month_name' => $currentMonthName,
                'previous_month_name' => $previousMonthName,
                'days_count' => $days,
                'current_range_text' => $curRange,
                'previous_range_text' => $prevRange,
                'metrics' => [
                    'revenue' => ['current' => $curRevenue, 'previous' => $prevRevenue, 'difference' => $revDiff, 'growth' => $revGrowth],
                    'orders' => ['current' => $curOrders, 'previous' => $prevOrders, 'difference' => $ordDiff, 'growth' => $ordGrowth],
                    'aov' => ['current' => $curAov, 'previous' => $prevAov, 'difference' => $aovDiff, 'growth' => $aovGrowth],
                ],
                'categories' => $categories,
                'timeline' => $timeline,
                'current_timeline' => $currentTimeline,
                'previous_timeline' => $previousTimeline,
            ];
        } catch (\Throwable $e) {
            \Log::warning('Analytics demo comparative error: ' . $e->getMessage());
            return $this->getEmptyAnalytics($period)['comparative'];
        }
    }

    private function getStaticRevenueChart(int $days = 15)
    {
        $data = [];
        $base = 820;
        $now = Carbon::now();
        for ($i = $days - 1; $i >= 0; $i--) {
            $data[] = [
                'date' => $now->copy()->subDays($i)->format('M d'),
                'revenue' => (float) round($base + (sin($i) * 240) + (($days - $i) * 15), 2),
            ];
        }
        return $data;
    }

    private function getStaticSalesChart(int $days = 15)
    {
        $data = [];
        $base = 8;
        $now = Carbon::now();
        for ($i = $days - 1; $i >= 0; $i--) {
            $data[] = [
                'date' => $now->copy()->subDays($i)->format('M d'),
                'orders' => max(1, (int) round($base + (sin($i) * 4) + (($days - $i) * 0.4))),
            ];
        }
        return $data;
    }

    public function export(Request $request)
    {
        $user = Auth::user();
        $storeId = getCurrentStoreId($user);
        $isDemo = isDemo();

        if ($isDemo) {
            $analytics = $this->getDemoAnalytics(30, 30, 'this_month', null, null, $storeId);
        } elseif (!$storeId) {
            return response()->json(['error' => 'No store selected'], 400);
        } else {
            $analytics = [
                'metrics' => $this->getKeyMetrics($storeId),
                'topProducts' => $this->getTopProducts($storeId),
                'topCustomers' => $this->getTopCustomers($storeId),
                'revenueChart' => $this->getRevenueChartData($storeId, 30),
                'inventoryHealth' => $this->getInventoryHealth($storeId),
            ];
        }

        $csvData = [];
        $csvData[] = ['Analytics & Reporting Export - Store ID: ' . $storeId];
        $csvData[] = ['Generated on: ' . now()->format('Y-m-d H:i:s')];
        $csvData[] = [];

        // Key Metrics
        $csvData[] = ['KEY METRICS'];
        $csvData[] = ['Metric', 'Current Value', 'Change'];
        $csvData[] = ['Revenue', formatStoreCurrency($analytics['metrics']['revenue']['current'], $user ? $user->creatorId() : null, $storeId), number_format($analytics['metrics']['revenue']['change'], 1) . '%'];
        $csvData[] = ['Orders', $analytics['metrics']['orders']['current'], $analytics['metrics']['orders']['change']];
        $csvData[] = ['Total Customers', $analytics['metrics']['customers']['total'], ''];
        $csvData[] = ['New Customers', $analytics['metrics']['customers']['new'], ''];
        $csvData[] = ['Average Order Value', formatStoreCurrency($analytics['metrics']['aov']['current'], $user ? $user->creatorId() : null, $storeId), ''];
        $csvData[] = [];

        // Inventory Health
        $csvData[] = ['INVENTORY HEALTH'];
        $csvData[] = ['Total Products', 'In Stock', 'Low Stock', 'Out of Stock', 'Digital', 'Total Stock Units', 'Total Stock Value'];
        $csvData[] = [
            $analytics['inventoryHealth']['totalProducts'],
            $analytics['inventoryHealth']['inStock'],
            $analytics['inventoryHealth']['lowStock'],
            $analytics['inventoryHealth']['outOfStock'],
            $analytics['inventoryHealth']['digital'],
            $analytics['inventoryHealth']['totalStockUnits'],
            formatStoreCurrency($analytics['inventoryHealth']['totalStockValue'], $user ? $user->creatorId() : null, $storeId),
        ];
        $csvData[] = [];

        // Top Products
        $csvData[] = ['TOP PRODUCTS'];
        $csvData[] = ['Product Name', 'Units Sold', 'Revenue'];
        foreach ($analytics['topProducts'] as $product) {
            $csvData[] = [$product['name'], $product['sales'], $product['revenue']];
        }
        $csvData[] = [];

        // Top Customers
        $csvData[] = ['TOP CUSTOMERS'];
        $csvData[] = ['Customer Name', 'Orders', 'Total Spent', 'Average Order Value'];
        foreach ($analytics['topCustomers'] as $customer) {
            $csvData[] = [$customer['name'], $customer['orders'], $customer['spent'], $customer['avg_order_value']];
        }
        $csvData[] = [];

        // Revenue Chart Data
        $csvData[] = ['DAILY REVENUE (Last 30 Days)'];
        $csvData[] = ['Date', 'Revenue'];
        foreach ($analytics['revenueChart'] as $data) {
            $csvData[] = [$data['date'], formatStoreCurrency($data['revenue'], $user ? $user->creatorId() : null, $storeId)];
        }

        $filename = 'analytics-export-' . now()->format('Y-m-d') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];

        $callback = function () use ($csvData) {
            $file = fopen('php://output', 'w');
            fprintf($file, chr(0xEF) . chr(0xBB) . chr(0xBF));
            foreach ($csvData as $row) {
                fputcsv($file, $row);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
