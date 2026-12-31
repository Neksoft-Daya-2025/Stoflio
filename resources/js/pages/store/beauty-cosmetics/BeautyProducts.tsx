import React, { useRef, useState } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Search, Filter, Grid, List, Star, Heart, Sparkles } from 'lucide-react';
import BeautyProductCard from '@/components/store/beauty-cosmetics/BeautyProductCard';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';

interface Product {
  id: number;
  name: string;
  price: number;
  sale_price?: number | null;
  cover_image: string;
  category?: { id: number; name: string };
  stock: number;
  is_active: boolean;
  variants?: any;
  average_rating?: number;
  total_reviews?: number;
  rating?: number;
  reviews_count?: number;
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

interface BeautyProductsProps {
  products: Product[];
  categories: Category[];
  brands?: Brand[];
  store: any;
  storeContent?: any;
  storeSettings?: any;
  currencies?: any[];
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  customPages?: any[];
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

  return (
    <button
      onClick={() => toggleWishlist(productId)}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--primary-light)] text-[var(--primary)] transition-all duration-300 hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
    >
      <Heart className={`h-5 w-5 ${isInWishlist(productId) ? 'fill-current' : 'fill-none'}`} />
    </button>
  );
}

function ListCartButton({ product, store }: { product: Product; store: any }) {
  const { addToCart, loading } = useCart();
  const hasVariants = product.variants &&
    ((Array.isArray(product.variants) && product.variants.length > 0) ||
      (typeof product.variants === 'string' && product.variants.trim() !== '' && product.variants !== '[]'));
  const isInStock = product.stock > 0 && product.is_active !== false;

  const handleClick = async () => {
    if (!isInStock || loading) return;
    if (hasVariants) {
      router.visit(generateStoreUrl('store.product', store, { id: product.id }));
      return;
    }
    await addToCart(product as any);
  };

  return (
    <button
      onClick={handleClick}
      disabled={!isInStock || loading}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-lg transition-colors ${
        !isInStock || loading
          ? 'cursor-not-allowed bg-gray-100 text-gray-400'
          : 'bg-[var(--primary)] text-white hover:bg-[var(--primary)]'
      }`}
      aria-label={hasVariants ? 'Select options' : 'Add to cart'}
    >
      {hasVariants ? (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
      ) : (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      )}
    </button>
  );
}

export default function BeautyProducts({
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
  pagination = { current_page: 1, last_page: 1, per_page: 12, total: 0, from: 0, to: 0 }
}: BeautyProductsProps) {
  const { props } = usePage() as any;

  // State management
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState(filters.search || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(filters.category ? [filters.category] : []);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(filters.brands || []);
  const [priceRange, setPriceRange] = useState({ min: filters.min_price || 0, max: filters.max_price || 1000 });
  const [selectedRating, setSelectedRating] = useState(Number(filters.rating) || 0);
  const [availability, setAvailability] = useState(filters.availability || 'all');
  const [sortBy, setSortBy] = useState(filters.sort || 'popularity');
  const [perPage, setPerPage] = useState(filters.per_page || 12);
  const priceMinLimit = 0;
  const priceMaxLimit = 1000;
  const priceStep = 10;
  const priceRangeSpan = priceMaxLimit - priceMinLimit || 1;
  const minPercent = ((priceRange.min - priceMinLimit) / priceRangeSpan) * 100;
  const maxPercent = ((priceRange.max - priceMinLimit) / priceRangeSpan) * 100;
  const [activePriceThumb, setActivePriceThumb] = useState<'min' | 'max' | null>(null);
  const priceTrackRef = useRef<HTMLDivElement>(null);

  const getPriceFromPointer = (clientX: number) => {
    const track = priceTrackRef.current;
    if (!track) return priceMinLimit;

    const rect = track.getBoundingClientRect();
    const percent = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const rawPrice = priceMinLimit + percent * priceRangeSpan;
    return Math.min(priceMaxLimit, Math.max(priceMinLimit, Math.round(rawPrice / priceStep) * priceStep));
  };

  const updatePriceThumb = (thumb: 'min' | 'max', clientX: number) => {
    const price = getPriceFromPointer(clientX);

    setPriceRange((currentRange) => {
      if (thumb === 'min') {
        return { ...currentRange, min: Math.min(price, currentRange.max - priceStep) };
      }

      return { ...currentRange, max: Math.max(price, currentRange.min + priceStep) };
    });
  };

  const movePriceByKeyboard = (thumb: 'min' | 'max', direction: -1 | 1) => {
    setPriceRange((currentRange) => {
      if (thumb === 'min') {
        const nextMin = Math.min(currentRange.max - priceStep, Math.max(priceMinLimit, currentRange.min + direction * priceStep));
        return { ...currentRange, min: nextMin };
      }

      const nextMax = Math.max(currentRange.min + priceStep, Math.min(priceMaxLimit, currentRange.max + direction * priceStep));
      return { ...currentRange, max: nextMax };
    });
  };

  const hasProductVariants = (product: Product) => product.variants &&
    ((Array.isArray(product.variants) && product.variants.length > 0) ||
      (typeof product.variants === 'string' && product.variants.trim() !== '' && product.variants !== '[]'));

  const isProductOnSale = (product: Product) =>
    !!(product.sale_price && Number(product.sale_price) < Number(product.price));

  const getDiscountPercentage = (product: Product) =>
    isProductOnSale(product)
      ? Math.round(((Number(product.price) - Number(product.sale_price)) / Number(product.price)) * 100)
      : 0;

  // Apply filters function
  const applyFilters = () => {
    const params: Record<string, any> = {};

    if (searchQuery) params.search = searchQuery;
    if (selectedCategories.length) params.category = selectedCategories[0];
    if (selectedBrands.length) params.brands = selectedBrands.join(',');
    if (priceRange.min > 0) params.min_price = priceRange.min;
    if (priceRange.max < 1000) params.max_price = priceRange.max;
    if (selectedRating > 0) params.rating = selectedRating;
    if (availability !== 'all') params.availability = availability;
    if (sortBy !== 'popularity') params.sort = sortBy;
    if (perPage !== 12) params.per_page = perPage;

    router.visit(generateStoreUrl('store.products', store), {
      data: params,
      preserveState: true,
      preserveScroll: true
    });
  };

  // Clear filters
  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategories([]);
    setSelectedBrands([]);
    setPriceRange({ min: 0, max: 1000 });
    setSelectedRating(0);
    setAvailability('all');
    setSortBy('popularity');
    setPerPage(12);

    router.visit(generateStoreUrl('store.products', store), {
      preserveState: true,
      preserveScroll: true
    });
  };

  // Pagination
  const goToPage = (page: number) => {
    const currentParams = new URLSearchParams(window.location.search);
    const params: Record<string, any> = {};

    // Preserve existing filters
    currentParams.forEach((value, key) => {
      params[key] = value;
    });

    params.page = page;

    router.visit(generateStoreUrl('store.products', store), {
      data: params,
      preserveState: true,
      preserveScroll: true
    });
  };

  return (
    <>
      <Head title={`Products - ${store.name || 'Beauty Store'}`} />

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
        <main className="bg-white" style={{ '--primary': storeContent?.theme_colors?.primary || '#EF7B8E', '--primary-light': `${storeContent?.theme_colors?.primary || '#EF7B8E'}1a` } as React.CSSProperties}>
          {/* Breadcrumb */}
          <div className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-4">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="flex items-center text-sm">
                <Link href={generateStoreUrl('store.home', store)} className="font-medium text-gray-500 transition-colors hover:text-[var(--primary)]">Home</Link>
                <span className="mx-2 text-[var(--primary-light)]">/</span>
                <span className="font-semibold text-gray-900">Products</span>
              </div>
            </div>
          </div>

          {/* Page Header */}
          <section className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-5 lg:py-6">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <h1 className="font-serif text-4xl leading-tight text-gray-900 md:text-5xl">Beauty Products</h1>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white py-10 lg:py-14">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="flex flex-col gap-8 lg:flex-row">
            {/* Sidebar Filters */}
                <div className={`lg:w-[320px] lg:shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                  <div className="sticky top-24 rounded-2xl border border-[var(--primary-light)] bg-white p-5 shadow-sm">
                    <div className="mb-6 flex items-center justify-between border-b border-[var(--primary-light)] pb-4">
                      <h3 className="flex items-center font-serif text-2xl font-medium text-gray-900">
                        <Filter className="mr-2 h-4 w-4 text-[var(--primary)]" />
                        Filters
                      </h3>
                      <button
                        onClick={clearFilters}
                        className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--primary)] transition-colors hover:text-[var(--primary)]"
                      >
                        Clear
                      </button>
                    </div>

                {/* Search */}
                    <div className="mb-7">
                      <label className="mb-3 block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Search</label>
                  <div className="relative">
                        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--primary)]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                          placeholder="Search products"
                          className="w-full rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] py-3 pl-11 pr-4 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-[var(--primary)] focus:bg-white"
                    />
                  </div>
                </div>

                {/* Categories */}
                    <div className="mb-7">
                      <label className="mb-3 block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Categories</label>
                      <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
                    {categories.map((category) => (
                          <label key={category.id} className="flex cursor-pointer items-center rounded-lg border border-transparent px-3 py-1.5 transition-colors hover:border-[var(--primary-light)] hover:bg-[#FFFAFA]">
                        <input
                          type="checkbox"
                          checked={selectedCategories.includes(category.id.toString())}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedCategories([...selectedCategories, category.id.toString()]);
                            } else {
                              setSelectedCategories(selectedCategories.filter(id => id !== category.id.toString()));
                            }
                          }}
                              className="mr-3 h-4 w-4 rounded border-[var(--primary-light)] text-[var(--primary)] focus:ring-[var(--primary)]"
                        />
                            <span className="flex-1 text-sm font-medium text-gray-700">{category.name}</span>
                        {category.products_count && (
                              <span className="text-xs font-semibold text-[var(--primary)]">{category.products_count}</span>
                        )}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                    <div className="mb-7" data-price-filter>
                      <label className="mb-3 block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Price Range</label>
                      <div className="rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] p-4">
                        <div className="mb-5 flex items-center justify-between text-sm font-semibold text-gray-900">
                          <span>{formatCurrency(priceRange.min, storeSettings, currencies)}</span>
                          <span>{formatCurrency(priceRange.max, storeSettings, currencies)}</span>
                        </div>
                        <div
                          ref={priceTrackRef}
                          className="relative mx-1 h-10 cursor-pointer"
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
                          <div className="absolute left-0 right-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-[var(--primary-light)]" />
                          <div
                            className="absolute top-1/2 z-10 h-2 -translate-y-1/2 rounded-full bg-[var(--primary)]"
                            style={{ left: `${minPercent}%`, right: `${100 - maxPercent}%` }}
                          />
                          <button
                            type="button"
                            className={`absolute top-1/2 z-20 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] bg-white shadow-sm transition-all ${activePriceThumb === 'min' ? 'scale-110 border-[var(--primary)]' : 'border-[var(--primary)]'}`}
                            style={{ left: `${minPercent}%` }}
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
                          />
                          <button
                            type="button"
                            className={`absolute top-1/2 z-20 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] bg-white shadow-sm transition-all ${activePriceThumb === 'max' ? 'scale-110 border-[var(--primary)]' : 'border-[var(--primary)]'}`}
                            style={{ left: `${maxPercent}%` }}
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
                          />
                        </div>
                        <div className="mt-2 flex justify-between text-[11px] font-medium text-gray-400">
                          <span>{formatCurrency(priceMinLimit, storeSettings, currencies)}</span>
                          <span>{formatCurrency(priceMaxLimit, storeSettings, currencies)}</span>
                        </div>
                    </div>
                  </div>

                {/* Brands */}
                {brands.length > 0 && (
                      <div className="mb-7">
                        <label className="mb-3 block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Brands</label>
                        <div className="max-h-40 space-y-1 overflow-y-auto pr-1">
                      {brands.map((brand) => (
                            <label key={brand.id} className="flex cursor-pointer items-center rounded-lg border border-transparent px-3 py-1.5 transition-colors hover:border-[var(--primary-light)] hover:bg-[#FFFAFA]">
                          <input
                            type="checkbox"
                            checked={selectedBrands.includes(brand.id.toString())}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedBrands([...selectedBrands, brand.id.toString()]);
                              } else {
                                setSelectedBrands(selectedBrands.filter(id => id !== brand.id.toString()));
                              }
                            }}
                                className="mr-3 h-4 w-4 rounded border-[var(--primary-light)] text-[var(--primary)] focus:ring-[var(--primary)]"
                          />
                              <span className="flex-1 text-sm font-medium text-gray-700">{brand.name}</span>
                          {brand.products_count && (
                                <span className="text-xs font-semibold text-[var(--primary)]">{brand.products_count}</span>
                          )}
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Rating */}
                    <div className="mb-7">
                      <label className="mb-3 block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Customer Rating</label>
                      <div className="space-y-1">
                    {[5, 4, 3, 2, 1].map((rating) => (
                          <label key={rating} className="flex cursor-pointer items-center rounded-lg border border-transparent px-3 py-1.5 transition-colors hover:border-[var(--primary-light)] hover:bg-[#FFFAFA]">
                        <input
                          type="radio"
                          name="rating"
                          checked={selectedRating === rating}
                          onChange={() => setSelectedRating(rating)}
                              className="mr-3 h-4 w-4 text-[var(--primary)] focus:ring-[var(--primary)]"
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
                    <div className="mb-7">
                      <label className="mb-3 block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Availability</label>
                      <div className="space-y-1">
                        <label className="flex cursor-pointer items-center rounded-lg border border-transparent px-3 py-1.5 transition-colors hover:border-[var(--primary-light)] hover:bg-[#FFFAFA]">
                      <input
                        type="radio"
                        name="availability"
                        checked={availability === 'all'}
                        onChange={() => setAvailability('all')}
                            className="mr-3 h-4 w-4 text-[var(--primary)] focus:ring-[var(--primary)]"
                      />
                          <span className="text-sm font-medium text-gray-700">All Products</span>
                    </label>
                        <label className="flex cursor-pointer items-center rounded-lg border border-transparent px-3 py-1.5 transition-colors hover:border-[var(--primary-light)] hover:bg-[#FFFAFA]">
                      <input
                        type="radio"
                        name="availability"
                        checked={availability === 'in_stock'}
                        onChange={() => setAvailability('in_stock')}
                            className="mr-3 h-4 w-4 text-[var(--primary)] focus:ring-[var(--primary)]"
                      />
                          <span className="text-sm font-medium text-gray-700">In Stock</span>
                    </label>
                        <label className="flex cursor-pointer items-center rounded-lg border border-transparent px-3 py-1.5 transition-colors hover:border-[var(--primary-light)] hover:bg-[#FFFAFA]">
                      <input
                        type="radio"
                        name="availability"
                        checked={availability === 'out_of_stock'}
                        onChange={() => setAvailability('out_of_stock')}
                            className="mr-3 h-4 w-4 text-[var(--primary)] focus:ring-[var(--primary)]"
                      />
                          <span className="text-sm font-medium text-gray-700">Out of Stock</span>
                    </label>
                  </div>
                </div>

                <button
                  onClick={applyFilters}
                      className="w-full rounded-lg bg-[var(--primary)] px-6 py-3 text-sm font-bold uppercase tracking-[0.16em] text-white transition-colors duration-300 hover:bg-[var(--primary)]"
                >
                  Apply Filters
                </button>
              </div>
            </div>

            {/* Main Content */}
                <div className="min-w-0 flex-1">
              {/* Toolbar */}
                  <div className="mb-8 rounded-2xl border border-[var(--primary-light)] bg-white p-4 shadow-sm">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowFilters(!showFilters)}
                          className="flex items-center rounded-lg border border-[var(--primary-light)] px-4 py-2 text-sm font-semibold text-[var(--primary)] transition-colors hover:bg-[#FFFAFA] lg:hidden"
                    >
                      <Filter className="h-4 w-4 mr-2" />
                      Filters
                    </button>

                        <div className="flex items-center overflow-hidden rounded-lg border border-[var(--primary-light)]">
                      <button
                        onClick={() => setViewMode('grid')}
                            className={`p-3 transition-colors ${viewMode === 'grid' ? 'bg-[var(--primary)] text-white' : 'bg-white text-[var(--primary)] hover:bg-[#FFFAFA]'}`}
                      >
                        <Grid className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setViewMode('list')}
                            className={`border-l border-[var(--primary-light)] p-3 transition-colors ${viewMode === 'list' ? 'bg-[var(--primary)] text-white' : 'bg-white text-[var(--primary)] hover:bg-[#FFFAFA]'}`}
                      >
                        <List className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                    <div className="flex items-center gap-2">
                          <label className="text-xs font-bold uppercase tracking-[0.16em] text-gray-400">Sort</label>
                      <select
                        value={sortBy}
                        onChange={(e) => {
                          setSortBy(e.target.value);
                          // Auto-apply when sort changes
                          const params: Record<string, any> = {};
                          if (searchQuery) params.search = searchQuery;
                          if (selectedCategories.length) params.category = selectedCategories[0];
                          if (selectedBrands.length) params.brands = selectedBrands.join(',');
                          if (priceRange.min > 0) params.min_price = priceRange.min;
                          if (priceRange.max < 1000) params.max_price = priceRange.max;
                          if (selectedRating > 0) params.rating = selectedRating;
                          if (availability !== 'all') params.availability = availability;
                          params.sort = e.target.value;
                          if (perPage !== 12) params.per_page = perPage;

                          router.visit(generateStoreUrl('store.products', store), {
                            data: params,
                            preserveState: true,
                            preserveScroll: true
                          });
                        }}
                            className="rounded-lg border border-[var(--primary-light)] bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-[var(--primary)]"
                      >
                        <option value="popularity">Most Popular</option>
                        <option value="newest">New Arrivals</option>
                        <option value="price_low_high">Price: Low to High</option>
                        <option value="price_high_low">Price: High to Low</option>
                        <option value="rating">Highest Rated</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                          <label className="text-xs font-bold uppercase tracking-[0.16em] text-gray-400">Show</label>
                      <select
                        value={perPage}
                        onChange={(e) => {
                          const newPerPage = Number(e.target.value);
                          setPerPage(newPerPage);
                          // Auto-apply when per page changes
                          const params: Record<string, any> = {};
                          if (searchQuery) params.search = searchQuery;
                          if (selectedCategories.length) params.category = selectedCategories[0];
                          if (selectedBrands.length) params.brands = selectedBrands.join(',');
                          if (priceRange.min > 0) params.min_price = priceRange.min;
                          if (priceRange.max < 1000) params.max_price = priceRange.max;
                          if (selectedRating > 0) params.rating = selectedRating;
                          if (availability !== 'all') params.availability = availability;
                          if (sortBy !== 'popularity') params.sort = sortBy;
                          params.per_page = newPerPage;

                          router.visit(generateStoreUrl('store.products', store), {
                            data: params,
                            preserveState: true,
                            preserveScroll: true
                          });
                        }}
                            className="rounded-lg border border-[var(--primary-light)] bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-[var(--primary)]"
                      >
                        <option value={12}>12</option>
                        <option value={24}>24</option>
                        <option value={48}>48</option>
                      </select>
                    </div>
                  </div>
                </div>

              </div>

              <div className="mb-6 text-sm font-medium text-gray-500">
                Showing <span className="font-semibold text-gray-900">{pagination.from}-{pagination.to}</span> of <span className="font-semibold text-gray-900">{pagination.total}</span> beauty products
              </div>

              {/* Products Grid/List */}
              {products.length > 0 ? (
                <div className={viewMode === 'grid'
                  ? 'grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3'
                  : 'space-y-6'
                }>
                  {products.map((product) => {
                    const rating = Number(product.average_rating || product.rating || 0);
                    const reviewCount = product.total_reviews || product.reviews_count || 0;
                    const onSale = isProductOnSale(product);
                    const finalPrice = onSale ? Number(product.sale_price) : Number(product.price);

                    return viewMode === 'list' ? (
                      <div key={product.id} className="group overflow-hidden rounded-2xl border border-[var(--primary-light)] bg-white shadow-sm transition-all duration-300 hover:border-[var(--primary-light)] hover:shadow-lg">
                        <div className="grid gap-0 md:grid-cols-[190px_minmax(0,1fr)_220px]">
                          <Link
                            href={generateStoreUrl('store.product', store, { id: product.id })}
                            className="relative flex min-h-[220px] items-center justify-center bg-stone-50 p-5 md:min-h-full"
                          >
                            <img
                              src={getImageUrl(product.cover_image) || `https://placehold.co/420x520/fdf2f8/e11d48?text=${encodeURIComponent(product.name)}`}
                              alt={product.name}
                              className="h-full max-h-56 w-full object-contain transition-transform duration-700 group-hover:scale-105"
                            />
                            {onSale && (
                              <span className="absolute left-4 top-4 rounded-md bg-[var(--primary)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white">
                                -{getDiscountPercentage(product)}%
                              </span>
                            )}
                          </Link>

                          <div className="flex min-w-0 flex-col justify-between border-y border-[var(--primary-light)] p-5 md:border-y-0 md:border-r">
                            <div>
                              <div className="mb-3 flex flex-wrap items-center gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
                                  {product.category?.name || 'Beauty'}
                                </span>
                                {hasProductVariants(product) && (
                                  <span className="rounded-md border border-[var(--primary-light)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--primary)]">
                                    Options
                                  </span>
                                )}
                              </div>
                              <Link href={generateStoreUrl('store.product', store, { id: product.id })}>
                                <h3 className="font-serif text-2xl font-medium leading-tight text-gray-900 transition-colors hover:text-[var(--primary)]">
                                  {product.name}
                                </h3>
                              </Link>
                              {reviewCount > 0 && (
                                <div className="mt-4 flex flex-wrap items-center gap-2">
                                  <div className="flex">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <Star key={star} className={`h-4 w-4 ${star <= Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                                    ))}
                                  </div>
                                  <span className="text-sm font-medium text-gray-500">{rating.toFixed(1)} · {reviewCount} reviews</span>
                                </div>
                              )}
                            </div>
                            <div className="mt-6 flex items-center text-sm font-semibold">
                              {product.stock > 0 ? (
                                <span className="text-emerald-600">In stock</span>
                              ) : (
                                <span className="text-gray-400">Out of stock</span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col justify-between gap-5 p-5">
                            <div className="text-left md:text-right">
                              <div className="flex items-baseline gap-2 md:justify-end">
                                <span className="text-2xl font-bold text-[var(--primary)]">{formatCurrency(finalPrice, storeSettings, currencies)}</span>
                                {onSale && (
                                  <span className="text-sm font-medium text-gray-400 line-through">{formatCurrency(product.price, storeSettings, currencies)}</span>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-2 md:justify-end">
                              <ListCartButton product={product} store={store} />
                              <WishlistButton productId={product.id} />
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <BeautyProductCard
                        key={product.id}
                        product={product as any}
                        storeSettings={storeSettings}
                        currencies={currencies}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="border border-[var(--primary-light)] bg-white py-16 text-center">
                  <div className="mb-6 text-gray-500">
                    <Sparkles className="mx-auto mb-6 h-12 w-12 text-[var(--primary)]" />
                    <h3 className="mb-3 font-serif text-3xl font-medium text-gray-900">No beauty products found</h3>
                    <p className="text-gray-600">Try adjusting your filters or search terms.</p>
                  </div>
                  <button
                    onClick={clearFilters}
                    className="rounded-lg bg-[var(--primary)] px-6 py-3 text-sm font-bold uppercase tracking-[0.16em] text-white transition-colors duration-300 hover:bg-[var(--primary)]"
                  >
                    Clear all filters
                  </button>
                </div>
              )}

              {/* Pagination */}
              {pagination.last_page > 1 && (
                <div className="mt-12 flex flex-col gap-4 rounded-xl border border-[var(--primary-light)] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-sm font-medium text-gray-500">Page {pagination.current_page} of {pagination.last_page}</span>
                  <nav className="flex flex-wrap items-center justify-center gap-2 sm:justify-end">
                    <button
                      onClick={() => goToPage(pagination.current_page - 1)}
                      disabled={pagination.current_page === 1}
                      className="rounded-lg border border-[var(--primary-light)] px-4 py-2 text-sm font-semibold text-[var(--primary)] transition-colors hover:bg-[#FFFAFA] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Previous
                    </button>

                    {Array.from({ length: Math.min(5, pagination.last_page) }, (_, i) => {
                      const page = i + 1;
                      return (
                        <button
                          key={page}
                          onClick={() => goToPage(page)}
                          className={`rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${page === pagination.current_page
                            ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                            : 'border-[var(--primary-light)] text-[var(--primary)] hover:bg-[#FFFAFA]'
                            }`}
                        >
                          {page}
                        </button>
                      );
                    })}

                    <button
                      onClick={() => goToPage(pagination.current_page + 1)}
                      disabled={pagination.current_page === pagination.last_page}
                      className="rounded-lg border border-[var(--primary-light)] px-4 py-2 text-sm font-semibold text-[var(--primary)] transition-colors hover:bg-[#FFFAFA] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                    </button>
                  </nav>
                </div>
              )}
            </div>
          </div>
            </div>
          </section>
        </main>
      </StoreLayout>
    </>
  );
}
