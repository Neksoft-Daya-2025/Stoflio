<?php

namespace App\Services;

use App\Models\MarketplaceCategory;
use App\Models\MarketplaceListing;
use App\Models\MarketplaceSeller;
use App\Models\MarketplaceSetting;
use App\Models\Product;
use App\Models\Setting;
use App\Models\StoreConfiguration;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

class MarketplaceCatalogue
{
    public static function media(?string $value): ?string
    {
        if (! $value || preg_match('~placeholder|(?:^|/)product\.png|no-image|[<>"\x00-\x20]|\.\.~i', $value)) {
            return null;
        }
        if (str_starts_with($value, '/') && ! str_starts_with($value, '//')) {
            return $value;
        }
        if (str_starts_with($value, 'https://') && filter_var($value, FILTER_VALIDATE_URL)) {
            return $value;
        }

        return ! str_contains($value, ':') ? '/storage/'.ltrim($value, '/') : null;
    }

    public function visibleSellers(): Builder
    {
        return MarketplaceSeller::where('status', 'approved')->whereHas('store', function ($q) {
            $q->where('is_active', true)->whereDoesntHave('configurations', function ($c) {
                $c->where(function ($c) {
                    $c->where('key', 'store_status')->whereIn('value', ['false', '0', 'off', 'no']);
                })
                    ->orWhere(function ($c) {
                        $c->whereIn('key', ['maintenance_mode', 'plan_disabled'])->whereIn('value', ['true', '1', 'on', 'yes']);
                    });
            });
        })->whereHas('store.user', fn ($q) => $q->where('type', 'company')->where('plan_is_active', 1)->where('is_enable_login', 1)->where('status', 'active')->where(fn ($q) => $q->whereNull('plan_expire_date')->orWhereDate('plan_expire_date', '>=', today())));
    }

    public function listings(): Builder
    {
        return MarketplaceListing::where('status', 'approved')->whereIn('seller_id', $this->visibleSellers()->select('id'))
            ->whereHas('seller', fn ($q) => $q->whereColumn('marketplace_sellers.store_id', 'marketplace_listings.store_id'))
            ->whereHas('product', fn ($q) => $q->whereColumn('products.store_id', 'marketplace_listings.store_id')->where('is_active', true)->whereNotNull('cover_image')->where('cover_image', '!=', '')->where('cover_image', 'not like', '%placeholder%')->where('cover_image', 'not like', '%product.png%'))
            ->where(fn ($q) => $q->whereNull('category_id')->orWhereHas('category', fn ($q) => $q->where('is_active', true)));
    }

    public function sellerData(MarketplaceSeller $seller): array
    {
        $store = $seller->store;
        $config = $store->relationLoaded('configurations') ? $store->configurations->pluck('value', 'key')->all() : StoreConfiguration::getConfiguration($store->id);
        $currencies = $store->getAttribute('marketplace_currencies') ?? [];

        return ['id' => $seller->id, 'slug' => $store->slug, 'name' => $store->name, 'bio' => $seller->bio, 'logo' => self::media($config['logo'] ?? null), 'url' => '/'.rawurlencode($store->slug), 'marketplace_url' => '/marketplace/stores/'.rawurlencode($store->slug), 'currency' => $currencies[$store->id] ?? MarketplaceSetting::current()->currency, 'enquiry_only' => filter_var($config['hide_prices'] ?? false, FILTER_VALIDATE_BOOLEAN)];
    }

    private function sellers(): Collection
    {
        $sellers = $this->visibleSellers()->with(['store.configurations'])->orderBy('id')->get();
        $settings = Setting::whereIn('user_id', $sellers->pluck('store.user_id'))->where('key', 'defaultCurrency')->get(['user_id', 'store_id', 'value']);
        $currency = [];
        $default = MarketplaceSetting::current()->currency;
        foreach ($sellers as $seller) {
            $row = $settings->first(fn ($x) => (int) $x->store_id === $seller->store_id && (int) $x->user_id === $seller->store->user_id) ?? $settings->first(fn ($x) => $x->store_id === null && (int) $x->user_id === $seller->store->user_id);
            $currency[$seller->store_id] = preg_match('/^[A-Z]{3}$/', (string) $row?->value) ? $row->value : $default;
        }

        return $sellers->each(fn ($seller) => $seller->store->setAttribute('marketplace_currencies', $currency));
    }

    public function page(Request $request, ?string $sellerSlug = null, bool $preview = false): array
    {
        $filters = $request->validate(['q' => 'nullable|string|max:120', 'category' => 'nullable|string|max:120', 'seller' => 'nullable|string|max:120', 'sort' => 'nullable|in:newest,featured,price_asc,price_desc', 'mode' => 'nullable|in:all,shop,enquire', 'min_price' => 'nullable|numeric|min:0|max:99999999', 'max_price' => 'nullable|numeric|min:0|max:99999999', 'currency' => 'nullable|regex:/^[A-Z]{3}$/', 'page' => 'nullable|integer|min:1|max:100000']);
        if (isset($filters['min_price'],$filters['max_price']) && $filters['min_price'] > $filters['max_price']) {
            throw ValidationException::withMessages(['max_price' => 'Maximum price must be at least the minimum.']);
        }
        $settings = MarketplaceSetting::current();
        $sellers = $this->sellers();
        $sellerMap = $sellers->keyBy('id');
        $seller = $sellerSlug ? $sellers->first(fn ($s) => $s->store->slug === $sellerSlug) : null;
        if ($sellerSlug) {
            abort_unless($seller, 404);
        }
        $sellerData = $sellers->map(fn ($s) => $this->sellerData($s));
        $query = $this->listings()->with(['product', 'category']);
        if ($seller) {
            $query->where('seller_id', $seller->id);
        }
        if (! empty($filters['q'])) {
            $query->whereHas('product', fn ($q) => $q->where('name', 'like', '%'.$filters['q'].'%'));
        }
        if (! empty($filters['seller'])) {
            $query->whereIn('seller_id', $sellers->filter(fn ($s) => $s->store->slug === $filters['seller'])->pluck('id'));
        }
        if (! empty($filters['category'])) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $filters['category']));
        }
        $mode = $filters['mode'] ?? 'all';
        if ($mode !== 'all') {
            $query->whereIn('seller_id', $sellerData->filter(fn ($s) => $s['enquiry_only'] === ($mode === 'enquire'))->pluck('id'));
        }
        $sort = $filters['sort'] ?? 'featured';
        $priceFilter = isset($filters['min_price']) || isset($filters['max_price']) || in_array($sort, ['price_asc', 'price_desc']);
        if ($priceFilter) {
            $currency = $filters['currency'] ?? $settings->currency;
            $filters['currency'] = $currency;
            $query->whereIn('seller_id', $sellerData->filter(fn ($s) => ! $s['enquiry_only'] && $s['currency'] === $currency)->pluck('id'));
            $query->whereHas('product', function ($q) use ($filters) {
                if (isset($filters['min_price'])) {
                    $q->whereRaw('COALESCE(sale_price,price) >= ?', [$filters['min_price']]);
                }if (isset($filters['max_price'])) {
                    $q->whereRaw('COALESCE(sale_price,price) <= ?', [$filters['max_price']]);
                }
            });
        } elseif (! empty($filters['currency'])) {
            $query->whereIn('seller_id', $sellerData->filter(fn ($s) => $s['currency'] === $filters['currency'])->pluck('id'));
        }
        if (in_array($sort, ['price_asc', 'price_desc'])) {
            $query->orderBy(Product::selectRaw('COALESCE(sale_price,price)')->whereColumn('products.id', 'marketplace_listings.product_id'), $sort === 'price_asc' ? 'asc' : 'desc');
        } elseif ($sort === 'featured') {
            $query->orderByDesc('is_featured');
        }
        $products = $query->latest('id')->paginate(24)->withQueryString()->through(function ($listing) use ($sellerMap) {
            $p = $listing->product;
            $s = $this->sellerData($sellerMap[$listing->seller_id]);
            $hidden = $s['enquiry_only'];

            return ['id' => $p->id, 'name' => $p->name, 'image' => self::media($p->cover_image), 'url' => '/'.rawurlencode($sellerMap[$listing->seller_id]->store->slug).'/product/'.$p->id, 'price' => $hidden ? null : $p->price, 'sale_price' => $hidden ? null : $p->sale_price, 'currency' => $s['currency'], 'in_stock' => $p->stock > 0, 'has_options' => ! empty($p->variants), 'enquiry_only' => $hidden, 'seller' => $s];
        });
        $counts = $this->listings()->selectRaw('category_id,COUNT(*) as total')->groupBy('category_id')->pluck('total', 'category_id');
        $categories = MarketplaceCategory::where('is_active', true)->orderBy('position')->orderBy('name')->get()->map(fn ($c) => ['id' => $c->id, 'name' => $c->name, 'slug' => $c->slug, 'image' => self::media($c->image), 'count' => (int) ($counts[$c->id] ?? 0)]);

        return ['marketplace' => $settings->publicData(), 'products' => $products, 'sellers' => $sellerData->values(), 'seller' => $seller ? $this->sellerData($seller) : null, 'categories' => $categories, 'filters' => (object) $filters, 'preview' => $preview, 'isHome' => ! $sellerSlug && ! $request->is('marketplace/products') && ! array_filter($filters,fn ($v,$k) => $k !== 'page' && $v !== null && $v !== '',ARRAY_FILTER_USE_BOTH) && (int) $request->input('page',1) === 1];
    }
}
