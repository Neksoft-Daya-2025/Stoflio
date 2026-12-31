import React, { useRef, useState, useEffect } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { useStoreFavicon } from '@/hooks/use-store-favicon';
import { Search, Filter, Grid, List, ChevronDown, X, Star, Heart, ChevronRight } from 'lucide-react';
import ProductCard from '@/components/store/ProductCardFixed';
import HeritageProductCard from './heritage/HeritageProductCard';
import type { HeritageCardProduct } from './heritage/product-card-data';
import AddToCartButton from '@/components/store/AddToCartButton';
import { useWishlist } from '@/contexts/WishlistContext';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';

interface Product extends HeritageCardProduct {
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
}

interface Category {
  parent_id?: number | null;
  id: number;
  name: string;
  products_count?: number;
}

function CategoryTree({ items, selected, onSelect }: {
  items: Category[];
  selected?: string;
  onSelect: (ids: string[]) => void;
}) {
  const groups = new Map<number, Category[]>();
  for (const item of items) {
    const parent = Number(item.parent_id || 0);
    if (!groups.has(parent)) groups.set(parent, []);
    groups.get(parent)!.push(item);
  }
  // Keep ancestors checked while filtering by the most specific category.
  const parents = new Map(items.map(item => [String(item.id), String(item.parent_id || 0)]));
  const path = new Set<string>();
  let cursor = selected;
  while (cursor && parents.has(cursor) && !path.has(cursor)) {
    path.add(cursor);
    cursor = parents.get(cursor);
  }
  const renderGroup = (parent: number): React.ReactNode => (
    <ul className={parent ? "ml-3 border-l border-stone-300 pl-3" : ""}>
      {groups.get(parent)?.map(item => {
        const id = String(item.id);
        const active = path.has(id);
        return <li key={id}>
          <label className={'flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 hover:bg-black/5 ' + (active ? 'bg-[#80662314] font-semibold' : '')}>
            <input type="checkbox" className="h-4 w-4 shrink-0 accent-[#806623]" checked={active}
              onChange={() => onSelect(active ? (parent ? [String(parent)] : []) : [id])} />
            <span className="min-w-0 break-words text-sm">{item.name}</span>
            <span className="ml-auto text-xs tabular-nums text-stone-600">({item.products_count})</span>
          </label>
          {active && groups.has(Number(item.id)) && renderGroup(Number(item.id))}
        </li>;
      })}
    </ul>
  );
  return <div className="max-h-72 overflow-y-auto">{renderGroup(0)}</div>;
}

interface Brand {
  id: number;
  name: string;
  products_count?: number;
}

interface ProductListingProps {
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
    on_sale?: boolean;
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

function WishlistButton({ productId, className = 'h-10 w-10' }: { productId: number, className?: string }) {
  const { toggleWishlist, isInWishlist } = useWishlist();
  
  return (
    <button 
      onClick={(e) => {
        e.preventDefault();
        toggleWishlist(productId);
      }}
      className={`border border-gray-200 hover:bg-gray-50 flex items-center justify-center transition-colors ${className}`}
      title={isInWishlist(productId) ? "Remove from wishlist" : "Add to wishlist"}
    >
      <Heart className={`h-4 w-4 ${isInWishlist(productId) ? 'text-red-500 fill-red-500' : 'text-gray-600'}`} />
    </button>
  );
}

export default function ProductListing({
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
}: ProductListingProps) {
  useStoreFavicon();
  
  const { props } = usePage() as any;
  const storeSlug = props.store?.slug || props.theme || 'home-accessories';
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
  const [selectedCategories, setSelectedCategories] = useState<string[]>(filters.category ? [String(filters.category)] : []);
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

  const isHeritage = store.theme === 'heritage';
  useEffect(() => {
    if (!isHeritage || !showFilters) return;
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setShowFilters(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [isHeritage, showFilters]);

  // Apply filters function
  const applyFilters = () => {
    setShowFilters(false);
    const params: Record<string, any> = {};
    
    if (searchQuery) params.search = searchQuery;
    if (filters.on_sale) params.on_sale = 1;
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
      preserveScroll: true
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
    
    if (filters.category && !params.category) params.category = filters.category;
    params.page = page;
    
    router.visit(generateStoreUrl('store.products', store), {
      data: params,
      preserveState: true,
      preserveScroll: true
    });
  };

  return (
    <>
      <Head title={`Products - ${store.name || 'Store'}`} />
      
      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
        storeContent={storeContent}
        storeId={store.id}
      >
        <div className={isHeritage ? 'heritage-catalog-page' : undefined}>
        {/* Breadcrumb */}
        <div className="bg-gray-50 border-b border-gray-100 py-4">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center text-[10px] font-bold uppercase tracking-widest">
              <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 hover:text-gray-900 transition-colors">Home</Link>
              <ChevronRight className="h-3 w-3 mx-2 text-gray-300" />
              <span className="text-gray-900">Products</span>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filters */}
            {isHeritage && showFilters && <button type="button" className="catalog-filter-backdrop" aria-label="Close filters" onClick={() => setShowFilters(false)} /> }
            <div id="catalog-filters" className={`catalog-sidebar lg:w-1/4 ${showFilters ? 'block' : 'hidden lg:block'}`}>
              <div className="catalog-filter-panel bg-white border border-gray-200 p-6 sticky top-24">
                <div className="flex items-center justify-between mb-6">
                  {isHeritage && <button type="button" className="catalog-filter-close" aria-label="Close filters" onClick={() => setShowFilters(false)}><X size={20} /></button>}
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">Filters</h3>
                  <button
                    onClick={clearFilters}
                    className="text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-gray-900 transition-colors"
                  >
                    Clear All
                  </button>
                </div>

                {/* Search */}
                <div className="mb-6">
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-3">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && applyFilters()}
                      placeholder="Search products..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                    />
                  </div>
                </div>

                {/* Categories */}
                <div className="mb-6">
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-3">Categories</label>
                  {isHeritage ? <CategoryTree items={categories} selected={selectedCategories[0]} onSelect={setSelectedCategories} /> : (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {categories.map((category) => (
                      <label key={category.id} className="flex items-center">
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
                          className="mr-2 border-gray-300 text-gray-900 focus:ring-gray-900"
                        />
                        <span className="text-sm">{category.name}</span>
                        {typeof category.products_count === 'number' && (
                          <span className="ml-auto text-xs text-gray-500">({category.products_count})</span>
                        )}
                      </label>
                    ))}
                  </div>)}
                </div>

                {/* Price Range */}
                <div className="mb-6" data-price-filter>
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-3">Price Range</label>
                  <div className="bg-gray-50 p-4">
                    <div className="mb-4 flex items-center justify-between gap-4">
                      <div>
                        <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-gray-400">From</span>
                        <span className="text-sm font-bold text-gray-900">
                          {formatCurrency(priceRange.min, storeSettings, currencies)}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-gray-400">To</span>
                        <span className="text-sm font-bold text-gray-900">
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
                      <div className="absolute top-1/2 right-0 left-0 h-1 -translate-y-1/2 bg-gray-200"></div>
                      <div
                        className="absolute top-1/2 h-1 -translate-y-1/2 bg-gray-900"
                        style={{
                          left: `${priceMinPercent}%`,
                          right: `${100 - priceMaxPercent}%`,
                        }}
                      ></div>
                      <button
                        type="button"
                        className={`absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-white shadow-md transition-all ${activePriceThumb === 'min' ? 'scale-110 border-black' : 'border-gray-900'}`}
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
                        className={`absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-white shadow-md transition-all ${activePriceThumb === 'max' ? 'scale-110 border-black' : 'border-gray-900'}`}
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

                    <div className="mt-2 flex items-center justify-between text-xs font-medium text-gray-400">
                      <span>{formatCurrency(priceMinLimit, storeSettings, currencies)}</span>
                      <span>{formatCurrency(priceMaxLimit, storeSettings, currencies)}</span>
                    </div>
                  </div>
                </div>

                {/* Brands */}
                {brands.length > 0 && (
                  <div className="mb-6">
                    <label className="block text-[10px] font-bold uppercase tracking-widest mb-3">Brands</label>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {brands.map((brand) => (
                        <label key={brand.id} className="flex items-center">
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
                            className="mr-2 border-gray-300 text-gray-900 focus:ring-gray-900"
                          />
                          <span className="text-sm">{brand.name}</span>
                          {brand.products_count && (
                            <span className="ml-auto text-xs text-gray-500">({brand.products_count})</span>
                          )}
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Rating */}
                <div className="mb-6">
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-3">Rating</label>
                  <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <label key={rating} className="flex items-center">
                        <input
                          type="radio"
                          aria-label={`${rating} stars and above`}
                          name="rating"
                          checked={selectedRating === rating}
                          onChange={() => setSelectedRating(rating)}
                          className="mr-2 text-gray-900 focus:ring-gray-900"
                        />
                        <div className="flex items-center">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`h-4 w-4 ${star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                            />
                          ))}

                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Availability */}
                <div className="mb-6">
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-3">Availability</label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="availability"
                        checked={availability === 'all'}
                        onChange={() => setAvailability('all')}
                        className="mr-2 text-gray-900 focus:ring-gray-900"
                      />
                      <span className="text-sm">All Products</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="availability"
                        checked={availability === 'in_stock'}
                        onChange={() => setAvailability('in_stock')}
                        className="mr-2 text-gray-900 focus:ring-gray-900"
                      />
                      <span className="text-sm">In Stock</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="availability"
                        checked={availability === 'out_of_stock'}
                        onChange={() => setAvailability('out_of_stock')}
                        className="mr-2 text-gray-900 focus:ring-gray-900"
                      />
                      <span className="text-sm">Out of Stock</span>
                    </label>
                  </div>
                </div>

                <button
                  onClick={applyFilters}
                  className="w-full !bg-gray-900 hover:!bg-black text-white text-xs font-bold uppercase tracking-widest py-3"
                >
                  Apply Filters
                </button>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:w-3/4">
              {/* Toolbar */}
              <div className="catalog-toolbar bg-white border border-gray-200 p-6 mb-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <button
                      aria-expanded={showFilters}
                      aria-controls="catalog-filters"
                      onClick={() => setShowFilters(!showFilters)}
                      className="lg:hidden flex items-center px-3 py-2 border border-gray-200 hover:bg-gray-50"
                    >
                      <Filter className="h-4 w-4 mr-2" />
                      Filters
                    </button>
                    
                    <div className="flex items-center gap-2">
                      <button
                        aria-label="Grid view"
                        aria-pressed={viewMode === 'grid'}
                        onClick={() => setViewMode('grid')}
                        className={`p-2 ${viewMode === 'grid' ? (isHeritage ? 'catalog-view-active' : '!bg-gray-900 text-white') : 'bg-gray-100 text-gray-600'}`}
                      >
                        <Grid className="h-4 w-4" />
                      </button>
                      <button
                        aria-label="List view"
                        aria-pressed={viewMode === 'list'}
                        onClick={() => setViewMode('list')}
                        className={`p-2 ${viewMode === 'list' ? (isHeritage ? 'catalog-view-active' : '!bg-gray-900 text-white') : 'bg-gray-100 text-gray-600'}`}
                      >
                        <List className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-gray-500 whitespace-nowrap">Sort by:</label>
                      <select
                        aria-label="Sort products"
                        value={sortBy}
                        onChange={(e) => {
                          setSortBy(e.target.value);
                          // Auto-apply when sort changes
                          const params: Record<string, any> = {};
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
                            preserveScroll: true
                          });
                        }}
                        className="border border-gray-200 px-3 py-1 text-sm focus:border-gray-900 focus:ring-1 focus:ring-gray-900 max-w-full"
                      >
                        <option value="popularity">Popularity</option>
                        <option value="newest">Newest</option>
                        <option value="price_low_high">Price: Low to High</option>
                        <option value="price_high_low">Price: High to Low</option>
                        <option value="rating">Rating</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="text-xs text-gray-500 whitespace-nowrap">Show:</label>
                      <select
                        aria-label="Products per page"
                        value={perPage}
                        onChange={(e) => {
                          const newPerPage = Number(e.target.value);
                          setPerPage(newPerPage);
                          // Auto-apply when per page changes
                          const params: Record<string, any> = {};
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
                            preserveScroll: true
                          });
                        }}
                        className="border border-gray-200 px-3 py-1 text-sm focus:border-gray-900 focus:ring-1 focus:ring-gray-900 max-w-full"
                      >
                        <option value={12}>12</option>
                        <option value={24}>24</option>
                        <option value={48}>48</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Results count */}
                <div className="mt-4 text-xs text-gray-500">
                  Showing {pagination.from}-{pagination.to} of {pagination.total} products
                </div>
              </div>

              {/* Products Grid/List */}
              {products.length > 0 ? (
                <div className={store.theme === 'heritage' ? 'heritage-home ' + (viewMode === 'grid' ? 'heritage-catalog-grid' : 'heritage-catalog-list') : viewMode === 'grid' 
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' 
                  : 'space-y-4'
                }>
                  {products.map((product) => (
                    store.theme === 'heritage' ? (
                      <HeritageProductCard key={product.id} product={product} store={store} storeSettings={storeSettings} currencies={currencies} layout={viewMode} />
                    ) : viewMode === 'list' ? (
                      <div key={product.id} className="bg-white border border-gray-200 overflow-hidden hover:border-gray-300 transition-colors">
                        <div className="flex">
                          <Link href={generateStoreUrl('store.product', store, { id: product.id })} className="w-48 h-48 flex-shrink-0 border-r border-gray-200">
                            <img 
                              src={getImageUrl(product.cover_image) || `https://placehold.co/300x300?text=${encodeURIComponent(product.name)}`}
                              alt={product.name}
                              className="w-full h-full object-cover hover:scale-105 transition-transform"
                            />
                          </Link>
                          <div className="flex-1 p-6">
                            <div className="flex justify-between items-start h-full">
                              <div className="flex-1">
                                <Link href={generateStoreUrl('store.product', store, { id: product.id })}>
                                  <h3 className="text-base font-medium text-gray-900 mb-1 hover:text-gray-600 transition-colors">{product.name}</h3>
                                </Link>
                                <p className="text-xs text-gray-500 mb-2">{product.category?.name}</p>
                                {(product.total_reviews ?? 0) > 0 && (
                                  <div className="flex items-center mb-3">
                                    <div className="flex">
                                      {[1, 2, 3, 4, 5].map((star) => {
                                        const rating = product.average_rating || 0;
                                        return (
                                          <Star key={star} className={`h-4 w-4 ${star <= Math.floor(Number(rating)) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                                        );
                                      })}
                                    </div>
                                    <span className="text-sm text-gray-500 ml-2">({Number(product.average_rating || 0).toFixed(1)})</span>
                                  </div>
                                )}
                                <div className="flex items-center">
                                  {product.sale_price && parseFloat(product.sale_price as any) < parseFloat(product.price as any) ? (
                                    <>
                                      <span className="text-xl font-bold">{formatCurrency(product.sale_price, storeSettings, currencies)}</span>
                                      <span className="text-gray-500 line-through ml-2">{formatCurrency(product.price, storeSettings, currencies)}</span>
                                    </>
                                  ) : (
                                    <span className="text-xl font-bold">{formatCurrency(product.price, storeSettings, currencies)}</span>
                                  )}
                                </div>
                              </div>
                              <div className="ml-6 flex items-center justify-center flex-col sm:flex-row gap-2">
                                <AddToCartButton
                                  product={product as any}
                                  store={store}
                                  iconOnly={true}
                                  className="h-10 w-10 !bg-gray-900 hover:!bg-black text-white"
                                />
                                <WishlistButton productId={product.id} className="h-10 w-10" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <ProductCard
                        key={product.id}
                        {...product}
                        storeSettings={storeSettings}
                        currencies={currencies}
                      />
                    )
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-gray-500 mb-4">
                    <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-medium mb-2">No products found</h3>
                    <p>Try adjusting your filters or search terms</p>
                  </div>
                  <button
                    onClick={clearFilters}
                    className="text-gray-400 hover:text-gray-900 transition-colors text-[10px] font-bold uppercase tracking-widest"
                  >
                    Clear all filters
                  </button>
                </div>
              )}

              {/* Pagination */}
              {pagination.last_page > 1 && (
                <div className="mt-8 flex items-center justify-center">
                  <nav aria-label="Product pagination" className="catalog-pagination flex items-center space-x-2">
                    <button
                      onClick={() => goToPage(pagination.current_page - 1)}
                      disabled={pagination.current_page === 1}
                      className="px-3 py-2 border border-gray-200 text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    
                    {Array.from({ length: Math.min(5, pagination.last_page) }, (_, i) => {
                      const page = i + 1;
                      return (
                        <button
                          key={page}
                          aria-current={page === pagination.current_page ? 'page' : undefined}
                          onClick={() => goToPage(page)}
                          className={`px-3 py-2 border text-sm ${
                            page === pagination.current_page
                              ? (isHeritage ? 'catalog-page-current' : '!bg-gray-900 text-white border-gray-900')
                              : 'border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    })}
                    
                    <button
                      onClick={() => goToPage(pagination.current_page + 1)}
                      disabled={pagination.current_page === pagination.last_page}
                      className="px-3 py-2 border border-gray-200 text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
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
