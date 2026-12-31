import AddToCartButton from '@/components/store/AddToCartButton';
import ElectronicsProductCard from '@/components/store/electronics/ElectronicsProductCard';
import { useWishlist } from '@/contexts/WishlistContext';
import StoreLayout from '@/layouts/StoreLayout';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, router } from '@inertiajs/react';
import { Eye, Filter, Grid, Heart, List, Search, Star, Zap } from 'lucide-react';
import React, { useRef, useState } from 'react';

interface Product {
    id: number;
    name: string;
    price: number;
    sale_price?: number | null;
    cover_image: string;
    category?: { id: number; name: string };
    stock: number;
    is_active: boolean;
    variants?: Array<{
        name: string;
        values: string[];
    }>;
    average_rating?: number;
    total_reviews?: number;
    rating?: number;
    reviews_count?: number;
}

interface StoreData {
    id?: number;
    name?: string;
    logo?: string;
    theme?: string;
    slug?: string;
}

interface CurrencySettings {
    defaultCurrency?: string;
    decimalFormat?: string;
    decimalSeparator?: string;
    thousandsSeparator?: string;
    currencySymbolPosition?: string;
    currencySymbolSpace?: boolean | string;
    floatNumber?: boolean | string;
}

interface Currency {
    code: string;
    symbol: string;
}

interface CustomPage {
    id: number;
    name: string;
    href: string;
}

interface Category {
    id: number;
    name: string;
    products_count?: number;
}

interface Brand {
    id: number;
    name: string;
    products_count?: number;
}

interface ElectronicsProductsProps {
    products: Product[];
    categories: Category[];
    brands?: Brand[];
    store: StoreData;
    storeContent?: Record<string, unknown>;
    storeSettings?: CurrencySettings;
    currencies?: Currency[];
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
    customPages?: CustomPage[];
    filters?: {
        search?: string;
        category?: string;
        min_price?: number;
        max_price?: number;
        brands?: string[];
        rating?: number;
        availability?: string;
        sort?: string;
        per_page?: number;
        page?: number;
    };
    pagination?: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
}

// Wishlist Button Component
function WishlistButton({ productId }: { productId: number }) {
    const { toggleWishlist, isInWishlist, loading } = useWishlist();
    const isProductInWishlist = isInWishlist(productId);

    const handleToggleWishlist = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        await toggleWishlist(productId);
    };

    return (
        <button
            onClick={handleToggleWishlist}
            disabled={loading}
            className={`group/wishlist flex h-12 w-12 items-center justify-center rounded border border-slate-200 bg-white p-0 text-[var(--primary)] transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white disabled:opacity-50`}
            aria-label={isProductInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
            <Heart
                className={`h-5 w-5 ${isProductInWishlist ? 'fill-[var(--primary)] group-hover/wishlist:fill-white' : 'fill-white group-hover/wishlist:fill-[var(--primary)]'}`}
            />
        </button>
    );
}

export default function ElectronicsProducts({
    products = [],
    categories = [],
    brands = [],
    store = {},
    storeContent = {},
    storeSettings = {},
    currencies = [],
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    customPages = [],
    filters = {},
    pagination = { current_page: 1, last_page: 1, per_page: 12, total: 0, from: 0, to: 0 },
}: ElectronicsProductsProps) {
    const primaryColor = (storeContent?.theme_colors as any)?.primary || '#3A86FF';
    const priceMinLimit = 0;
    const priceMaxLimit = Math.max(
        1000,
        Number(filters.max_price) || 0,
        ...products.map((product) => Number(product.sale_price || product.price || 0)),
    );
    const priceStep = Math.max(1, Math.round(priceMaxLimit / 100));

    // State management
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [showFilters, setShowFilters] = useState(false);
    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [selectedCategories, setSelectedCategories] = useState<string[]>(filters.category ? [filters.category] : []);
    const [selectedBrands, setSelectedBrands] = useState<string[]>(filters.brands || []);
    const [priceRange, setPriceRange] = useState({
        min: Number(filters.min_price) || priceMinLimit,
        max: Number(filters.max_price) || priceMaxLimit,
    });
    const [selectedRating, setSelectedRating] = useState(Number(filters.rating) || 0);
    const [availability, setAvailability] = useState(filters.availability || 'all');
    const [sortBy, setSortBy] = useState(filters.sort || 'popularity');
    const [perPage, setPerPage] = useState(filters.per_page || 12);
    const [activePriceThumb, setActivePriceThumb] = useState<'min' | 'max' | null>(null);
    const priceTrackRef = useRef<HTMLDivElement>(null);
    const priceRangeSpan = priceMaxLimit - priceMinLimit || 1;
    const priceMinPercent = ((priceRange.min - priceMinLimit) / priceRangeSpan) * 100;
    const priceMaxPercent = ((priceRange.max - priceMinLimit) / priceRangeSpan) * 100;

    const getPriceFromPointer = (clientX: number) => {
        const track = priceTrackRef.current;
        if (!track) return priceMinLimit;

        const rect = track.getBoundingClientRect();
        const percent = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        const rawPrice = priceMinLimit + percent * priceRangeSpan;
        const steppedPrice = Math.round(rawPrice / priceStep) * priceStep;

        return Math.min(priceMaxLimit, Math.max(priceMinLimit, steppedPrice));
    };

    const updatePriceThumb = (thumb: 'min' | 'max', clientX: number) => {
        const price = getPriceFromPointer(clientX);

        if (thumb === 'min') {
            setPriceRange((current) => ({
                ...current,
                min: Math.min(price, current.max - priceStep),
            }));
            return;
        }

        setPriceRange((current) => ({
            ...current,
            max: Math.max(price, current.min + priceStep),
        }));
    };

    const movePriceByKeyboard = (thumb: 'min' | 'max', direction: -1 | 1) => {
        setPriceRange((current) => {
            if (thumb === 'min') {
                return {
                    ...current,
                    min: Math.min(Math.max(priceMinLimit, current.min + direction * priceStep), current.max - priceStep),
                };
            }

            return {
                ...current,
                max: Math.max(Math.min(priceMaxLimit, current.max + direction * priceStep), current.min + priceStep),
            };
        });
    };

    // Apply filters function
    const applyFilters = () => {
        const params: Record<string, number | string> = {};

        if (searchQuery) params.search = searchQuery;
        if (selectedCategories.length) params.category = selectedCategories[0];
        if (selectedBrands.length) params.brands = selectedBrands.join(',');
        if (priceRange.min > priceMinLimit) params.min_price = priceRange.min;
        if (priceRange.max < priceMaxLimit) params.max_price = priceRange.max;
        if (selectedRating > 0) params.rating = selectedRating;
        if (availability !== 'all') params.availability = availability;
        if (sortBy !== 'popularity') params.sort = sortBy;
        if (perPage !== 12) params.per_page = perPage;

        router.visit(generateStoreUrl('store.products', store), {
            data: params,
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Clear filters
    const clearFilters = () => {
        setSearchQuery('');
        setSelectedCategories([]);
        setSelectedBrands([]);
        setPriceRange({ min: priceMinLimit, max: priceMaxLimit });
        setSelectedRating(0);
        setAvailability('all');
        setSortBy('popularity');
        setPerPage(12);

        router.visit(generateStoreUrl('store.products', store), {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Pagination
    const goToPage = (page: number) => {
        const currentParams = new URLSearchParams(window.location.search);
        const params: Record<string, number | string> = {};

        // Preserve existing filters
        currentParams.forEach((value, key) => {
            params[key] = value;
        });

        params.page = page;

        router.visit(generateStoreUrl('store.products', store), {
            data: params,
            preserveState: true,
            preserveScroll: true,
        });
    };

    const paginationStart = Math.max(1, Math.min(pagination.current_page - 2, pagination.last_page - 4));
    const paginationPages = Array.from({ length: Math.min(5, pagination.last_page) }, (_, index) => paginationStart + index);

    return (
        <div style={{ 
            '--primary': primaryColor,
            '--primary-light': `${primaryColor}1a`
        } as React.CSSProperties}>
            <Head title={`Products - ${store.name || 'Electronics Store'}`} />

            <StoreLayout
                storeName={store.name}
                logo={store.logo}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                isLoggedIn={isLoggedIn}
                customPages={customPages}
                storeContent={storeContent}
                storeId={store.id}
                theme={store.theme}
            >
                {/* Breadcrumb */}
                <div className="border-b border-slate-200 bg-slate-50 py-4">
                    <div className="container mx-auto px-4">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                            <Link
                                href={generateStoreUrl('store.home', store)}
                                className="font-medium text-slate-500 transition-colors hover:text-[var(--primary)]"
                            >
                                Home
                            </Link>
                            <span className="text-slate-300">/</span>
                            <span className="font-semibold text-slate-900">Products</span>
                        </div>
                    </div>
                </div>

                {/* Page Header */}
                <div className="border-b border-slate-100 bg-slate-50 py-10 md:py-12">
                    <div className="container mx-auto px-4">
                        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                            <div className="max-w-2xl">
                                <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Electronics Collection</h1>
                                <p className="mt-3 text-sm leading-6 text-slate-500 md:text-base">
                                    Browse devices, accessories, and smart tech selected for everyday performance.
                                </p>
                            </div>
                            <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
                                <div className="border-l border-slate-200 pl-4">
                                    <span className="block text-xs font-medium text-slate-500">Products</span>
                                    <span className="mt-1 block text-xl font-bold text-slate-900">{pagination.total}</span>
                                </div>
                                <div className="border-l border-slate-200 pl-4">
                                    <span className="block text-xs font-medium text-slate-500">Categories</span>
                                    <span className="mt-1 block text-xl font-bold text-slate-900">{categories.length}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="container mx-auto px-4 py-8">
                    <div className="flex flex-col gap-8 lg:flex-row">
                        {/* Sidebar Filters */}
                        <div className={`lg:w-[30%] xl:w-1/4 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                            <div className="sticky top-24 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                                <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
                                    <div>
                                        <p className="text-xs font-semibold text-[var(--primary)]">Product filters</p>
                                        <h3 className="mt-1 flex items-center text-lg font-bold text-slate-900">
                                            <Filter className="mr-2 h-4 w-4 text-[var(--primary)]" />
                                            Refine results
                                        </h3>
                                    </div>
                                    <button
                                        onClick={clearFilters}
                                        className="rounded border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)]"
                                    >
                                        Reset
                                    </button>
                                </div>

                                {/* Search */}
                                <div className="mb-6">
                                    <label className="mb-3 block text-sm font-semibold text-slate-800">Search Products</label>
                                    <div className="relative">
                                        <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[var(--primary)]" />
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && applyFilters()}
                                            placeholder="Find electronics..."
                                            className="w-full rounded border border-slate-200 bg-slate-50 py-3 pr-4 pl-11 text-sm text-slate-700 transition-colors placeholder:text-slate-400 focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:outline-none"
                                        />
                                    </div>
                                </div>

                                {/* Categories */}
                                <div className="mb-6">
                                    <label className="mb-3 block text-sm font-semibold text-slate-800">Categories</label>
                                    <div className="max-h-44 overflow-y-auto pr-1">
                                        {categories.map((category) => (
                                            <label
                                                key={category.id}
                                                className="flex cursor-pointer items-center rounded border border-transparent px-3 py-1 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)]"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selectedCategories.includes(category.id.toString())}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setSelectedCategories([...selectedCategories, category.id.toString()]);
                                                        } else {
                                                            setSelectedCategories(selectedCategories.filter((id) => id !== category.id.toString()));
                                                        }
                                                    }}
                                                    className="mr-3 h-4 w-4 rounded border-slate-300 focus:ring-[var(--primary)]"
                                                    style={{ accentColor: 'var(--primary)' } as React.CSSProperties}
                                                />
                                                <span className="flex-1 text-sm font-medium text-slate-700">{category.name}</span>
                                                {category.products_count && (
                                                    <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500">
                                                        {category.products_count}
                                                    </span>
                                                )}
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Price Range */}
                                <div className="mb-6" data-price-filter>
                                    <label className="mb-3 block text-sm font-semibold text-slate-800">Price Range</label>
                                    <div className="rounded bg-slate-50 p-4">
                                        <div className="mb-4 flex items-center justify-between gap-4">
                                            <div>
                                                <span className="mb-1 block text-xs font-medium text-slate-400">From</span>
                                                <span className="text-sm font-bold text-slate-900">
                                                    {formatCurrency(priceRange.min, storeSettings, currencies)}
                                                </span>
                                            </div>
                                            <div className="text-right">
                                                <span className="mb-1 block text-xs font-medium text-slate-400">To</span>
                                                <span className="text-sm font-bold text-slate-900">
                                                    {formatCurrency(priceRange.max, storeSettings, currencies)}
                                                </span>
                                            </div>
                                        </div>
                                        <div
                                            ref={priceTrackRef}
                                            className="relative h-9 cursor-pointer"
                                            onPointerDown={(event) => {
                                                const price = getPriceFromPointer(event.clientX);
                                                const thumb = Math.abs(price - priceRange.min) <= Math.abs(price - priceRange.max) ? 'min' : 'max';
                                                setActivePriceThumb(thumb);
                                                updatePriceThumb(thumb, event.clientX);
                                                event.currentTarget.setPointerCapture(event.pointerId);
                                            }}
                                            onPointerMove={(event) => {
                                                if (activePriceThumb) updatePriceThumb(activePriceThumb, event.clientX);
                                            }}
                                            onPointerUp={(event) => {
                                                setActivePriceThumb(null);
                                                event.currentTarget.releasePointerCapture(event.pointerId);
                                            }}
                                            onPointerCancel={() => setActivePriceThumb(null)}
                                        >
                                            <div className="absolute top-1/2 right-0 left-0 h-1.5 -translate-y-1/2 rounded-full bg-slate-200"></div>
                                            <div
                                                className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[var(--primary)]"
                                                style={{
                                                    left: `${priceMinPercent}%`,
                                                    right: `${100 - priceMaxPercent}%`,
                                                }}
                                            ></div>
                                            <button
                                                type="button"
                                                className={`absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-white shadow-md transition-all ${activePriceThumb === 'min' ? 'scale-110 border-[var(--primary)]' : 'border-[var(--primary)]'}`}
                                                style={{ left: `${priceMinPercent}%` }}
                                                aria-label="Minimum price"
                                                aria-valuemin={priceMinLimit}
                                                aria-valuemax={priceRange.max - priceStep}
                                                aria-valuenow={priceRange.min}
                                                onPointerDown={(event) => {
                                                    event.stopPropagation();
                                                    setActivePriceThumb('min');
                                                    event.currentTarget.setPointerCapture(event.pointerId);
                                                }}
                                                onPointerMove={(event) => {
                                                    if (activePriceThumb === 'min') updatePriceThumb('min', event.clientX);
                                                }}
                                                onPointerUp={(event) => {
                                                    setActivePriceThumb(null);
                                                    event.currentTarget.releasePointerCapture(event.pointerId);
                                                }}
                                                onKeyDown={(event) => {
                                                    if (event.key === 'ArrowLeft') movePriceByKeyboard('min', -1);
                                                    if (event.key === 'ArrowRight') movePriceByKeyboard('min', 1);
                                                }}
                                            ></button>
                                            <button
                                                type="button"
                                                className={`absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-white shadow-md transition-all ${activePriceThumb === 'max' ? 'scale-110 border-[var(--primary)]' : 'border-[var(--primary)]'}`}
                                                style={{ left: `${priceMaxPercent}%` }}
                                                aria-label="Maximum price"
                                                aria-valuemin={priceRange.min + priceStep}
                                                aria-valuemax={priceMaxLimit}
                                                aria-valuenow={priceRange.max}
                                                onPointerDown={(event) => {
                                                    event.stopPropagation();
                                                    setActivePriceThumb('max');
                                                    event.currentTarget.setPointerCapture(event.pointerId);
                                                }}
                                                onPointerMove={(event) => {
                                                    if (activePriceThumb === 'max') updatePriceThumb('max', event.clientX);
                                                }}
                                                onPointerUp={(event) => {
                                                    setActivePriceThumb(null);
                                                    event.currentTarget.releasePointerCapture(event.pointerId);
                                                }}
                                                onKeyDown={(event) => {
                                                    if (event.key === 'ArrowLeft') movePriceByKeyboard('max', -1);
                                                    if (event.key === 'ArrowRight') movePriceByKeyboard('max', 1);
                                                }}
                                            ></button>
                                        </div>
                                        <div className="mt-2 flex items-center justify-between text-xs font-medium text-slate-400">
                                            <span>{formatCurrency(priceMinLimit, storeSettings, currencies)}</span>
                                            <span>{formatCurrency(priceMaxLimit, storeSettings, currencies)}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Brands */}
                                {brands.length > 0 && (
                                    <div className="mb-6">
                                        <label className="mb-3 block text-sm font-semibold text-slate-800">Brands</label>
                                        <div className="max-h-40 space-y-2 overflow-y-auto pr-1">
                                            {brands.map((brand) => (
                                                <label
                                                    key={brand.id}
                                                    className="flex cursor-pointer items-center rounded border border-transparent px-3 py-2.5 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)]"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedBrands.includes(brand.id.toString())}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setSelectedBrands([...selectedBrands, brand.id.toString()]);
                                                            } else {
                                                                setSelectedBrands(selectedBrands.filter((id) => id !== brand.id.toString()));
                                                            }
                                                        }}
                                                        className="mr-3 rounded border-slate-300 focus:ring-[var(--primary)]"
                                                        style={{ accentColor: 'var(--primary)' } as React.CSSProperties}
                                                    />
                                                    <span className="text-sm font-medium text-slate-700">{brand.name}</span>
                                                    {brand.products_count && (
                                                        <span className="ml-auto rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500">
                                                            {brand.products_count}
                                                        </span>
                                                    )}
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Rating */}
                                <div className="mb-6">
                                    <label className="mb-3 block text-sm font-semibold text-slate-800">Customer Rating</label>
                                    <div className="">
                                        {[5, 4, 3, 2, 1].map((rating) => (
                                            <label
                                                key={rating}
                                                className="flex cursor-pointer items-center rounded border border-transparent px-3 py-1 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)]"
                                            >
                                                <input
                                                    type="radio"
                                                    name="rating"
                                                    checked={selectedRating === rating}
                                                    onChange={() => setSelectedRating(rating)}
                                                    className="mr-3 h-4 w-4 focus:ring-[var(--primary)]"
                                                    style={{ accentColor: 'var(--primary)' } as React.CSSProperties}
                                                />
                                                <div className="flex items-center">
                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                        <Star
                                                            key={star}
                                                            className={`h-4 w-4 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                                                        />
                                                    ))}
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Availability */}
                                <div className="mb-6">
                                    <label className="mb-3 block text-sm font-semibold text-slate-800">Availability</label>
                                    <div className="">
                                        <label className="flex cursor-pointer items-center rounded border border-transparent px-3 py-2.5 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)]">
                                            <input
                                                type="radio"
                                                name="availability"
                                                checked={availability === 'all'}
                                                onChange={() => setAvailability('all')}
                                                className="mr-3 focus:ring-[var(--primary)]"
                                                style={{ accentColor: 'var(--primary)' } as React.CSSProperties}
                                            />
                                            <span className="text-sm font-medium text-slate-700">All Products</span>
                                        </label>
                                        <label className="flex cursor-pointer items-center rounded border border-transparent px-3 py-2.5 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)]">
                                            <input
                                                type="radio"
                                                name="availability"
                                                checked={availability === 'in_stock'}
                                                onChange={() => setAvailability('in_stock')}
                                                className="mr-3 focus:ring-[var(--primary)]"
                                                style={{ accentColor: 'var(--primary)' } as React.CSSProperties}
                                            />
                                            <span className="text-sm font-medium text-slate-700">In Stock</span>
                                        </label>
                                        <label className="flex cursor-pointer items-center rounded border border-transparent px-3 py-2.5 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)]">
                                            <input
                                                type="radio"
                                                name="availability"
                                                checked={availability === 'out_of_stock'}
                                                onChange={() => setAvailability('out_of_stock')}
                                                className="mr-3 focus:ring-[var(--primary)]"
                                                style={{ accentColor: 'var(--primary)' } as React.CSSProperties}
                                            />
                                            <span className="text-sm font-medium text-slate-700">Out of Stock</span>
                                        </label>
                                    </div>
                                </div>

                                <button
                                    onClick={applyFilters}
                                    className="w-full rounded bg-[var(--primary)] px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90"
                                >
                                    Apply Filters
                                </button>
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="flex min-w-0 flex-col self-stretch lg:w-[70%] xl:w-3/4">
                            {/* Toolbar */}
                            <div className="mb-8 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => setShowFilters(!showFilters)}
                                            className="flex items-center rounded border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)] lg:hidden"
                                        >
                                            <Filter className="mr-2 h-4 w-4" />
                                            Filters
                                        </button>

                                        <div className="flex items-center rounded border border-slate-200 bg-slate-50 p-1">
                                            <button
                                                onClick={() => setViewMode('grid')}
                                                className={`rounded p-2 transition-colors ${viewMode === 'grid' ? 'bg-[var(--primary)] text-white' : 'text-slate-500 hover:bg-white hover:text-[var(--primary)]'}`}
                                            >
                                                <Grid className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => setViewMode('list')}
                                                className={`rounded p-2 transition-colors ${viewMode === 'list' ? 'bg-[var(--primary)] text-white' : 'text-slate-500 hover:bg-white hover:text-[var(--primary)]'}`}
                                            >
                                                <List className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                                        <div className="flex items-center gap-2">
                                            <label className="text-sm font-medium text-slate-500">Sort by:</label>
                                            <select
                                                value={sortBy}
                                                onChange={(e) => {
                                                    setSortBy(e.target.value);
                                                    // Auto-apply when sort changes
                                                    const params: Record<string, number | string> = {};
                                                    if (searchQuery) params.search = searchQuery;
                                                    if (selectedCategories.length) params.category = selectedCategories[0];
                                                    if (selectedBrands.length) params.brands = selectedBrands.join(',');
                                                    if (priceRange.min > priceMinLimit) params.min_price = priceRange.min;
                                                    if (priceRange.max < priceMaxLimit) params.max_price = priceRange.max;
                                                    if (selectedRating > 0) params.rating = selectedRating;
                                                    if (availability !== 'all') params.availability = availability;
                                                    params.sort = e.target.value;
                                                    if (perPage !== 12) params.per_page = perPage;

                                                    router.visit(generateStoreUrl('store.products', store), {
                                                        data: params,
                                                        preserveState: true,
                                                        preserveScroll: true,
                                                    });
                                                }}
                                                className="rounded border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[var(--primary)] focus:ring-2 focus:outline-none"
                                            >
                                                <option value="popularity">Popularity</option>
                                                <option value="newest">Newest</option>
                                                <option value="price_low_high">Price: Low to High</option>
                                                <option value="price_high_low">Price: High to Low</option>
                                                <option value="rating">Rating</option>
                                            </select>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <label className="text-sm font-medium text-slate-500">Show:</label>
                                            <select
                                                value={perPage}
                                                onChange={(e) => {
                                                    const newPerPage = Number(e.target.value);
                                                    setPerPage(newPerPage);
                                                    // Auto-apply when per page changes
                                                    const params: Record<string, number | string> = {};
                                                    if (searchQuery) params.search = searchQuery;
                                                    if (selectedCategories.length) params.category = selectedCategories[0];
                                                    if (selectedBrands.length) params.brands = selectedBrands.join(',');
                                                    if (priceRange.min > priceMinLimit) params.min_price = priceRange.min;
                                                    if (priceRange.max < priceMaxLimit) params.max_price = priceRange.max;
                                                    if (selectedRating > 0) params.rating = selectedRating;
                                                    if (availability !== 'all') params.availability = availability;
                                                    if (sortBy !== 'popularity') params.sort = sortBy;
                                                    params.per_page = newPerPage;

                                                    router.visit(generateStoreUrl('store.products', store), {
                                                        data: params,
                                                        preserveState: true,
                                                        preserveScroll: true,
                                                    });
                                                }}
                                                className="rounded border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[var(--primary)] focus:ring-2 focus:outline-none"
                                            >
                                                <option value={12}>12</option>
                                                <option value={24}>24</option>
                                                <option value={48}>48</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Results count */}
                                <div className="mt-4 border-t border-slate-100 pt-4 text-sm font-medium text-slate-500">
                                    Showing {pagination.from}-{pagination.to} of {pagination.total} products
                                </div>
                            </div>

                            {/* Products Grid/List */}
                            {products.length > 0 ? (
                                <div className={viewMode === 'grid' ? 'mb-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3' : 'mb-10 space-y-4'}>
                                    {products.map((product) => {
                                        const rating = product.average_rating || product.rating || 0;
                                        const reviewCount = product.total_reviews || product.reviews_count || 0;
                                        const hasVariants = product.variants && Array.isArray(product.variants) && product.variants.length > 0;
                                        const isOnSale = !!(
                                            product.sale_price && parseFloat(String(product.sale_price)) < parseFloat(String(product.price))
                                        );
                                        const discountPercentage = isOnSale
                                            ? Math.round(
                                                  ((parseFloat(String(product.price)) - parseFloat(String(product.sale_price))) /
                                                      parseFloat(String(product.price))) *
                                                      100,
                                              )
                                            : 0;

                                        return viewMode === 'list' ? (
                                            <div
                                                key={product.id}
                                                className="group rounded-lg border border-slate-200 bg-white p-4 transition-all duration-300 hover:border-[var(--primary)] hover:shadow-xl hover:shadow-slate-200/70"
                                            >
                                                <div className="flex flex-col gap-5 md:flex-row md:items-stretch">
                                                    <Link
                                                        href={generateStoreUrl('store.product', store, { id: product.id })}
                                                        className="relative flex h-52 items-center justify-center rounded bg-slate-50 p-5 md:h-auto md:w-44 md:flex-none xl:w-48"
                                                    >
                                                        <img
                                                            src={
                                                                getImageUrl(product.cover_image) ||
                                                                `https://placehold.co/420x420/f8fafc/2563eb?text=${encodeURIComponent(product.name)}`
                                                            }
                                                            alt={product.name}
                                                            className="h-full max-h-40 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                        />
                                                        {isOnSale && (
                                                            <span className="absolute top-3 left-3 inline-flex items-center rounded bg-[var(--primary)] px-2.5 py-1 text-xs font-bold text-white">
                                                                <Zap className="mr-1 h-3 w-3" />
                                                                {discountPercentage}% off
                                                            </span>
                                                        )}
                                                    </Link>

                                                    <div className="flex flex-1 flex-col justify-between gap-5">
                                                        <div>
                                                            <div className="mb-3 flex flex-wrap items-center gap-2">
                                                                <span className="rounded bg-[var(--primary-light)] px-2.5 py-1 text-xs font-semibold text-[var(--primary)]">
                                                                    {product.category?.name || 'Electronics'}
                                                                </span>
                                                                {hasVariants && (
                                                                    <span className="rounded bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white">
                                                                        Options available
                                                                    </span>
                                                                )}
                                                            </div>

                                                            <Link href={generateStoreUrl('store.product', store, { id: product.id })}>
                                                                <h3 className="text-lg leading-snug font-bold text-slate-900 transition-colors hover:text-[var(--primary)] md:text-xl">
                                                                    {product.name}
                                                                </h3>
                                                            </Link>

                                                            {(rating > 0 || reviewCount > 0) && (
                                                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                                                    <div className="flex">
                                                                        {[1, 2, 3, 4, 5].map((star) => (
                                                                            <Star
                                                                                key={star}
                                                                                className={`h-4 w-4 ${star <= Math.floor(rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                                                                            />
                                                                        ))}
                                                                    </div>
                                                                    <span className="text-xs font-semibold text-slate-500">
                                                                        {Number(rating).toFixed(1)}
                                                                    </span>
                                                                    <span className="text-xs text-slate-400">{reviewCount} reviews</span>
                                                                </div>
                                                            )}

                                                            {hasVariants && (
                                                                <div className="mt-4 flex flex-wrap gap-2">
                                                                    {product.variants?.slice(0, 2).map((variant) => (
                                                                        <span
                                                                            key={variant.name}
                                                                            className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600"
                                                                        >
                                                                            {variant.name}: {variant.values?.slice(0, 2).join(', ')}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="flex flex-col gap-4 border-t border-slate-100 pt-4 lg:flex-row lg:items-end lg:justify-between">
                                                            <div>
                                                                <div className="text-xs font-semibold text-slate-400">Price</div>
                                                                {isOnSale ? (
                                                                    <div className="mt-1 flex flex-wrap items-baseline gap-2">
                                                                        <span className="text-2xl font-extrabold text-[var(--primary)]">
                                                                            {formatCurrency(product.sale_price || 0, storeSettings, currencies)}
                                                                        </span>
                                                                        <span className="text-sm text-slate-400 line-through">
                                                                            {formatCurrency(product.price, storeSettings, currencies)}
                                                                        </span>
                                                                    </div>
                                                                ) : (
                                                                    <div className="mt-1 text-2xl font-extrabold text-slate-900">
                                                                        {formatCurrency(product.price, storeSettings, currencies)}
                                                                    </div>
                                                                )}
                                                                <div
                                                                    className={`mt-2 flex items-center text-sm font-semibold ${product.stock > 0 ? 'text-[var(--primary)]' : 'text-slate-500'}`}
                                                                >
                                                                    <span
                                                                        className={`mr-2 h-2 w-2 rounded-full ${product.stock > 0 ? 'bg-[var(--primary)]' : 'bg-slate-400'}`}
                                                                    ></span>
                                                                    {product.stock > 0 ? `${product.stock} in stock` : 'Sold out'}
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-2 lg:min-w-80 lg:justify-end">
                                                                <AddToCartButton
                                                                    product={{ ...product, sale_price: product.sale_price ?? undefined }}
                                                                    store={store}
                                                                    iconOnly
                                                                    className="h-12 w-12 rounded bg-[var(--primary)] p-0 text-white shadow-lg transition-all hover:opacity-90"
                                                                />
                                                                <WishlistButton productId={product.id} />
                                                                <Link
                                                                    href={generateStoreUrl('store.product', store, { id: product.id })}
                                                                    className="flex h-12 w-12 items-center justify-center rounded border border-slate-200 bg-white text-[var(--primary)] transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
                                                                    aria-label="View product"
                                                                >
                                                                    <Eye className="h-5 w-5" />
                                                                </Link>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <ElectronicsProductCard
                                                key={product.id}
                                                product={product}
                                                storeSettings={storeSettings}
                                                currencies={currencies}
                                            />
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex flex-1 items-center justify-center py-12 text-center">
                                    <div className="mb-4 text-gray-500">
                                        <Search className="mx-auto mb-4 h-12 w-12 opacity-50" />
                                        <h3 className="mb-2 text-lg font-medium">No products found</h3>
                                        <p>Try adjusting your filters or search terms</p>
                                    </div>
                                    <button onClick={clearFilters} className="text-[var(--primary)] hover:underline">
                                        Clear all filters
                                    </button>
                                </div>
                            )}

                            {/* Pagination */}
                            {pagination.last_page > 1 && (
                                <div className="mt-auto flex flex-col items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">
                                    <div className="text-sm font-medium text-slate-500">
                                        Page {pagination.current_page} of {pagination.last_page}
                                    </div>
                                    <nav className="flex flex-wrap items-center justify-center gap-2">
                                        <button
                                            onClick={() => goToPage(pagination.current_page - 1)}
                                            disabled={pagination.current_page === 1}
                                            className="rounded border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
                                        >
                                            Previous
                                        </button>

                                        {paginationPages.map((page) => (
                                            <button
                                                key={page}
                                                onClick={() => goToPage(page)}
                                                className={`h-10 w-10 rounded border text-sm font-semibold transition-colors ${
                                                    page === pagination.current_page
                                                        ? 'border-[var(--primary)] bg-[var(--primary)] text-white shadow-lg'
                                                        : 'border-slate-200 bg-white text-slate-600 hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)]'
                                                }`}
                                            >
                                                {page}
                                            </button>
                                        ))}

                                        <button
                                            onClick={() => goToPage(pagination.current_page + 1)}
                                            disabled={pagination.current_page === pagination.last_page}
                                            className="rounded border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
                                        >
                                            Next
                                        </button>
                                    </nav>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </StoreLayout>
        </div>
    );
}
