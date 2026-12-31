import React, { useState, useMemo } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Search, Filter, Grid, List, Star, Heart, Baby, Gift, Users, Award, Eye } from 'lucide-react';
import BabyKidsProductCard from '@/components/store/baby-kids/BabyKidsProductCard';
import AddToCartButton from '@/components/store/AddToCartButton';
import { useWishlist } from '@/contexts/WishlistContext';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';

interface Product {
  id: number;
  name: string;
  slug: string;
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
  rating?: number;
  total_reviews?: number;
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

interface BabyKidsProductsProps {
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

function WishlistButton({ productId }: { productId: number }) {
  const { toggleWishlist, isInWishlist, loading } = useWishlist();
  const inWishlist = isInWishlist(productId);

  return (
    <button
      onClick={async (e) => { e.preventDefault(); e.stopPropagation(); await toggleWishlist(productId); }}
      disabled={loading}
      className={`w-11 h-11 flex-shrink-0 rounded-2xl flex items-center justify-center transition-all duration-300 ${
        inWishlist
          ? 'bg-[#917EAD] text-white border-2 border-[#917EAD]'
          : 'bg-white text-[#917EAD] border-2 border-[#EAE4F2] hover:border-[#917EAD] hover:bg-[#EFECF3]'
      }`}
    >
      <Heart className={`w-4 h-4 ${inWishlist ? 'fill-current' : ''}`} />
    </button>
  );
}

export default function BabyKidsProducts({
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
}: BabyKidsProductsProps) {
  const { props } = usePage();
  const storeSlug = (props as any).store?.slug || 'baby-kids-store';
  const primaryColor = storeContent?.theme_colors?.primary || '#917EAD';

  const highestProductPrice = useMemo(() => {
    return products.reduce((highest, product) => {
      const regularPrice = Number(product.price || 0);
      const salePrice = Number(product.sale_price || 0);
      return Math.max(highest, regularPrice, salePrice);
    }, 0);
  }, [products]);

  const priceLimit = Math.max(1000, Math.ceil(highestProductPrice / 100) * 100);
  const priceStep = 10;

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState(filters.search || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(filters.category ? [filters.category] : []);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(filters.brands || []);
  const [priceRange, setPriceRange] = useState({
    min: Number(filters.min_price || 0),
    max: Number(filters.max_price || priceLimit)
  });
  const [selectedRating, setSelectedRating] = useState(Number(filters.rating) || 0);
  const [availability, setAvailability] = useState(filters.availability || 'all');
  const [sortBy, setSortBy] = useState(filters.sort || 'popularity');
  const [perPage, setPerPage] = useState(filters.per_page || 12);

  const priceMinPercent = Math.min(100, Math.max(0, (priceRange.min / priceLimit) * 100));
  const priceMaxPercent = Math.min(100, Math.max(0, (priceRange.max / priceLimit) * 100));

  const applyFilters = () => {
    const params: Record<string, any> = {};

    if (searchQuery) params.search = searchQuery;
    if (selectedCategories.length) params.category = selectedCategories[0];
    if (selectedBrands.length) params.brands = selectedBrands.join(',');
    if (priceRange.min > 0) params.min_price = priceRange.min;
    if (priceRange.max < priceLimit) params.max_price = priceRange.max;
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

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategories([]);
    setSelectedBrands([]);
    setPriceRange({ min: 0, max: priceLimit });
    setSelectedRating(0);
    setAvailability('all');
    setSortBy('popularity');
    setPerPage(12);

    router.visit(generateStoreUrl('store.products', store), {
      preserveState: true,
      preserveScroll: true
    });
  };

  const goToPage = (page: number) => {
    const currentParams = new URLSearchParams(window.location.search);
    const params: Record<string, any> = {};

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
      <Head title={`Baby & Kids Collection - ${store.name || 'Baby Store'}`} />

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
        <div style={{ '--primary': primaryColor } as React.CSSProperties}>
        {/* Breadcrumb Section */}
        <section className="bg-[#EFECF3] border-b border-[#EAE4F2]">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-3">
            <nav className="flex items-center gap-2.5 text-sm" aria-label="Breadcrumb">
              <Link 
                href={generateStoreUrl('store.home', store)} 
                className="text-[#837398] hover:text-[#917EAD] transition-colors duration-300 font-medium"
              >
                Home
              </Link>
              <svg className="w-4 h-4 text-[#917EAD]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
              </svg>
              <span className="text-[#342A45] font-bold">Products</span>
            </nav>
          </div>
        </section>

        {/* Banner Section */}
        <section className="bg-[var(--primary)] py-12 lg:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="text-center max-w-4xl mx-auto">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.1] tracking-tight mb-5">
                {storeContent?.products_title || 'Baby & Kids Collection'}
              </h1>
              {storeContent?.products_description && (
                <p className="text-base sm:text-lg text-white/80 font-medium leading-relaxed">
                  {storeContent.products_description}
                </p>
              )}
              <div className="mt-6 flex items-center justify-center gap-6 text-sm sm:text-base">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-lg">{categories.length}</span>
                  <span className="text-white/90 font-medium">Categories</span>
                </div>
                <div className="h-6 w-px bg-white/40"></div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-lg">{pagination.total}</span>
                  <span className="text-white/90 font-medium">Total Products</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="bg-white py-8">
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Sidebar Filters */}
              <div className={`lg:w-1/4 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                <div className="sticky top-28 lg:self-start">
                  <div className="bg-white rounded-3xl border-2 border-[#EAE4F2] p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-gray-800">Filter Options</h3>
                      <button
                        onClick={clearFilters}
                        className="text-sm text-[#917EAD] hover:text-[#483B5E] font-medium transition-colors"
                      >
                        Clear All
                      </button>
                    </div>

                    {/* Search */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#917EAD]" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && applyFilters()}
                          placeholder="Search baby items..."
                          className="w-full pl-10 pr-4 py-2 border-2 border-[#EAE4F2] rounded-2xl focus:outline-none focus:border-[#917EAD] transition-colors text-sm"
                        />
                      </div>
                    </div>

                    {/* Categories */}
                    <div className="mb-6">
                      <label className="block text-sm font-bold text-[#342A45] mb-3">Age Groups</label>
                      <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                        {categories.map((category) => (
                          <label key={category.id} className="flex cursor-pointer items-center gap-2 rounded-2xl bg-white px-2 py-0.5 text-sm transition-colors hover:bg-[#EFECF3]">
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
                              className="mr-0 text-[#917EAD] focus:ring-[#917EAD] rounded border-[#EAE4F2]"
                            />
                            <span className="min-w-0 flex-1 truncate text-[#342A45] font-medium">{category.name}</span>
                            {category.products_count !== undefined && (
                              <span className="text-xs text-[#837398] bg-[#EFECF3] px-2 py-0.5 rounded-full flex-shrink-0 font-medium border border-[#EAE4F2]">{category.products_count}</span>
                            )}
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Price Range */}
                    <div className="mb-6" data-price-filter>
                      <label className="block text-sm font-bold text-[#342A45] mb-4">Price Range</label>
                      <div className="rounded-2xl border-2 border-[#EAE4F2] bg-white px-4 py-4">
                        <div className="mb-4 flex items-center justify-between gap-4 text-xs font-bold text-[#342A45]">
                          <div>
                            <span className="mb-1 block text-[10px] text-[#837398] font-medium uppercase tracking-wider">From</span>
                            <span className="text-sm">
                              {formatCurrency(priceRange.min as any, storeSettings as any, currencies as any)}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="mb-1 block text-[10px] text-[#837398] font-medium uppercase tracking-wider">To</span>
                            <span className="text-sm">
                              {formatCurrency(priceRange.max as any, storeSettings as any, currencies as any)}
                            </span>
                          </div>
                        </div>
                        <div className="relative h-8">
                          <div className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[#EAE4F2]" />
                          <div
                            className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[#917EAD]"
                            style={{ left: `${priceMinPercent}%`, width: `${Math.max(0, priceMaxPercent - priceMinPercent)}%` }}
                          />
                          <span
                            className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#917EAD] bg-white shadow-[0_0_0_4px_rgba(90,139,156,0.25)]"
                            style={{ left: `${priceMinPercent}%` }}
                          />
                          <span
                            className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#917EAD] bg-white shadow-[0_0_0_4px_rgba(90,139,156,0.25)]"
                            style={{ left: `${priceMaxPercent}%` }}
                          />
                          <input
                            type="range"
                            min={0}
                            max={priceLimit}
                            step={priceStep}
                            value={priceRange.min}
                            onChange={(e) => {
                              const value = Math.min(Number(e.target.value), priceRange.max - priceStep);
                              setPriceRange({ ...priceRange, min: Math.max(0, value) });
                            }}
                            className={`absolute inset-x-0 top-1/2 h-8 w-full -translate-y-1/2 cursor-pointer appearance-none bg-transparent opacity-0 pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-transparent [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:rounded-full [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:bg-transparent [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:rounded-full [&::-webkit-slider-runnable-track]:h-px [&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:h-px [&::-moz-range-track]:bg-transparent ${priceMinPercent > 90 ? 'z-30' : 'z-20'}`}
                          />
                          <input
                            type="range"
                            min={0}
                            max={priceLimit}
                            step={priceStep}
                            value={priceRange.max}
                            onChange={(e) => {
                              const value = Math.max(Number(e.target.value), priceRange.min + priceStep);
                              setPriceRange({ ...priceRange, max: Math.min(priceLimit, value) });
                            }}
                            className="absolute inset-x-0 top-1/2 z-20 h-8 w-full -translate-y-1/2 cursor-pointer appearance-none bg-transparent opacity-0 pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-transparent [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:rounded-full [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:bg-transparent [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:rounded-full [&::-webkit-slider-runnable-track]:h-px [&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:h-px [&::-moz-range-track]:bg-transparent"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Brands */}
                    {brands.length > 0 && (
                      <div className="mb-6">
                        <label className="block text-sm font-bold text-[#342A45] mb-3">Brands</label>
                        <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                          {brands.map((brand) => (
                            <label key={brand.id} className="flex cursor-pointer items-center gap-2 rounded-2xl bg-white px-2 py-1.5 text-sm transition-colors hover:bg-[#EFECF3]">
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
                                className="mr-0 text-[#917EAD] focus:ring-[#917EAD] rounded border-[#EAE4F2]"
                              />
                              <span className="min-w-0 flex-1 truncate text-[#342A45] font-medium">{brand.name}</span>
                              {brand.products_count !== undefined && (
                                <span className="text-xs text-[#837398] bg-[#EFECF3] px-2 py-0.5 rounded-full flex-shrink-0 font-medium border border-[#EAE4F2]">{brand.products_count}</span>
                              )}
                            </label>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Rating */}
                    <div className="mb-6">
                      <label className="block text-sm font-bold text-[#342A45] mb-3">Rating</label>
                      <div className="space-y-1">
                        {[5, 4, 3, 2, 1].map((rating) => (
                          <label key={rating} className="flex cursor-pointer items-center gap-2 rounded-2xl bg-white px-2 py-0.5 transition-colors hover:bg-[#EFECF3]">
                            <input
                              type="radio"
                              name="rating"
                              checked={selectedRating === rating}
                              onChange={() => setSelectedRating(rating)}
                              className="mr-0 text-[#917EAD] focus:ring-[#917EAD] border-[#EAE4F2]"
                            />
                            <span className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-4 w-4 ${star <= rating ? 'text-[#F5A623] fill-[#F5A623]' : 'text-gray-200'}`}
                                />
                              ))}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Availability */}
                    <div className="mb-6">
                      <label className="block text-sm font-bold text-[#342A45] mb-3">Availability</label>
                      <div className="space-y-1">
                        <label className="flex cursor-pointer items-center gap-2 rounded-2xl bg-white px-2 py-0.5 text-sm transition-colors hover:bg-[#EFECF3]">
                          <input
                            type="radio"
                            name="availability"
                            checked={availability === 'all'}
                            onChange={() => setAvailability('all')}
                            className="mr-0 text-[#917EAD] focus:ring-[#917EAD] border-[#EAE4F2]"
                          />
                          <span className="text-[#342A45] font-medium">All Items</span>
                        </label>
                        <label className="flex cursor-pointer items-center gap-2 rounded-2xl bg-white px-2 py-0.5 text-sm transition-colors hover:bg-[#EFECF3]">
                          <input
                            type="radio"
                            name="availability"
                            checked={availability === 'in_stock'}
                            onChange={() => setAvailability('in_stock')}
                            className="mr-0 text-[#917EAD] focus:ring-[#917EAD] border-[#EAE4F2]"
                          />
                          <span className="text-[#342A45] font-medium">In Stock</span>
                        </label>
                        <label className="flex cursor-pointer items-center gap-2 rounded-2xl bg-white px-2 py-0.5 text-sm transition-colors hover:bg-[#EFECF3]">
                          <input
                            type="radio"
                            name="availability"
                            checked={availability === 'out_of_stock'}
                            onChange={() => setAvailability('out_of_stock')}
                            className="mr-0 text-[#917EAD] focus:ring-[#917EAD] border-[#EAE4F2]"
                          />
                          <span className="text-[#342A45] font-medium">Out of Stock</span>
                        </label>
                      </div>
                    </div>

                    <button
                      onClick={applyFilters}
                      className="w-full bg-[#917EAD] text-white py-3 px-6 rounded-2xl font-bold hover:bg-[#483B5E] transition-colors mt-4"
                    >
                      Apply Filters
                    </button>
                  </div>
                </div>
              </div>

              {/* Main Content */}
              <div className="lg:w-3/4">
                {/* Toolbar */}
                <div className="bg-white rounded-3xl border-2 border-[#EAE4F2] p-4 sm:p-6 mb-6 sm:mb-8">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4">

                    {/* Mobile Filters Toggle */}
                    <button
                      onClick={() => setShowFilters(!showFilters)}
                      className="lg:hidden flex items-center gap-1.5 px-3 py-2 border-2 border-[#EAE4F2] rounded-xl hover:bg-[#EFECF3] text-sm font-bold text-[#342A45]"
                    >
                      <Filter className="h-4 w-4" />
                      <span>Filters</span>
                    </button>

                    {/* View Mode Toggle */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setViewMode('grid')}
                        className={`p-2 rounded-xl ${viewMode === 'grid' ? 'bg-[#917EAD] text-white' : 'bg-[#EAE4F2] text-[#917EAD]'}`}
                      >
                        <Grid className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setViewMode('list')}
                        className={`p-2 rounded-xl ${viewMode === 'list' ? 'bg-[#917EAD] text-white' : 'bg-[#EAE4F2] text-[#917EAD]'}`}
                      >
                        <List className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Sort By */}
                    <div className="flex items-center gap-1.5 ml-auto">
                      <label className="hidden sm:block text-sm text-[#837398] font-medium whitespace-nowrap">Sort:</label>
                      <select
                        value={sortBy}
                        onChange={(e) => {
                          setSortBy(e.target.value);
                          const params: Record<string, any> = {};
                          if (searchQuery) params.search = searchQuery;
                          if (selectedCategories.length) params.category = selectedCategories[0];
                          if (selectedBrands.length) params.brands = selectedBrands.join(',');
                          if (priceRange.min > 0) params.min_price = priceRange.min;
                          if (priceRange.max < priceLimit) params.max_price = priceRange.max;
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
                        className="border-2 border-[#EAE4F2] rounded-xl px-2 py-1.5 text-sm font-medium text-[#342A45] focus:outline-none focus:border-[#917EAD] max-w-[130px] sm:max-w-none"
                      >
                        <option value="popularity">Most Popular</option>
                        <option value="newest">New Arrivals</option>
                        <option value="price_low_high">Price: Low–High</option>
                        <option value="price_high_low">Price: High–Low</option>
                        <option value="rating">Highest Rated</option>
                      </select>
                    </div>

                    {/* Per Page */}
                    <div className="flex items-center gap-1.5">
                      <label className="hidden sm:block text-sm text-[#837398] font-medium whitespace-nowrap">Show:</label>
                      <select
                        value={perPage}
                        onChange={(e) => {
                          const newPerPage = Number(e.target.value);
                          setPerPage(newPerPage);
                          const params: Record<string, any> = {};
                          if (searchQuery) params.search = searchQuery;
                          if (selectedCategories.length) params.category = selectedCategories[0];
                          if (selectedBrands.length) params.brands = selectedBrands.join(',');
                          if (priceRange.min > 0) params.min_price = priceRange.min;
                          if (priceRange.max < priceLimit) params.max_price = priceRange.max;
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
                        className="border-2 border-[#EAE4F2] rounded-xl px-2 py-1.5 text-sm font-medium text-[#342A45] focus:outline-none focus:border-[#917EAD]"
                      >
                        <option value={12}>12</option>
                        <option value={24}>24</option>
                        <option value={48}>48</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-3 text-xs sm:text-sm text-[#837398] font-medium">
                    Showing {pagination.from}–{pagination.to} of {pagination.total} adorable items
                  </div>
                </div>

                {/* Products Grid/List */}
                {products.length > 0 ? (
                  <div className={viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6'
                    : 'space-y-6'
                  }>
                    {products.map((product) => (
                      viewMode === 'list' ? (
                        <div key={product.id} className="group relative bg-white border border-[#EAE4F2] rounded-3xl overflow-hidden hover:shadow-[0_8px_32px_rgba(90,139,156,0.15)] hover:border-[#CDC4D9] transition-all duration-500">
                          <div className="flex items-stretch min-h-[140px]">

                            {/* Left — Square Thumbnail */}
                            <Link
                              href={generateStoreUrl('store.product', store, { id: product.id })}
                              className="relative w-36 sm:w-48 flex-shrink-0 overflow-hidden bg-[#EFECF3]"
                            >
                              <img
                                src={getImageUrl(product.cover_image) || `https://placehold.co/400x400/EAF1F3/5A8B9C?text=${encodeURIComponent(product.name)}`}
                                alt={product.name}
                                className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${product.stock <= 0 ? 'opacity-60 grayscale' : ''}`}
                              />
                              {/* Sale badge */}
                              {product.sale_price && parseFloat(String(product.sale_price)) > 0 && product.stock > 0 && (
                                <div className="absolute top-3 left-3 bg-[#917EAD] text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-sm">
                                  -{Math.round(((product.price - (product.sale_price as number)) / product.price) * 100)}%
                                </div>
                              )}
                              {product.stock <= 0 && (
                                <div className="absolute top-3 left-3 bg-white/90 border border-[#EAE4F2] text-[#837398] text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-sm">
                                  Sold Out
                                </div>
                              )}
                            </Link>

                            {/* Center — Product Info */}
                            <div className="flex-1 flex flex-col justify-between px-5 py-4">
                              {/* Top Section */}
                              <div className="flex flex-col gap-1">
                                <span className="text-[#837398] text-xs font-bold block">
                                  {product.category?.name || 'Baby & Kids'}
                                </span>

                                <Link href={generateStoreUrl('store.product', store, { id: product.id })}>
                                  <h3 className="text-[#342A45] text-base sm:text-lg font-extrabold leading-tight group-hover:text-[#917EAD] transition-colors duration-300 line-clamp-2">
                                    {product.name}
                                  </h3>
                                </Link>
                              </div>

                              {/* Middle Section - Options Badge */}
                              {product.variants && Array.isArray(product.variants) && product.variants.length > 0 && (
                                <div className="flex items-center">
                                  <span className="inline-block bg-white/95 border border-[#EAE4F2] text-[#917EAD] px-3 py-1 rounded-full text-[11px] font-extrabold">
                                    Options
                                  </span>
                                </div>
                              )}

                              {/* Bottom Section */}
                              <div className="flex flex-col gap-2">
                                {/* Rating */}
                                {(product.average_rating || product.rating) ? (
                                  <div className="flex items-center gap-1.5">
                                    <div className="flex items-center gap-0.5">
                                      {[1,2,3,4,5].map(s => (
                                        <Star key={s} className={`w-3 h-3 ${s <= Math.floor(Number(product.average_rating || product.rating)) ? 'text-[#F5B84B] fill-[#F5B84B]' : 'text-[#DFD8E8]'}`} />
                                      ))}
                                    </div>
                                    <span className="text-[11px] font-bold text-[#837398]">
                                      {Number(product.average_rating || product.rating || 0).toFixed(1)}
                                      {(product.total_reviews || product.reviews_count) ? ` (${product.total_reviews || product.reviews_count})` : ''}
                                    </span>
                                  </div>
                                ) : null}

                                {/* Stock dot */}
                                <div className="flex items-center gap-1.5">
                                  <span className={`w-1.5 h-1.5 rounded-full ${product.stock > 0 ? 'bg-emerald-400' : 'bg-red-400'}`}></span>
                                  <span className="text-[11px] font-semibold text-[#837398]">
                                    {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Right — Price + Actions */}
                            <div className="flex-shrink-0 flex flex-col items-center justify-between px-4 py-5 border-l border-[#EAE4F2] bg-[#EFECF3]/50 min-w-[120px] sm:min-w-[140px]">
                              {/* Price — top, centered */}
                              <div className="text-center">
                                <div className="text-[#917EAD] text-lg sm:text-xl font-black leading-none">
                                  {formatCurrency((product.sale_price && parseFloat(String(product.sale_price)) > 0 ? product.sale_price : product.price) as any, storeSettings as any, currencies as any)}
                                </div>
                                {product.sale_price && parseFloat(String(product.sale_price)) > 0 && (
                                  <div className="text-[#A99CB8] text-[11px] font-bold line-through mt-1">
                                    {formatCurrency(product.price as any, storeSettings as any, currencies as any)}
                                  </div>
                                )}
                              </div>

                              {/* Buttons — bottom, centered */}
                              <div className="flex items-center gap-2">
                                <WishlistButton productId={product.id} />
                                <AddToCartButton
                                  product={product as any}
                                  store={store}
                                  isShowOption={true}
                                  iconOnly={true}
                                  className="w-11 h-11 flex-shrink-0 rounded-2xl flex items-center justify-center transition-all duration-300 bg-[#917EAD] text-white border-2 border-[#917EAD] hover:bg-[#7A6894] hover:border-[#7A6894] disabled:bg-[#A99CB8] disabled:border-[#A99CB8] disabled:cursor-not-allowed"
                                />
                              </div>
                            </div>

                          </div>
                        </div>
                      ) : (
                        <BabyKidsProductCard
                          key={product.id}
                          product={product as any}
                          storeSettings={storeSettings}
                          currencies={currencies}
                        />
                      )
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <div className="text-gray-500 mb-6">
                      <Baby className="h-16 w-16 mx-auto mb-6 opacity-50 text-[#837398]" />
                      <h3 className="text-xl font-bold mb-3 text-gray-700">No baby items found</h3>
                      <p className="text-gray-600">Try adjusting your filters to discover more adorable items</p>
                    </div>
                    <button
                      onClick={clearFilters}
                      className="bg-[#917EAD] text-white px-6 py-3 rounded-full font-bold hover:bg-[#483B5E] transition-colors shadow-lg"
                    >
                      Clear all filters
                    </button>
                  </div>
                )}

                {/* Pagination */}
                {pagination.last_page > 1 && (
                  <div className="mt-12 flex items-center justify-center">
                    <nav className="flex items-center space-x-2">
                      <button
                        onClick={() => goToPage(pagination.current_page - 1)}
                        disabled={pagination.current_page === 1}
                        className="px-4 py-2 border-2 border-[#EAE4F2] rounded-xl text-sm hover:bg-[#EFECF3] disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>

                      {Array.from({ length: Math.min(5, pagination.last_page) }, (_, i) => {
                        const page = i + 1;
                        return (
                          <button
                            key={page}
                            onClick={() => goToPage(page)}
                            className={`px-4 py-2 border-2 rounded-xl text-sm ${page === pagination.current_page
                              ? 'bg-[#917EAD] text-white border-[#917EAD]'
                              : 'border-[#EAE4F2] hover:bg-[#EFECF3]'
                              }`}
                          >
                            {page}
                          </button>
                        );
                      })}

                      <button
                        onClick={() => goToPage(pagination.current_page + 1)}
                        disabled={pagination.current_page === pagination.last_page}
                        className="px-4 py-2 border-2 border-[#EAE4F2] rounded-xl text-sm hover:bg-[#EFECF3] disabled:opacity-50 disabled:cursor-not-allowed"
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
        </div>
      </StoreLayout>
    </>
  );
}