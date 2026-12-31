<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;

class CategoryController extends BaseController
{
    /**
     * Display a listing of the categories.
     */
    public function index()
    {
        $user = Auth::user();
        $currentStoreId = getCurrentStoreId($user);

        // Get categories for the current store with parent relationship and product count
        $categories = Category::with('parent')
            ->withCount('products')
            ->where('store_id', $currentStoreId)
            ->get();

        // Get statistics
        $totalCategories = $categories->count();
        $activeCategories = $categories->where('is_active', true)->count();
        $parentCategories = $categories->whereNull('parent_id')->count();
        $subCategories = $categories->whereNotNull('parent_id')->count();

        return Inertia::render('categories/index', [
            'categories' => $categories,
            'stats' => [
                'total' => $totalCategories,
                'active' => $activeCategories,
                'parent' => $parentCategories,
                'sub' => $subCategories
            ]
        ]);
    }

    /**
     * Show the form for creating a new category.
     */
    public function create()
    {
        $user = Auth::user();
        $currentStoreId = getCurrentStoreId($user);

        // Get all categories for dropdown (for parent selection)
        $parentCategories = Category::where('store_id', $currentStoreId)
            ->orderBy('name')
            ->get();

        return Inertia::render('categories/create', [
            'parentCategories' => $parentCategories
        ]);
    }

    /**
     * Store a newly created category in storage.
     */
    public function store(Request $request)
    {
        $user = Auth::user();
        $currentStoreId = getCurrentStoreId($user);

        if ($request->parent_id === 'none') {
            $request->merge(['parent_id' => null]);
        }

        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'image' => 'nullable|string',
            'parent_id' => 'nullable|exists:categories,id',
            'sort_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean'
        ], [], [
            'name' => __('Category Name'),
        ]);

        // Generate a unique slug for this store
        $slug = Category::generateUniqueSlug($request->name, $currentStoreId);

        $category = new Category();
        $category->name = $request->name;
        $category->slug = $slug;
        $category->description = $request->description;
        $category->image = $request->image;
        $parentId = $request->parent_id === 'none' ? null : $request->parent_id;
        $category->parent_id = $parentId;
        $category->store_id = $currentStoreId;
        $category->sort_order = $request->sort_order ?? 0;

        $isActive = $request->has('is_active') ? (bool) $request->is_active : true;
        // If parent category is inactive, subcategory must also be inactive
        if ($parentId) {
            $parent = Category::where('store_id', $currentStoreId)->find($parentId);
            if ($parent && !$parent->is_active) {
                $isActive = false;
            }
        }
        $category->is_active = $isActive;
        $category->save();

        return redirect()->route('categories.index')->with('success', __('Category created successfully'));
    }

    /**
     * Display the specified category.
     */
    public function show(string $id)
    {
        $user = Auth::user();
        $currentStoreId = getCurrentStoreId($user);

        $category = Category::with(['parent.parent'])
            ->where('store_id', $currentStoreId)
            ->findOrFail($id);

        // Get subcategories with product and subcategory counts
        $subcategories = Category::where('parent_id', $category->id)
            ->where('store_id', $currentStoreId)
            ->withCount(['products', 'subcategories'])
            ->get();

        // Get product count for this category
        $productCount = \App\Models\Product::where('category_id', $category->id)
            ->where('store_id', $currentStoreId)
            ->count();

        // Calculate total revenue from products in this category
        $categoryProducts = \App\Models\Product::where('category_id', $category->id)
            ->where('store_id', $currentStoreId)
            ->pluck('id');

        $totalRevenue = \App\Models\OrderItem::whereIn('product_id', $categoryProducts)
            ->sum('total_price');

        $stats = [
            'total_products' => $productCount,
            'subcategories_count' => $subcategories->count(),
            'total_revenue' => $totalRevenue,
            'active_products' => \App\Models\Product::where('category_id', $category->id)
                ->where('store_id', $currentStoreId)
                ->where('is_active', true)
                ->count(),
        ];

        // Format revenue for display
        $stats['formatted_revenue'] = formatStoreCurrency($totalRevenue, $user->creatorId(), $currentStoreId);

        return Inertia::render('categories/show', [
            'category' => $category,
            'subcategories' => $subcategories,
            'productCount' => $productCount,
            'stats' => $stats
        ]);
    }

    /**
     * Show the form for editing the specified category.
     */
    public function edit(string $id)
    {
        $user = Auth::user();
        $currentStoreId = getCurrentStoreId($user);

        $category = Category::with('parent')
            ->where('store_id', $currentStoreId)
            ->findOrFail($id);

        // Get descendant IDs to prevent circular parent references
        $descendantIds = $this->getDescendantCategoryIds((int) $id, $currentStoreId);
        $excludeIds = array_merge([(int) $id], $descendantIds);

        // Get parent categories for dropdown (excluding this category and all its descendants)
        $parentCategories = Category::where('store_id', $currentStoreId)
            ->whereNotIn('id', $excludeIds)
            ->orderBy('name')
            ->get();

        return Inertia::render('categories/edit', [
            'category' => $category,
            'parentCategories' => $parentCategories
        ]);
    }

    /**
     * Recursively fetch all descendant category IDs for a category to prevent circular parent loops.
     */
    private function getDescendantCategoryIds(int $parentId, int $storeId): array
    {
        $childIds = Category::where('store_id', $storeId)
            ->where('parent_id', $parentId)
            ->pluck('id')
            ->map(fn($id) => (int) $id)
            ->toArray();

        $allDescendants = $childIds;
        foreach ($childIds as $childId) {
            $allDescendants = array_merge($allDescendants, $this->getDescendantCategoryIds($childId, $storeId));
        }

        return $allDescendants;
    }

    /**
     * Update the specified category in storage.
     */
    public function update(Request $request, string $id)
    {
        $user = Auth::user();
        $currentStoreId = getCurrentStoreId($user);

        $category = Category::where('store_id', $currentStoreId)->findOrFail($id);

        if ($request->parent_id === 'none') {
            $request->merge(['parent_id' => null]);
        }

        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'image' => 'nullable|string',
            'parent_id' => 'nullable|exists:categories,id',
            'sort_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean'
        ], [], [
            'name' => __('Category Name'),
        ]);

        $parentId = $request->parent_id === 'none' ? null : $request->parent_id;

        // Prevent circular loops: category cannot be its own parent or a descendant's child
        if ($parentId && (int) $parentId === (int) $id) {
            return redirect()->back()->withErrors(['parent_id' => __('A category cannot be its own parent.')]);
        }

        if ($parentId) {
            $descendants = $this->getDescendantCategoryIds((int) $id, $currentStoreId);
            if (in_array((int) $parentId, $descendants)) {
                return redirect()->back()->withErrors(['parent_id' => __('Cannot assign a descendant category as parent.')]);
            }
        }

        // Check if name changed, if so, update slug
        if ($category->name !== $request->name) {
            $category->slug = Category::generateUniqueSlug($request->name, $currentStoreId, $category->id);
        }

        $category->name = $request->name;
        $category->description = $request->description;
        $category->image = $request->image;
        $category->parent_id = $parentId;
        $category->sort_order = $request->sort_order ?? $category->sort_order;

        $isActive = $request->has('is_active') ? (bool) $request->is_active : $category->is_active;
        // If parent category is inactive, subcategory must be inactive
        if ($parentId) {
            $parent = Category::where('store_id', $currentStoreId)->find($parentId);
            if ($parent && !$parent->is_active) {
                $isActive = false;
            }
        }
        $category->is_active = $isActive;
        $category->save();

        // If category is deactivated, cascade inactive state to all descendant subcategories
        if (!$isActive) {
            $descendants = $this->getDescendantCategoryIds((int) $category->id, $currentStoreId);
            if (!empty($descendants)) {
                Category::where('store_id', $currentStoreId)
                    ->whereIn('id', $descendants)
                    ->update(['is_active' => false]);
            }
        }

        return redirect()->route('categories.index')->with('success', __('Category updated successfully'));
    }

    /**
     * Remove the specified category from storage.
     */
    public function destroy(string $id)
    {
        $user = Auth::user();
        $currentStoreId = getCurrentStoreId($user);

        $category = Category::where('store_id', $currentStoreId)->findOrFail($id);

        // Check if category has subcategories
        $hasSubcategories = Category::where('parent_id', $id)->exists();

        if ($hasSubcategories) {
            return redirect()->back()->with('error', __('Cannot delete category with subcategories'));
        }

        // Check if category has products (if the relationship exists)
        if (method_exists($category, 'products') && $category->products()->count() > 0) {
            return redirect()->back()->with('error', __('Cannot delete category with products'));
        }

        $category->delete();

        return redirect()->route('categories.index')->with('success', __('Category deleted successfully'));
    }

    /**
     * Export categories data as CSV.
     */
    public function export()
    {
        $user = Auth::user();
        $currentStoreId = getCurrentStoreId($user);

        $categories = Category::with('parent')
            ->where('store_id', $currentStoreId)
            ->get();

        $csvData = [];
        $csvData[] = ['Category Name', 'Slug', 'Parent Category', 'Description', 'Sort Order', 'Status', 'Created Date'];

        foreach ($categories as $category) {
            $csvData[] = [
                $category->name,
                $category->slug,
                $category->parent ? $category->parent->name : 'Root Category',
                $category->description ?: 'No description',
                $category->sort_order,
                $category->is_active ? 'Active' : 'Inactive',
                $category->created_at->format('Y-m-d H:i:s')
            ];
        }

        $filename = 'categories-export-' . now()->format('Y-m-d') . '.csv';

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
