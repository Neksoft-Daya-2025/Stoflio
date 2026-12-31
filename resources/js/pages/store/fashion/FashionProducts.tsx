import AddToCartButton from '@/components/store/AddToCartButton';
import FashionProductCard from '@/components/store/fashion/FashionProductCard';
import { useWishlist } from '@/contexts/WishlistContext';
import StoreLayout from '@/layouts/StoreLayout';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, router } from '@inertiajs/react';
import { ChevronRight, Filter, Grid, Heart, List, Search, Star } from 'lucide-react';
import { useRef, useState } from 'react';

interface Product {
    id: number;
    name: string;
    price: number;
    sale_price?: number | null;
    cover_image: string;
    category?: { id: number; name: string };
    stock: number;
    is_active: boolean;
    variants?: VariantData;
    average_rating?: number;
    total_reviews?: number;
    rating?: number;
    reviews_count?: number;
}

type VariantData =
    | Array<{
          name: string;
          values: string[];
      }>
    | Record<string, unknown>
    | string
    | null;

interface StoreData {
    id?: number;
    name?: string;
    logo?: string | null;
    theme?: string;
    [key: string]: unknown;
}

interface StoreSettingsData {
    defaultCurrency?: string;
    decimalFormat?: string;
    decimalSeparator?: string;
    thousandsSeparator?: string;
    currencySymbolPosition?: string;
    currencySymbolSpace?: boolean | string;
    floatNumber?: boolean | string;
}

interface CurrencyData {
    code: string;
    symbol: string;
    name?: string;
}

interface CustomPageData {
    [key: string]: unknown;
}

interface CartProduct {
    id: number;
    name: string;
    price: number;
    sale_price?: number;
    cover_image: string;
    variants?: Product['variants'];
    stock: number;
    is_active: boolean;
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

interface FashionProductsProps {
    products: Product[];
    categories: Category[];
    brands?: Brand[];
    store: StoreData;
    storeContent?: Record<string, unknown>;
    storeSettings?: StoreSettingsData;
    currencies?: CurrencyData[];
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
    customPages?: CustomPageData[];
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
    const { toggleWishlist, isInWishlist } = useWishlist();
    const isProductInWishlist = isInWishlist(productId);

    return (
        <button
            onClick={(event) => {
                event.preventDefault();
                toggleWishlist(productId);
            }}
            className="group/wishlist flex h-11 w-11 items-center justify-center rounded-full border border-[#E8DDE1] bg-white text-[#4A2A33] transition-colors duration-300 hover:border-[#9A3B52] hover:bg-[#9A3B52] hover:text-white"
            title={isProductInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
            <Heart
                className={`h-5 w-5 ${
                    isProductInWishlist
                        ? 'fill-[#9A3B52] text-[#9A3B52] group-hover/wishlist:fill-white group-hover/wishlist:text-white'
                        : 'group-hover/wishlist:text-white'
                }`}
            />
        </button>
    );
}

const getCartProduct = (product: Product): CartProduct => ({
    ...product,
    sale_price: product.sale_price ?? undefined,
});

const hasProductVariants = (variants: VariantData | undefined) => {
    if (!variants) return false;

    if (typeof variants === 'string') {
        try {
            const parsedVariants = JSON.parse(variants) as VariantData;
            return hasProductVariants(parsedVariants);
        } catch {
            return variants.trim().length > 0;
        }
    }

    if (Array.isArray(variants)) {
        return variants.length > 0;
    }

    return Object.keys(variants).length > 0;
};

export default function FashionProducts({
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
}: FashionProductsProps) {
    const priceMinLimit = 0;
    const priceMaxLimit = Math.max(
        1000,
        Number(filters.max_price) || 0,
        ...products.map((product) => Number(product.sale_price || product.price || 0)),
    );
    const priceStep = Math.max(1, Math.round(priceMaxLimit / 100));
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
    const primaryColor = '#9A3B52';
    const primaryHover = '#7D2E41';
    const textDark = '#4A2A33';
    const softBg = '#FCFAF8';
    const borderSoft = '#E8DDE1';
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
        const params: Record<string, string | number> = {};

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
        const params: Record<string, string | number> = {};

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

    return (
        <>
            <Head title={`Products - ${store.name || 'Fashion Store'}`} />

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
                <div className="border-b py-4" style={{ backgroundColor: softBg, borderColor: '#F1E8EB' }}>
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center text-sm font-light">
                            <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 transition-colors hover:text-[#9A3B52]">
                                Home
                            </Link>
                            <ChevronRight className="mx-3 h-3.5 w-3.5 text-[#D8C6CD]" />
                            <span style={{ color: textDark }}>Products</span>
                        </div>
                    </div>
                </div>

                <section className="py-16 lg:py-24" style={{ backgroundColor: softBg }}>
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="mx-auto max-w-3xl text-center">
                            <div className="mb-7 flex items-center justify-center gap-4">
                                <div className="h-px w-10" style={{ backgroundColor: primaryColor }}></div>
                                <span className="text-xs font-medium" style={{ color: primaryColor }}>
                                    Season edit
                                </span>
                                <div className="h-px w-10" style={{ backgroundColor: primaryColor }}></div>
                            </div>
                            <h1 className="mb-6 text-4xl font-light tracking-tight sm:text-5xl lg:text-6xl" style={{ color: textDark }}>
                                Fashion Collection
                            </h1>
                            <p className="mx-auto max-w-2xl text-base leading-relaxed font-light text-gray-500 md:text-lg">
                                Discover refined silhouettes, elevated essentials, and statement pieces curated for effortless everyday styling.
                            </p>
                        </div>
                    </div>
                </section>

                <div className="bg-white">
                    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                        <div className="flex flex-col gap-8 lg:flex-row">
                            {/* Sidebar Filters */}
                            <div className={`lg:w-1/4 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                                <div
                                    className="sticky top-24 rounded-[2rem] border p-6 shadow-sm"
                                    style={{ backgroundColor: softBg, borderColor: '#F1E8EB' }}
                                >
                                    <div className="mb-6 border-b border-[#F1E8EB] pb-5">
                                        <h3 className="text-sm font-medium" style={{ color: textDark }}>
                                            Refine Edit
                                        </h3>
                                        <div className="mt-4 grid grid-cols-2 gap-3">
                                            <button
                                                onClick={clearFilters}
                                                className="rounded-full border border-[#E8DDE1] bg-white px-4 py-3 text-xs font-medium text-gray-500 transition-colors hover:border-[#9A3B52] hover:text-[#9A3B52]"
                                            >
                                                Clear
                                            </button>
                                            <button
                                                onClick={applyFilters}
                                                className="rounded-full px-4 py-3 text-xs font-medium text-white shadow-sm transition-colors duration-300"
                                                style={{ backgroundColor: primaryColor }}
                                                onMouseEnter={(event) => (event.currentTarget.style.backgroundColor = primaryHover)}
                                                onMouseLeave={(event) => (event.currentTarget.style.backgroundColor = primaryColor)}
                                            >
                                                Apply
                                            </button>
                                        </div>
                                    </div>

                                    {/* Search */}
                                    <div className="mb-6">
                                        <label className="mb-3 block text-xs font-medium text-gray-500">Search</label>
                                        <div className="relative">
                                            <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2" style={{ color: primaryColor }} />
                                            <input
                                                type="text"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                onKeyPress={(e) => e.key === 'Enter' && applyFilters()}
                                                placeholder="Search collection"
                                                className="w-full rounded-full border bg-white py-3 pr-4 pl-11 text-sm font-light text-[#4A2A33] placeholder:text-gray-400 focus:border-[#9A3B52] focus:outline-none"
                                                style={{ borderColor: borderSoft }}
                                            />
                                        </div>
                                    </div>

                                    {/* Categories */}
                                    <div className="mb-6">
                                        <label className="mb-4 block text-xs font-medium text-gray-500">Collections</label>
                                        <div className="max-h-44 overflow-y-auto pr-1">
                                            {categories.map((category) => (
                                                <label
                                                    key={category.id}
                                                    className="flex cursor-pointer items-center px-3 py-1 text-xs transition-colors hover:text-[#9A3B52]"
                                                    style={{ color: textDark }}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedCategories.includes(category.id.toString())}
                                                        onChange={(e) => {
                                                            setSelectedCategories(e.target.checked ? [category.id.toString()] : []);
                                                        }}
                                                        className="mr-3 rounded border-[#D8C6CD] text-[#9A3B52] focus:ring-[#9A3B52]"
                                                    />
                                                    <span>{category.name}</span>
                                                    {category.products_count && (
                                                        <span
                                                            className="ml-auto  rounded-xl !bg-white px-2.5 py-1 text-xs text-gray-500"
                                                            style={{ backgroundColor: softBg }}
                                                        >
                                                            {category.products_count}
                                                        </span>
                                                    )}
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Price Range */}
                                    <div className="mb-6" data-price-filter>
                                        <label className="mb-4 block text-xs font-medium text-gray-500">Price Range</label>
                                        <div className="rounded-2xl bg-white px-4 py-4">
                                            <div className="mb-4 flex items-center justify-between gap-4 text-xs font-medium text-gray-500">
                                                <div>
                                                    <span className="mb-1 block text-[10px] text-gray-400">From</span>
                                                    <span className="text-sm font-semibold text-[#4A2A33]">
                                                        {formatCurrency(priceRange.min, storeSettings, currencies)}
                                                    </span>
                                                </div>
                                                <div className="text-right">
                                                    <span className="mb-1 block text-[10px] text-gray-400">To</span>
                                                    <span className="text-sm font-semibold text-[#4A2A33]">
                                                        {formatCurrency(priceRange.max, storeSettings, currencies)}
                                                    </span>
                                                </div>
                                            </div>
                                            <div
                                                ref={priceTrackRef}
                                                className="relative h-9 cursor-pointer"
                                                onPointerDown={(event) => {
                                                    const price = getPriceFromPointer(event.clientX);
                                                    const thumb =
                                                        Math.abs(price - priceRange.min) <= Math.abs(price - priceRange.max) ? 'min' : 'max';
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
                                                <div className="absolute top-1/2 right-0 left-0 h-1.5 -translate-y-1/2 rounded-full bg-[#E8DDE1]"></div>
                                                <div
                                                    className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#9A3B52]"
                                                    style={{
                                                        left: `${priceMinPercent}%`,
                                                        right: `${100 - priceMaxPercent}%`,
                                                    }}
                                                ></div>
                                                <button
                                                    type="button"
                                                    className={`absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-white shadow-md transition-all ${activePriceThumb === 'min' ? 'scale-110 border-[#7D2E41]' : 'border-[#9A3B52]'}`}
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
                                                    className={`absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-white shadow-md transition-all ${activePriceThumb === 'max' ? 'scale-110 border-[#7D2E41]' : 'border-[#9A3B52]'}`}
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
                                            <div className="mt-2 flex items-center justify-between text-[10px] font-medium text-gray-400">
                                                <span>{formatCurrency(priceMinLimit, storeSettings, currencies)}</span>
                                                <span>{formatCurrency(priceMaxLimit, storeSettings, currencies)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Brands */}
                                    {brands.length > 0 && (
                                        <div className="mb-8">
                                            <label className="mb-4 block text-xs font-medium text-gray-500">Designers</label>
                                            <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
                                                {brands.map((brand) => (
                                                    <label
                                                        key={brand.id}
                                                        className="flex cursor-pointer items-center rounded-xl bg-white px-3 py-2.5 text-xs transition-colors hover:text-[#9A3B52]"
                                                        style={{ color: textDark }}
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
                                                            className="mr-3 rounded border-[#D8C6CD] text-[#9A3B52] focus:ring-[#9A3B52]"
                                                        />
                                                        <span>{brand.name}</span>
                                                        {brand.products_count && (
                                                            <span
                                                                className="ml-auto rounded-full px-2.5 py-1 text-xs text-gray-500"
                                                                style={{ backgroundColor: softBg }}
                                                            >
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
                                        <label className="mb-4 block text-xs font-medium text-gray-500">Rating</label>
                                        <div className="">
                                            {[5, 4, 3, 2, 1].map((rating) => (
                                                <label key={rating} className="flex cursor-pointer items-center px-3 py-1">
                                                    <input
                                                        type="radio"
                                                        name="rating"
                                                        checked={selectedRating === rating}
                                                        onChange={() => setSelectedRating(rating)}
                                                        className="mr-3 border-[#D8C6CD] text-[#9A3B52] focus:ring-[#9A3B52]"
                                                    />
                                                    <div className="flex items-center">
                                                        {[1, 2, 3, 4, 5].map((star) => (
                                                            <Star
                                                                key={star}
                                                                className={`h-4 w-4 ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                                                            />
                                                        ))}
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Availability */}
                                    <div className="mb-6">
                                        <label className="mb-4 block text-xs font-medium text-gray-500">Availability</label>
                                        <div className="">
                                            <label
                                                className="flex cursor-pointer items-center px-3 py-1 text-xs"
                                                style={{ color: textDark }}
                                            >
                                                <input
                                                    type="radio"
                                                    name="availability"
                                                    checked={availability === 'all'}
                                                    onChange={() => setAvailability('all')}
                                                    className="mr-3 text-[#9A3B52] focus:ring-[#9A3B52]"
                                                />
                                                <span>All Products</span>
                                            </label>
                                            <label
                                                className="flex cursor-pointer items-center px-3 py-1 text-xs"
                                                style={{ color: textDark }}
                                            >
                                                <input
                                                    type="radio"
                                                    name="availability"
                                                    checked={availability === 'in_stock'}
                                                    onChange={() => setAvailability('in_stock')}
                                                    className="mr-3 text-[#9A3B52] focus:ring-[#9A3B52]"
                                                />
                                                <span>In Stock</span>
                                            </label>
                                            <label
                                                className="flex cursor-pointer items-center px-3 py-1 text-xs"
                                                style={{ color: textDark }}
                                            >
                                                <input
                                                    type="radio"
                                                    name="availability"
                                                    checked={availability === 'out_of_stock'}
                                                    onChange={() => setAvailability('out_of_stock')}
                                                    className="mr-3 text-[#9A3B52] focus:ring-[#9A3B52]"
                                                />
                                                <span>Out of Stock</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Main Content */}
                            <div className="lg:w-3/4">
                                {/* Toolbar */}
                                <div className="mb-8 rounded-[2rem] border border-[#F1E8EB] bg-white p-5 shadow-sm">
                                    <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <button
                                                onClick={() => setShowFilters(!showFilters)}
                                                className="flex items-center rounded-full border border-[#E8DDE1] px-4 py-3 text-sm text-[#4A2A33] transition-colors hover:border-[#9A3B52] hover:text-[#9A3B52] lg:hidden"
                                            >
                                                <Filter className="mr-2 h-4 w-4" />
                                                Filters
                                            </button>

                                            <div className="flex items-center rounded-full border border-[#E8DDE1] bg-[#FCFAF8] p-1">
                                                <button
                                                    onClick={() => setViewMode('grid')}
                                                    className={`rounded-full p-3 transition-colors ${viewMode === 'grid' ? 'bg-[#9A3B52] text-white' : 'text-[#4A2A33] hover:text-[#9A3B52]'}`}
                                                    aria-label="Grid view"
                                                >
                                                    <Grid className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => setViewMode('list')}
                                                    className={`rounded-full p-3 transition-colors ${viewMode === 'list' ? 'bg-[#9A3B52] text-white' : 'text-[#4A2A33] hover:text-[#9A3B52]'}`}
                                                    aria-label="List view"
                                                >
                                                    <List className="h-4 w-4" />
                                                </button>
                                            </div>

                                            <div className="text-sm font-light text-gray-500">
                                                Showing{' '}
                                                <span className="font-medium text-[#4A2A33]">
                                                    {pagination.from}-{pagination.to}
                                                </span>{' '}
                                                of <span className="font-medium text-[#4A2A33]">{pagination.total}</span> styles
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                            <div className="flex items-center gap-2 rounded-full border border-[#E8DDE1] px-4 py-2.5">
                                                <label className="text-xs font-medium text-gray-400">Sort</label>
                                                <select
                                                    value={sortBy}
                                                    onChange={(e) => {
                                                        setSortBy(e.target.value);
                                                        // Auto-apply when sort changes
                                                        const params: Record<string, string | number> = {};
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
                                                    className="bg-transparent text-sm text-[#4A2A33] focus:outline-none"
                                                >
                                                    <option value="popularity">Popularity</option>
                                                    <option value="newest">Newest</option>
                                                    <option value="price_low_high">Price: Low to High</option>
                                                    <option value="price_high_low">Price: High to Low</option>
                                                    <option value="rating">Rating</option>
                                                </select>
                                            </div>

                                            <div className="flex items-center gap-2 rounded-full border border-[#E8DDE1] px-4 py-2.5">
                                                <label className="text-xs font-medium text-gray-400">Show</label>
                                                <select
                                                    value={perPage}
                                                    onChange={(e) => {
                                                        const newPerPage = Number(e.target.value);
                                                        setPerPage(newPerPage);
                                                        // Auto-apply when per page changes
                                                        const params: Record<string, string | number> = {};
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
                                                    className="bg-transparent text-sm text-[#4A2A33] focus:outline-none"
                                                >
                                                    <option value={12}>12</option>
                                                    <option value={24}>24</option>
                                                    <option value={48}>48</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Products Grid/List */}
                                {products.length > 0 ? (
                                    <div
                                        className={
                                            viewMode === 'grid' ? 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:gap-8 xl:grid-cols-3' : 'space-y-4'
                                        }
                                    >
                                        {products.map((product) =>
                                            viewMode === 'list' ? (
                                                <div
                                                    key={product.id}
                                                    className="group overflow-hidden rounded-[1.5rem] border border-[#F1E8EB] bg-white shadow-sm transition-all duration-500 hover:border-[#E8DDE1] hover:shadow-lg hover:shadow-rose-900/5"
                                                >
                                                    <div className="flex flex-col md:flex-row">
                                                        <Link
                                                            href={generateStoreUrl('store.product', store, { id: product.id })}
                                                            className="relative block aspect-[4/5] bg-[#FCFAF8] md:w-44 md:flex-shrink-0 lg:w-48"
                                                        >
                                                            <img
                                                                src={getImageUrl(product.cover_image)}
                                                                alt={product.name}
                                                                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                                                                onError={(event) => {
                                                                    (event.target as HTMLImageElement).src =
                                                                        `https://placehold.co/600x750/fcfaf8/9A3B52?text=${encodeURIComponent(product.name)}`;
                                                                }}
                                                            />
                                                            {product.sale_price && (
                                                                <div className="absolute top-4 left-4 rounded-full bg-[#9A3B52] px-3 py-1 text-[10px] font-medium text-white shadow-md shadow-rose-900/20">
                                                                    Sale
                                                                </div>
                                                            )}
                                                            {product.stock <= 0 && (
                                                                <div className="absolute inset-0 flex items-center justify-center bg-[#9A3B52]/10 backdrop-blur-[2px]">
                                                                    <span className="rounded-full bg-white px-4 py-1.5 text-xs font-medium text-[#4A2A33] shadow-sm">
                                                                        Out of Stock
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </Link>
                                                        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                                                            <div>
                                                                <div className="mb-2.5 flex flex-wrap items-center gap-2">
                                                                    <Link
                                                                        href={
                                                                            generateStoreUrl('store.products', store) +
                                                                            '?category=' +
                                                                            product.category?.id
                                                                        }
                                                                        className="rounded-full bg-[#FCFAF8] px-2.5 py-1 text-[10px] font-medium text-[#9A3B52] transition-colors hover:bg-[#F4EAEF]"
                                                                    >
                                                                        {product.category?.name || 'Ready-to-Wear'}
                                                                    </Link>
                                                                    <span
                                                                        className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${product.stock > 0 ? 'bg-[#FCFAF8] text-gray-500' : 'bg-[#F8EEF1] text-[#9A3B52]'}`}
                                                                    >
                                                                        {product.stock > 0 ? 'Available' : 'Sold Out'}
                                                                    </span>
                                                                    {hasProductVariants(product.variants) && (
                                                                        <span className="rounded-full border border-[#E8DDE1] bg-white px-2.5 py-1 text-[10px] font-medium text-[#4A2A33]">
                                                                            Options
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <Link href={generateStoreUrl('store.product', store, { id: product.id })}>
                                                                    <h3 className="mb-2.5 text-lg leading-tight font-light tracking-tight text-[#4A2A33] transition-colors hover:text-[#9A3B52] lg:text-xl">
                                                                        {product.name}
                                                                    </h3>
                                                                </Link>
                                                                {(product.average_rating ||
                                                                    product.rating ||
                                                                    product.total_reviews ||
                                                                    product.reviews_count) && (
                                                                    <div className="mb-2 flex items-center">
                                                                        <div className="flex">
                                                                            {[1, 2, 3, 4, 5].map((star) => {
                                                                                const rating = product.average_rating || product.rating || 0;
                                                                                return (
                                                                                    <Star
                                                                                        key={star}
                                                                                        className={`h-3.5 w-3.5 ${star <= Math.floor(Number(rating)) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`}
                                                                                    />
                                                                                );
                                                                            })}
                                                                        </div>
                                                                        <span className="ml-2 text-xs font-light text-gray-500">
                                                                            ({Number(product.average_rating || product.rating || 0).toFixed(1)})
                                                                        </span>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            <div className="mt-3 flex flex-col gap-3 border-t border-[#F1E8EB] pt-3 lg:flex-row lg:items-center lg:justify-between">
                                                                <div className="flex items-center gap-3">
                                                                    {product.sale_price ? (
                                                                        <>
                                                                            <span className="text-lg font-semibold text-[#9A3B52]">
                                                                                {formatCurrency(product.sale_price, storeSettings, currencies)}
                                                                            </span>
                                                                            <span className="text-sm text-gray-400 line-through">
                                                                                {formatCurrency(product.price, storeSettings, currencies)}
                                                                            </span>
                                                                        </>
                                                                    ) : (
                                                                        <span className="text-lg font-semibold text-[#4A2A33]">
                                                                            {formatCurrency(product.price, storeSettings, currencies)}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                                                    <AddToCartButton
                                                                        product={getCartProduct(product)}
                                                                        store={store}
                                                                        iconOnly
                                                                        className="h-11 w-11 rounded-full bg-[#9A3B52] p-0 text-white transition-colors hover:bg-[#7D2E41]"
                                                                    />
                                                                    <WishlistButton productId={product.id} />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <FashionProductCard
                                                    key={product.id}
                                                    product={product}
                                                    storeSettings={storeSettings}
                                                    currencies={currencies}
                                                />
                                            ),
                                        )}
                                    </div>
                                ) : (
                                    <div className="rounded-[2rem] border border-[#F1E8EB] bg-[#FCFAF8] px-6 py-20 text-center">
                                        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#9A3B52] shadow-sm">
                                            <Search className="h-7 w-7" />
                                        </div>
                                        <h3 className="mb-3 text-2xl font-light text-[#4A2A33]">No styles found</h3>
                                        <p className="mx-auto mb-8 max-w-md text-sm leading-relaxed font-light text-gray-500">
                                            Try adjusting your filters or search terms to discover more pieces from this edit.
                                        </p>
                                        <button
                                            onClick={clearFilters}
                                            className="rounded-full bg-[#9A3B52] px-8 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#7D2E41]"
                                        >
                                            Clear all filters
                                        </button>
                                    </div>
                                )}

                                {/* Pagination */}
                                {pagination.last_page > 1 && (
                                    <div className="mt-10 flex items-center justify-center">
                                        <nav className="flex flex-wrap items-center justify-center gap-2">
                                            <button
                                                onClick={() => goToPage(pagination.current_page - 1)}
                                                disabled={pagination.current_page === 1}
                                                className="rounded-full border border-[#E8DDE1] px-5 py-3 text-sm text-[#4A2A33] transition-colors hover:border-[#9A3B52] hover:text-[#9A3B52] disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                Previous
                                            </button>

                                            {Array.from({ length: Math.min(5, pagination.last_page) }, (_, i) => {
                                                const page = i + 1;
                                                return (
                                                    <button
                                                        key={page}
                                                        onClick={() => goToPage(page)}
                                                        className={`h-11 w-11 rounded-full border text-sm transition-colors ${
                                                            page === pagination.current_page
                                                                ? 'border-[#9A3B52] bg-[#9A3B52] text-white'
                                                                : 'border-[#E8DDE1] text-[#4A2A33] hover:border-[#9A3B52] hover:text-[#9A3B52]'
                                                        }`}
                                                    >
                                                        {page}
                                                    </button>
                                                );
                                            })}

                                            <button
                                                onClick={() => goToPage(pagination.current_page + 1)}
                                                disabled={pagination.current_page === pagination.last_page}
                                                className="rounded-full border border-[#E8DDE1] px-5 py-3 text-sm text-[#4A2A33] transition-colors hover:border-[#9A3B52] hover:text-[#9A3B52] disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                Next
                                            </button>
                                        </nav>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </StoreLayout>
        </>
    );
}
