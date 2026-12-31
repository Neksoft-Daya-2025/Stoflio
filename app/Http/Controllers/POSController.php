<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Product;
use App\Models\POSSettings;
use App\Models\POSTransaction;
use App\Models\POSTransactionItem;
use App\Models\POSPayment;
use App\Models\Currency;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class POSController extends BaseController
{
    /**
     * Display the POS interface.
     */
    public function index()
    {
        $user = Auth::user();
        $currentStoreId = getCurrentStoreId($user);
        
        // If no current store is set, get the first store for this user
        if (!$currentStoreId) {
            if ($user->type === 'company') {
                $store = \App\Models\Store::where('user_id', $user->id)->first();
            } elseif ($user->created_by) {
                $store = \App\Models\Store::where('user_id', $user->created_by)->first();
            } else {
                $store = \App\Models\Store::where('user_id', $user->id)->first();
            }
            
            if (!$store) {
                return redirect()->route('stores.create')->with('error', 'You need to create a store first.');
            }
            $currentStoreId = $store->id;
            // Update user's current store
            $user->current_store = $currentStoreId;
            $user->save();
        }
        
        // Get products for the current store
        $products = Product::where('store_id', $currentStoreId)
            ->where(fn($q)=>$q->where('is_active', true)->orWhereIn('id', \App\Services\BusinessCatalogue::importedPosIds($currentStoreId)))
            ->get()
            ->map(function ($product) {
                // Add hasVariants flag based on variants field
                $variants = [];
                if (!empty($product->variants)) {
                    $variants = is_string($product->variants) ? json_decode($product->variants, true) : $product->variants;
                }
                $variants = $variants ?? [];
                $hasVariants = !empty($variants);
                
                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'price' => (float) $product->price,
                    'sale_price' => $product->sale_price ? (float) $product->sale_price : null,
                    'category' => $product->category ? $product->category->name : 'uncategorized',
                    'image' => $product->cover_image,
                    'hasVariants' => $hasVariants,
                    'variants' => $variants,
                    'variant_options' => is_string($product->variant_options) ? json_decode($product->variant_options, true) : $product->variant_options,
                    'stock' => $product->stock, // Include stock information
                ];
            });
        
        // Get customers for the current store
        $customers = Customer::where('store_id', $currentStoreId)
            ->select('id', 'first_name', 'last_name', 'email', 'phone', 'company_name')
            ->get()
            ->map(function ($customer) {
                return [
                    'id' => $customer->id,
                    'first_name'=>$customer->first_name,'last_name'=>$customer->last_name,'name' => trim($customer->first_name . ' ' . $customer->last_name) ?: ($customer->company_name ?: $customer->phone ?: $customer->email ?: 'Customer #' . $customer->id),
                    'email' => $customer->email,
                    'phone' => $customer->phone,
                ];
            });
        
        // Add walk-in customer
        $customers->prepend([
            'id' => 'walk-in',
            'name' => 'Walk-in Customer',
            'email' => '',
            'phone' => '',
        ]);
        
        // Get categories
        $categories = [
            ['id' => 'all', 'name' => 'All Products'],
        ];
        
        // Add product categories
        $productCategories = Product::where('store_id', $currentStoreId)
            ->whereNotNull('category_id')
            ->with('category')
            ->get()
            ->pluck('category')
            ->unique('id')
            ->map(function ($category) {
                return [
                    'id' => $category->name,
                    'name' => $category->name,
                ];
            });
        
        $categories = array_merge($categories, $productCategories->toArray());
        
        // Get POS settings
        $posSettings = POSSettings::getSettings($currentStoreId);
        
        // Get store currency settings
        $storeSettings = settings($user->creatorId(), $currentStoreId);
        $currencyCode = $storeSettings['defaultCurrency'] ?? 'USD';
        $currency = Currency::where('code', $currencyCode)->first();
        
        // Merge POS settings with currency settings
        $settings = array_merge($posSettings->toArray(), [
            'currencySymbol' => $currency ? $currency->symbol : '$',
            'decimalFormat' => $storeSettings['decimalFormat'] ?? '2',
            'decimalSeparator' => $storeSettings['decimalSeparator'] ?? '.',
            'thousandsSeparator' => $storeSettings['thousandsSeparator'] ?? ',',
            'currencySymbolSpace' => $storeSettings['currencySymbolSpace'] ?? false,
            'currencySymbolPosition' => $storeSettings['currencySymbolPosition'] ?? 'before',
        ]);
        
        return Inertia::render('pos/index', [
            'products' => $products,
            'customers' => $customers,
            'categories' => $categories,
            'settings' => ['sale_rates'=>\App\Services\BusinessSale::rates($currentStoreId, $posSettings->tax_rate)] + $settings,
            'businessMode' => \App\Models\BusinessDocument::where('store_id',$currentStoreId)->where('type','accounting-company')->exists(),
        ]);
    }
    
    /**
     * Display the checkout page.
     */
    public function checkout(Request $request)
    {
        $user = Auth::user();
        $currentStoreId = getCurrentStoreId($user);
        
        // Get POS settings
        $posSettings = POSSettings::getSettings($currentStoreId);
        
        // Get store currency settings
        $storeSettings = settings($user->creatorId(), $currentStoreId);
        $currencyCode = $storeSettings['defaultCurrency'] ?? 'USD';
        $currency = Currency::where('code', $currencyCode)->first();
        
        // Merge POS settings with currency settings
        $settings = array_merge($posSettings->toArray(), [
            'currencySymbol' => $currency ? $currency->symbol : '$',
            'decimalFormat' => $storeSettings['decimalFormat'] ?? '2',
            'decimalSeparator' => $storeSettings['decimalSeparator'] ?? '.',
            'thousandsSeparator' => $storeSettings['thousandsSeparator'] ?? ',',
            'currencySymbolSpace' => $storeSettings['currencySymbolSpace'] ?? false,
            'currencySymbolPosition' => $storeSettings['currencySymbolPosition'] ?? 'before',
        ]);
        
        return Inertia::render('pos/checkout', [
            'settings' => ['sale_rates'=>\App\Services\BusinessSale::rates($currentStoreId, $posSettings->tax_rate)] + $settings,
        ]);
    }
    
    /**
     * Process a POS transaction.
     */
    public function processTransaction(Request $request)
    {
        $storeId = getCurrentStoreId(Auth::user());
        if (\App\Models\BusinessDocument::where('store_id', $storeId)->where('type', 'accounting-company')->exists()) {
            $shop = \App\Models\Store::findOrFail($storeId);
            abort_unless((int)$shop->user_id === (int)Auth::user()->creatorId(), 403);
            $data = $request->validate([
                'extras'=>'nullable|array:rate,note,export,invoice_date','extras.invoice_date'=>'nullable|date_format:Y-m-d','extras.export'=>'nullable|boolean','extras.rate'=>'nullable|numeric|between:0,100|decimal:0,2','extras.note'=>'nullable|string|max:500','hold_id'=>'nullable|integer', 'discount'=>'nullable|numeric|min:0|max:99999999.99|decimal:0,2', 'request_id'=>'required|uuid', 'items'=>'required|array|min:1|max:100',
                'items.*.productId'=>'required|integer', 'items.*.quantity'=>'required|integer|between:1,10000',
                'items.*.variant'=>'nullable|array', 'customer_id'=>'nullable',
                'total'=>['required','regex:/^\d{1,8}(\.\d{1,2})?$/'],
                'amount_received'=>['nullable','regex:/^\d{1,8}(\.\d{1,2})?$/'],
                'payment_method'=>'required|in:cash,card,bank_transfer,credit',
                'reference_number'=>'nullable|string|max:255',
            ]);
            $transaction = (new \App\Services\BusinessSale)->sell($storeId, Auth::id(), $data);
            return response()->json(['success'=>true,'transaction'=>$transaction,'transaction_id'=>$transaction->id]);
        }
        $request->validate([
            'items' => 'required|array',
            'items.*.id' => 'required',
            'items.*.productId' => 'required',
            'items.*.name' => 'required|string',
            'items.*.price' => 'required|numeric',
            'items.*.quantity' => 'required|integer|min:1',
            'customer_id' => 'nullable',
            'extras'=>'nullable|array:rate,note,export,invoice_date','extras.invoice_date'=>'nullable|date_format:Y-m-d','extras.export'=>'nullable|boolean','extras.rate'=>'nullable|numeric|between:0,100|decimal:0,2','extras.note'=>'nullable|string|max:500','subtotal' => 'required|numeric',
            'discount' => 'nullable|numeric|min:0|lte:subtotal',
            'tax' => 'required|numeric',
            'total' => 'required|numeric',
            'amount_received' => 'nullable|numeric',
        ]);
        
        $user = Auth::user();
        $currentStoreId = getCurrentStoreId($user);
        
        // Get company ID (creator ID)
        $companyId = $user->creatorId();
        
        $rate = \App\Services\BusinessSale::rate($currentStoreId, POSSettings::getSettings($currentStoreId)->tax_rate, $request->all());
        if ($request->has('extras.rate')) {
            $net = round($request->subtotal - $request->discount, 2);
            $tax = round($net * $rate / 100, 2);
            abort_if(abs($tax - $request->tax) > 0.001 || abs($net + $tax - $request->total) > 0.001, 422);
        }
        // Check inventory before processing
        $inventoryCheck = $this->checkInventory($request->items, $currentStoreId);
        if (!$inventoryCheck['success']) {
            return response()->json([
                'success' => false,
                'message' => $inventoryCheck['message'],
                'outOfStockItems' => $inventoryCheck['outOfStockItems']
            ], 422);
        }
        
        // Create transaction
        $transaction = POSTransaction::create([
            'store_id' => $currentStoreId,
            'transaction_number' => POSTransaction::generateTransactionNumber($currentStoreId),
            'customer_id' => $request->customer_id !== 'walk-in' ? $request->customer_id : null,
            'cashier_id' => $companyId,
            'subtotal' => $request->subtotal,
            'tax' => $request->tax,
            'discount' => $request->discount ?? 0,
            'total' => $request->total,
            'status' => 'completed',
            'notes' => trim(($request->filled('extras.invoice_date') ? 'Invoice date: '.$request->input('extras.invoice_date').' ' : '').($request->boolean('extras.export') ? 'Export (0% VAT) ' : '').($request->input('extras.note') ?? $request->notes)),
        ]);
        
        // Create transaction items and update inventory
        foreach ($request->items as $item) {
            POSTransactionItem::create([
                'transaction_id' => $transaction->id,
                'product_id' => $item['productId'],
                'product_name' => $item['name'],
                'variant_name' => $item['variant']['name'] ?? null,
                'quantity' => $item['quantity'],
                'price' => $item['price'],
                'tax' => ($item['price'] * $item['quantity']) * ($rate / 100),
                'total' => $item['price'] * $item['quantity'],
            ]);
            
            // Update product inventory
            $product = Product::find($item['productId']);
            if ($product) {
                $product->stock = max(0, $product->stock - $item['quantity']);
                $product->save();
            }
        }
        
        // Create payment record
        $payment = POSPayment::create([
            'transaction_id' => $transaction->id,
            'payment_method' => 'pos',
            'amount' => $request->total,
            'change_amount' => 0,
            'reference_number' => $request->reference_number ?? 'POS-' . time(),
            'status' => 'completed',
        ]);
        
        return response()->json([
            'success' => true,
            'transaction' => $transaction,
            'transaction_id' => $transaction->id,
        ]);
    }
    
    /**
     * Display the receipt page.
     */
    public function receipt($id)
    {
        $user = Auth::user();
        $currentStoreId = getCurrentStoreId($user);
        
        $transaction = POSTransaction::with(['items', 'payments', 'customer', 'cashier'])
            ->where('store_id', $currentStoreId)
            ->findOrFail($id);
        
        // Get POS settings
        $posSettings = POSSettings::getSettings($currentStoreId);
        
        // Get store currency settings
        $storeSettings = settings($user->creatorId(), $currentStoreId);
        $currencyCode = $storeSettings['defaultCurrency'] ?? 'USD';
        $currency = Currency::where('code', $currencyCode)->first();
        
        // Merge POS settings with currency settings
        $settings = array_merge($posSettings->toArray(), [
            'currencySymbol' => $currency ? $currency->symbol : '$',
            'decimalFormat' => $storeSettings['decimalFormat'] ?? '2',
            'decimalSeparator' => $storeSettings['decimalSeparator'] ?? '.',
            'thousandsSeparator' => $storeSettings['thousandsSeparator'] ?? ',',
            'currencySymbolSpace' => $storeSettings['currencySymbolSpace'] ?? false,
            'currencySymbolPosition' => $storeSettings['currencySymbolPosition'] ?? 'before',
            'companyName' => $storeSettings['titleText'] ?? $storeSettings['company_name'] ?? 'My Store',
        ]);
        
        $invoiceId = null;
        if ($transaction->source_order_id) {
            $store = \App\Models\Store::findOrFail($currentStoreId);
            $branding = \App\Support\InvoiceBranding::forStore($store);
            if ($branding || $user->type === 'company') {
                $order = \App\Models\Order::where('store_id', $currentStoreId)->find($transaction->source_order_id);
                $document = $order ? \App\Models\BusinessDocument::forOrder($order) : null;
                $invoiceId = $document?->id;
                if ($branding && $document) {
                    $items = \App\Models\BusinessDocument::where('store_id', $currentStoreId)
                        ->where('type', 'invoice-item')->get()
                        ->filter(fn($row) => (string)($row->payload['invoice_id'] ?? '') === (string)$document->external_id)
                        ->map(fn($row) => $row->payload);
                    return response()->view('business.vicky-invoice', [
                        'branding' => $branding, 'store' => $store, 'items' => $items,
                        'invoice' => \App\Support\InvoiceAddress::fillMissing($document, $order), 'posPrint' => true,
                        'autoPrint' => ($settings['auto_print_receipt'] ?? true) !== false,
                        'downloadId' => $user->type === 'company' ? $invoiceId : null,
                    ])->header('Cache-Control', 'private, no-store');
                }
            }
        }

        return Inertia::render('pos/receipt', [
            'transaction' => $transaction,
            'invoiceId' => $invoiceId,
            'settings' => $settings,
            'storeLogo' => $storeSettings['logoDark'] ?? null,
        ]);
    }
    
    /**
     * Display the transactions page.
     */
    public function transactions()
    {
        $user = Auth::user();
        $currentStoreId = getCurrentStoreId($user);
        
        $transactions = POSTransaction::with(['customer', 'cashier', 'payments', 'items'])
            ->where('store_id', $currentStoreId)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($transaction) {
                return [
                    'id' => $transaction->id,
                    'transaction_number' => $transaction->transaction_number,
                    'date' => $transaction->created_at->format('Y-m-d'),
                    'time' => $transaction->created_at->format('h:i A'),
                    'customer' => $transaction->customer ? 
                        $transaction->customer->first_name . ' ' . $transaction->customer->last_name : 
                        'Walk-in Customer',
                    'items' => $transaction->items->sum('quantity'),
                    'total' => (float) $transaction->total,
                    'status' => ucfirst($transaction->status),
                ];
            });
        
        // Calculate statistics
        $today = now()->startOfDay();
        $weekStart = now()->startOfWeek();
        
        $todayTransactions = POSTransaction::where('store_id', $currentStoreId)
            ->where('created_at', '>=', $today)
            ->get();
            
        $weekTransactions = POSTransaction::where('store_id', $currentStoreId)
            ->where('created_at', '>=', $weekStart)
            ->get();
            
        $refundedTransactions = POSTransaction::where('store_id', $currentStoreId)
            ->whereIn('status', ['refunded', 'partial_refund'])
            ->get();
            
        $refundTotals = \App\Services\BusinessReporting::refundTotals($currentStoreId);
        $stats = [
            'todaySales' => $todayTransactions->sum('total'),
            'todayCount' => $todayTransactions->count(),
            'weekSales' => $weekTransactions->sum('total'),
            'weekCount' => $weekTransactions->count(),
            'averageSale' => $transactions->count() > 0 ? $transactions->sum('total') / $transactions->count() : 0,
            'refundAmount' => $refundedTransactions->sum(function($transaction) use ($refundTotals) { return isset($refundTotals[$transaction->source_order_id]) ? (float)\App\Support\FixedDecimal::format($refundTotals[$transaction->source_order_id],2) : $transaction->total; }),
            'refundCount' => $refundedTransactions->count(),
        ];
        
        // Format currency values for display
        $stats['formatted_todaySales'] = formatStoreCurrency($stats['todaySales'], $user->creatorId(), $currentStoreId);
        $stats['formatted_weekSales'] = formatStoreCurrency($stats['weekSales'], $user->creatorId(), $currentStoreId);
        $stats['formatted_averageSale'] = formatStoreCurrency($stats['averageSale'], $user->creatorId(), $currentStoreId);
        $stats['formatted_refundAmount'] = formatStoreCurrency($stats['refundAmount'], $user->creatorId(), $currentStoreId);
        
        return Inertia::render('pos/transactions', [
            'transactions' => $transactions,
            'stats' => $stats,
        ]);
    }
    
    /**
     * Display the settings page.
     */
    public function settings()
    {
        $user = Auth::user();
        $currentStoreId = getCurrentStoreId($user);
        
        if (!$currentStoreId) {
            if ($user->type === 'company') {
                $store = \App\Models\Store::where('user_id', $user->id)->first();
            } elseif ($user->created_by) {
                $store = \App\Models\Store::where('user_id', $user->created_by)->first();
            } else {
                $store = \App\Models\Store::where('user_id', $user->id)->first();
            }
            
            if (!$store) {
                return redirect()->route('stores.create')->with('error', 'You need to create a store first.');
            }
            $currentStoreId = $store->id;
            $user->current_store = $currentStoreId;
            $user->save();
        }
        
        // Get POS settings
        $posSettings = POSSettings::getSettings($currentStoreId);
        
        // Get store currency settings
        $storeSettings = settings($user->creatorId(), $currentStoreId);
        $currencyCode = $storeSettings['defaultCurrency'] ?? 'USD';
        $currency = Currency::where('code', $currencyCode)->first();
        
        // Merge POS settings with currency settings
        $settings = array_merge($posSettings->toArray(), [
            'currencySymbol' => $currency ? $currency->symbol : '$',
            'decimalFormat' => $storeSettings['decimalFormat'] ?? '2',
            'decimalSeparator' => $storeSettings['decimalSeparator'] ?? '.',
            'thousandsSeparator' => $storeSettings['thousandsSeparator'] ?? ',',
            'currencySymbolSpace' => $storeSettings['currencySymbolSpace'] ?? false,
            'currencySymbolPosition' => $storeSettings['currencySymbolPosition'] ?? 'before',
        ]);
        
        // Get all available currencies
        $currencies = Currency::select('code', 'name', 'symbol')
            ->orderBy('name')
            ->get()
            ->map(function ($currency) {
                return [
                    'value' => $currency->code,
                    'label' => $currency->name . ' (' . $currency->symbol . ')',
                    'code' => $currency->code,
                    'symbol' => $currency->symbol,
                ];
            });
        
        return Inertia::render('pos/settings', [
            'settings' => $settings,
            'currencies' => $currencies,
        ]);
    }
    
    /**
     * Update the POS settings.
     */
    public function updateSettings(Request $request)
    {
        $user = Auth::user();
        $currentStoreId = getCurrentStoreId($user);
        
        if (!$currentStoreId) {
            if ($user->type === 'company') {
                $store = \App\Models\Store::where('user_id', $user->id)->first();
            } elseif ($user->created_by) {
                $store = \App\Models\Store::where('user_id', $user->created_by)->first();
            } else {
                $store = \App\Models\Store::where('user_id', $user->id)->first();
            }
            
            if (!$store) {
                return redirect()->back()->with('error', 'No store found.');
            }
            $currentStoreId = $store->id;
            $user->current_store = $currentStoreId;
            $user->save();
        }
        
        $request->validate([
            'store_name' => 'required|string|max:255',
            'tax_rate' => 'required|numeric|min:0|max:100',
            'default_discount' => 'required|numeric|min:0|max:100',
            'receipt_header' => 'nullable|string|max:500',
            'receipt_footer' => 'nullable|string|max:500',
        ], [], [
            'store_name' => __('Store Name'),
            'tax_rate' => __('Default Tax Rate'),
            'default_discount' => __('Default Discount'),
            'receipt_header' => __('Receipt Header'),
            'receipt_footer' => __('Receipt Footer'),
        ]);
        
        $settings = POSSettings::where('store_id', $currentStoreId)->first();
        
        if (!$settings) {
            $settings = new POSSettings();
            $settings->store_id = $currentStoreId;
        }
        
        // Update all settings from request (currency is NOT stored in pos_settings, comes from Store Settings)
        $settings->fill($request->except('currency'));
        $settings->save();
        
        return redirect()->back()->with('success', __('POS settings updated successfully.'));
    }
    
    /**
     * Export transactions data as CSV.
     */
    public function export()
    {
        $user = Auth::user();
        $currentStoreId = getCurrentStoreId($user);
        
        $transactions = POSTransaction::with(['customer', 'cashier', 'items'])
            ->where('store_id', $currentStoreId)
            ->orderBy('created_at', 'desc')
            ->get();
        
        $csvData = [];
        $csvData[] = ['Transaction Number', 'Date', 'Time', 'Customer', 'Cashier', 'Items Count', 'Subtotal', 'Tax', 'Discount', 'Total', 'Status'];
        
        foreach ($transactions as $transaction) {
            $csvData[] = [
                $transaction->transaction_number,
                $transaction->created_at->format('Y-m-d'),
                $transaction->created_at->format('h:i A'),
                $transaction->customer ? 
                    $transaction->customer->first_name . ' ' . $transaction->customer->last_name : 
                    'Walk-in Customer',
                $transaction->cashier ? $transaction->cashier->name : 'Unknown',
                $transaction->items->sum('quantity'),
                formatStoreCurrency($transaction->subtotal, $user->creatorId(), $currentStoreId),
                formatStoreCurrency($transaction->tax, $user->creatorId(), $currentStoreId),
                formatStoreCurrency($transaction->discount, $user->creatorId(), $currentStoreId),
                formatStoreCurrency($transaction->total, $user->creatorId(), $currentStoreId),
                ucfirst($transaction->status)
            ];
        }
        
        $filename = 'pos-transactions-export-' . now()->format('Y-m-d') . '.csv';
        
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];
        
        $callback = function() use ($csvData) {
            $file = fopen('php://output', 'w');
            foreach ($csvData as $row) {
                fputcsv($file, $row);
            }
            fclose($file);
        };
        
        return response()->stream($callback, 200, $headers);
    }
    
    /**
     * Check if there's enough inventory for the requested items
     */
    private function checkInventory($items, $storeId)
    {
        $outOfStockItems = [];
        
        foreach ($items as $item) {
            $product = Product::where('id', $item['productId'])
                ->where('store_id', $storeId)
                ->first();
                
            if (!$product) {
                $outOfStockItems[] = [
                    'name' => $item['name'],
                    'requested' => $item['quantity'],
                    'available' => 0,
                    'message' => 'Product not found'
                ];
                continue;
            }
            
            if ($product->stock < $item['quantity']) {
                $outOfStockItems[] = [
                    'name' => $product->name,
                    'requested' => $item['quantity'],
                    'available' => $product->stock,
                    'message' => 'Insufficient stock'
                ];
            }
        }
        
        if (count($outOfStockItems) > 0) {
            return [
                'success' => false,
                'message' => 'Some items are out of stock',
                'outOfStockItems' => $outOfStockItems
            ];
        }
        
        return ['success' => true];
    }
}