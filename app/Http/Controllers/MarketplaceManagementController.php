<?php

namespace App\Http\Controllers;

use App\Models\MarketplaceAudit;
use App\Models\MarketplaceCategory;
use App\Models\MarketplaceListing;
use App\Models\MarketplaceSeller;
use App\Models\MarketplaceSetting;
use App\Models\Product;
use App\Models\Store;
use App\Services\MarketplaceCatalogue;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class MarketplaceManagementController extends Controller
{
    private function admin(Request $r): void
    {
        abort_unless($r->user()?->type === 'superadmin', 403);
    }

    private function store(Request $r): Store
    {
        abort_unless($r->user()?->type === 'company', 403);

        return Store::where('user_id', $r->user()->id)->findOrFail(getCurrentStoreId($r->user()));
    }

    private function audit(Request $r, string $action, string $subject, array $changes): void
    {
        MarketplaceAudit::create(['actor_id' => $r->user()->id, 'action' => $action, 'subject' => $subject, 'changes' => $changes]);
    }

    private function imageRule(): \Closure
    {
        return function ($attribute, $value, $fail) {
            if ($value !== null && MarketplaceCatalogue::media($value) === null) {
                $fail('Use a public image path or HTTPS image URL.');
            }
        };
    }

    public function index(Request $r)
    {
        $this->admin($r);
        $sellers = MarketplaceSeller::with('store:id,name,slug,user_id')->latest()->paginate(12, ['*'], 'seller_page')->withQueryString();
        $listings = MarketplaceListing::with(['product:id,name,cover_image,is_active,store_id', 'seller.store:id,name,slug'])->latest()->paginate(15, ['*'], 'listing_page')->withQueryString();

        return Inertia::render('marketplace/admin', ['tab' => in_array($r->input('tab'), ['sellers', 'products', 'categories'], true) ? $r->input('tab') : 'settings', 'settings' => MarketplaceSetting::current()->toArray(), 'sellers' => $sellers, 'listings' => $listings, 'categories' => MarketplaceCategory::orderBy('position')->get(), 'stores' => Store::whereHas('user', fn ($q) => $q->where('type', 'company'))->get(['id', 'name', 'slug']), 'recentAudit' => MarketplaceAudit::latest()->limit(8)->get()]);
    }

    public function settings(Request $r)
    {
        $this->admin($r);
        $data = $r->validate(['enabled' => 'required|boolean', 'replace_homepage' => 'required|boolean', 'require_product_approval' => 'required|boolean', 'name' => 'required|string|max:80', 'currency' => 'required|regex:/^[A-Z]{3}$/', 'announcement' => 'nullable|string|max:200', 'hero_heading' => 'required|string|max:140', 'hero_description' => 'nullable|string|max:500', 'hero_image' => ['nullable', 'string', 'max:2048', $this->imageRule()], 'hero_button' => 'required|string|max:60', 'hero_category' => ['nullable', Rule::exists('marketplace_categories', 'slug')->where('is_active', true)]]);
        $data = array_merge($data, $r->validate([
            'hero_slides' => 'sometimes|array|max:12',
            'hero_slides.*' => 'array:heading,description,image,mobile_image,button,category',
            'hero_slides.*.heading' => 'required|string|max:140',
            'hero_slides.*.description' => 'nullable|string|max:500',
            'hero_slides.*.image' => ['required', 'string', 'max:2048', $this->imageRule()],
            'hero_slides.*.mobile_image' => ['nullable', 'string', 'max:2048', $this->imageRule()],
            'hero_slides.*.button' => 'required|string|max:60',
            'hero_slides.*.category' => ['nullable', Rule::exists('marketplace_categories', 'slug')->where('is_active', true)],
        ]));
        if (array_key_exists('hero_slides', $data)) {
            $data['hero_slides'] = array_map(function ($slide) {
                $slide['image'] = MarketplaceCatalogue::media($slide['image']);
                $slide['mobile_image'] = MarketplaceCatalogue::media($slide['mobile_image'] ?? null);

                return $slide;
            }, $data['hero_slides']);
        }
        DB::transaction(function () use ($r, $data) {
            MarketplaceSetting::updateOrCreate(['id' => 1], $data);
            $this->audit($r, 'settings.update', 'marketplace', ['enabled' => $data['enabled'], 'replace_homepage' => $data['replace_homepage']]);
        });

        return back()->with('success', 'Marketplace settings saved.');
    }

    public function category(Request $r, ?int $id = null)
    {
        $this->admin($r);
        $data = $r->validate(['name' => 'required|string|max:100', 'slug' => ['required', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', 'max:120', Rule::unique('marketplace_categories', 'slug')->ignore($id)], 'image' => ['nullable', 'string', 'max:2048', $this->imageRule()], 'is_active' => 'required|boolean', 'position' => 'required|integer|min:0|max:9999']);
        DB::transaction(function () use ($r, $data, $id) {
            $category = $id ? MarketplaceCategory::findOrFail($id) : new MarketplaceCategory;
            $category->fill($data)->save();
            $this->audit($r, 'category.save', 'category:'.$category->id, ['is_active' => $category->is_active]);
        });

        return back()->with('success', 'Category saved.');
    }

    public function seller(Request $r, int $id)
    {
        $this->admin($r);
        $data = $r->validate(['status' => 'required|in:pending,approved,rejected,suspended', 'review_note' => 'nullable|string|max:1000']);
        DB::transaction(function () use ($r, $id, $data) {
            $seller = MarketplaceSeller::lockForUpdate()->findOrFail($id);
            $old = $seller->status;
            $seller->update($data + ['reviewed_by' => $r->user()->id, 'reviewed_at' => now()]);
            $this->audit($r, 'seller.review', 'seller:'.$id, ['from' => $old, 'to' => $data['status']]);
        });

        return back()->with('success', 'Seller status updated.');
    }

    public function enroll(Request $r)
    {
        $this->admin($r);
        $data = $r->validate(['store_id' => ['required', 'integer', Rule::exists('stores', 'id')], 'status' => 'required|in:pending,approved']);
        $store = Store::whereHas('user', fn ($q) => $q->where('type', 'company'))->findOrFail($data['store_id']);
        DB::transaction(function () use ($r, $store, $data) {
            $seller = MarketplaceSeller::firstOrCreate(['store_id' => $store->id]);
            $seller->update(['status' => $data['status'], 'reviewed_by' => $r->user()->id, 'reviewed_at' => now()]);
            $this->audit($r, 'seller.enroll', 'seller:'.$seller->id, ['status' => $seller->status]);
        });

        return back()->with('success', 'Store enrolled. Products still require listing approval.');
    }

    public function listing(Request $r, int $id)
    {
        $this->admin($r);
        $data = $r->validate(['status' => 'required|in:pending,approved,rejected', 'category_id' => ['nullable', 'integer', Rule::exists('marketplace_categories', 'id')], 'is_featured' => 'required|boolean', 'review_note' => 'nullable|string|max:1000']);
        DB::transaction(function () use ($r, $id, $data) {
            $listing = MarketplaceListing::lockForUpdate()->findOrFail($id);
            $p = Product::where('store_id', $listing->store_id)->lockForUpdate()->findOrFail($listing->product_id);
            abort_unless((int) $listing->seller->store_id === (int) $p->store_id, 422);
            if ($data['status'] === 'approved' && (! $p->is_active || ! MarketplaceCatalogue::media($p->cover_image))) {
                throw ValidationException::withMessages(['status' => 'Only active products with a valid image can be published.']);
            }
            $listing->update($data + ['reviewed_by' => $r->user()->id, 'reviewed_at' => now()]);
            $this->audit($r, 'listing.review', 'listing:'.$id, ['status' => $data['status'], 'category_id' => $data['category_id'] ?? null]);
        });

        return back()->with('success', 'Product listing updated.');
    }

    public function queueProducts(Request $r, int $id)
    {
        $this->admin($r);
        $seller = MarketplaceSeller::findOrFail($id);
        $count = 0;
        DB::transaction(function () use ($r, $seller, &$count) {
            foreach (Product::where('store_id', $seller->store_id)->where('is_active', true)->get() as $p) {
                if (! MarketplaceCatalogue::media($p->cover_image)) {
                    continue;
                }
                $listing = MarketplaceListing::firstOrCreate(['product_id' => $p->id], ['seller_id' => $seller->id, 'store_id' => $seller->store_id, 'status' => 'pending']);
                if ($listing->wasRecentlyCreated) {
                    $count++;
                }
            }$this->audit($r, 'listing.queue', 'seller:'.$seller->id, ['queued' => $count]);
        });

        return back()->with('success', $count.' products queued for review.');
    }

    public function company(Request $r)
    {
        if ($r->user()?->type === 'superadmin') {
            return redirect()->route('marketplace.admin');
        }
        $store = $this->store($r);
        $seller = MarketplaceSeller::where('store_id', $store->id)->first();

        return Inertia::render('marketplace/seller', ['available' => MarketplaceSetting::current()->enabled, 'store' => $store->only(['id', 'name', 'slug']), 'membership' => $seller, 'categories' => MarketplaceCategory::where('is_active', true)->orderBy('position')->get(['id', 'name']), 'products' => Product::where('store_id', $store->id)->latest()->paginate(25)->through(fn ($p) => $p->only(['id', 'name', 'cover_image', 'is_active'])), 'listings' => MarketplaceListing::where('store_id', $store->id)->get(['id', 'product_id', 'status', 'review_note', 'category_id'])]);
    }

    public function apply(Request $r)
    {
        $store = $this->store($r);
        abort_unless(MarketplaceSetting::current()->enabled, 403, 'The marketplace add-on is not enabled.');
        $data = $r->validate(['bio' => 'nullable|string|max:500']);
        DB::transaction(function () use ($r, $store, $data) {
            MarketplaceSeller::firstOrCreate(['store_id' => $store->id]);
            $seller = MarketplaceSeller::where('store_id', $store->id)->lockForUpdate()->firstOrFail();
            abort_if($seller->status === 'suspended', 403, 'Ask the marketplace administrator to review your suspension.');
            $seller->update($data + ['status' => $seller->status === 'approved' ? 'approved' : 'pending']);
            $this->audit($r, 'seller.apply', 'seller:'.$seller->id, []);
        });

        return back()->with('success', 'Your store profile has been submitted.');
    }

    public function submitListings(Request $r)
    {
        $store = $this->store($r);
        abort_unless(MarketplaceSetting::current()->enabled, 403);
        $data = $r->validate(['product_ids' => 'required|array|min:1|max:100', 'product_ids.*' => 'required|integer|distinct', 'category_id' => ['nullable', 'integer', Rule::exists('marketplace_categories', 'id')->where('is_active', true)]]);
        $seller = MarketplaceSeller::where('store_id', $store->id)->whereIn('status', ['pending', 'approved'])->firstOrFail();
        DB::transaction(function () use ($r, $store, $seller, $data) {
            $seller = MarketplaceSeller::whereKey($seller->id)->whereIn('status', ['pending', 'approved'])->lockForUpdate()->firstOrFail();
            foreach ($data['product_ids'] as $id) {
                $p = Product::where('store_id', $store->id)->lockForUpdate()->findOrFail($id);
                if (! $p->is_active || ! MarketplaceCatalogue::media($p->cover_image)) {
                    throw ValidationException::withMessages(['product_ids' => 'Submit active products with a valid image.']);
                }
                $listing = MarketplaceListing::firstOrNew(['product_id' => $p->id]);
                if ($listing->exists) {
                    abort_unless((int) $listing->store_id === (int) $store->id, 404);
                }
                $status = MarketplaceSetting::current()->require_product_approval ? 'pending' : 'approved';
                $listing->fill(['seller_id' => $seller->id, 'store_id' => $store->id, 'category_id' => $data['category_id'] ?? null, 'status' => $status, 'review_note' => null, 'reviewed_by' => null, 'reviewed_at' => null])->save();
                $this->audit($r, 'listing.submit', 'listing:'.$listing->id, ['status' => $status]);
            }
        });

        return back()->with('success', 'Product listings submitted.');
    }

    public function withdraw(Request $r, int $id)
    {
        $store = $this->store($r);
        $listing = MarketplaceListing::where('store_id', $store->id)->findOrFail($id);
        $listing->update(['status' => 'draft', 'is_featured' => false]);
        $this->audit($r, 'listing.withdraw', 'listing:'.$id, []);

        return back()->with('success', 'Product removed from the marketplace.');
    }
}
