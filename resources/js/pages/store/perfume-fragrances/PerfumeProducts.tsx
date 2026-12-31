import React, { useState } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Search, Filter, Grid, List, Star, Heart, Sparkles, Award, Users, Settings } from 'lucide-react';
import PerfumeProductCard from '@/components/store/perfume-fragrances/PerfumeProductCard';
import AddToCartButton from '@/components/store/AddToCartButton';
import { useWishlist } from '@/contexts/WishlistContext';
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

interface PerfumeProductsProps {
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
  const { toggleWishlist, isInWishlist } = useWishlist();
  return (
    <button
      onClick={() => toggleWishlist(productId)}
      className={`w-10 h-10 bg-white border rounded-sm flex items-center justify-center transition-all duration-300 ${isInWishlist(productId) ? 'text-[var(--primary)] border-[var(--primary)]' : 'text-gray-400 border-gray-200 hover:border-[var(--primary)] hover:text-[var(--primary)]'}`}
    >
      <Heart className={`w-4 h-4 ${isInWishlist(productId) ? 'fill-current' : ''}`} />
    </button>
  );
}

function WishlistTextButton({ productId }: { productId: number }) {
  const { toggleWishlist, isInWishlist, loading } = useWishlist();
  const inWishlist = isInWishlist(productId);
  return (
    <button
      onClick={() => toggleWishlist(productId)}
      disabled={loading}
      className={`flex items-center justify-center gap-2 py-3 px-4 rounded-sm border border-[var(--primary)] transition-all duration-500 text-[11px] font-bold tracking-[0.15em] uppercase whitespace-nowrap ${
        inWishlist
          ? 'bg-[var(--primary)] text-white'
          : 'bg-transparent text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white'
      } disabled:opacity-50`}
    >
      <Heart className={`w-4 h-4 shrink-0 ${inWishlist ? 'fill-current' : ''}`} />
      <span>{inWishlist ? 'Saved' : 'Wishlist'}</span>
    </button>
  );
}

export default function PerfumeProducts({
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
}: PerfumeProductsProps) {
  const { props } = usePage<any>();
  const storeSlug = props.store?.slug || (store as any).slug || 'perfume-store';
  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

  const highestProductPrice = products.length > 0 
    ? Math.max(...products.map(p => {
        let maxP = Number(p.price) || 0;
        if (p.variants) {
          try {
            const v = typeof p.variants === 'string' ? JSON.parse(p.variants) : p.variants;
            if (v && typeof v === 'object' && !Array.isArray(v)) {
              const prices = Object.values(v).map((val: any) => parseFloat(val.price)).filter((price: number) => !isNaN(price));
              if (prices.length > 0) maxP = Math.max(...prices);
            }
          } catch(e) {}
        }
        return maxP;
      }))
    : 500;
  
  const priceLimit = Math.max(100, Math.ceil(highestProductPrice / 100) * 100);
  const priceStep = 10;

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState(filters.search || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(filters.category ? [filters.category] : []);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(filters.brands || []);
  const [priceRange, setPriceRange] = useState({ min: filters.min_price || 0, max: filters.max_price || priceLimit });
  const [selectedRating, setSelectedRating] = useState(Number(filters.rating) || 0);
  const [availability, setAvailability] = useState(filters.availability || 'all');
  const [sortBy, setSortBy] = useState(filters.sort || 'popularity');
  const [perPage, setPerPage] = useState(filters.per_page || 12);

  const priceMinPercent = Math.min(100, Math.max(0, (priceRange.min / priceLimit) * 100));
  const priceMaxPercent = Math.min(100, Math.max(0, (priceRange.max / priceLimit) * 100));

  const hasFiltersApplied = searchQuery !== '' || 
    selectedCategories.length > 0 || 
    selectedBrands.length > 0 || 
    selectedRating > 0 || 
    availability !== 'all' || 
    priceRange.min > 0 || 
    priceRange.max < priceLimit;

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

  const getProductPrice = (product: any) => {
    let minPrice: number | null = parseFloat(product.price);
    let maxPrice: number | null = parseFloat(product.price);
    let minSalePrice: number | null = product.sale_price ? parseFloat(product.sale_price) : null;
    let maxSalePrice: number | null = product.sale_price ? parseFloat(product.sale_price) : null;
    let hasVariants = false;

    if (product.variants) {
      try {
        const variants = typeof product.variants === 'string' ? JSON.parse(product.variants) : product.variants;
        if (variants && typeof variants === 'object') {
          hasVariants = Array.isArray(variants) ? variants.length > 0 : Object.keys(variants).length > 0;

          if (!Array.isArray(variants) && Object.keys(variants).length > 0) {
            const prices = Object.values(variants).map((v: any) => parseFloat(v.price)).filter((p: number) => !isNaN(p));
            if (prices.length > 0) {
              minPrice = Math.min(...prices);
              maxPrice = Math.max(...prices);
              minSalePrice = null;
              maxSalePrice = null;
            }
          }
        }
      } catch (e) {
        // ignore
      }
    }

    return {
      minPrice,
      maxPrice,
      minSalePrice,
      maxSalePrice,
      hasVariants
    };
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
      <Head title={`Fragrance Collection - ${store.name || 'Perfume Store'}`} />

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
        <main className="min-h-screen bg-white" style={{ '--primary': primaryColor } as any}>
          {/* Breadcrumb */}
          <div className="border-b border-[var(--primary)]/10 bg-[#F5EDE6] py-4">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <nav className="flex items-center text-sm font-light w-full overflow-x-auto no-scrollbar">
                  <Link href={generateStoreUrl('store.home', store)} className="text-gray-600 hover:text-[var(--primary)] transition-colors shrink-0 whitespace-nowrap">Home</Link>
                  <span className="mx-2 sm:mx-3 text-gray-400 shrink-0">/</span>
                  <span className="text-[var(--primary)] font-medium">Products</span>
                </nav>
              </div>
            </div>
          </div>

          {/* Page Header */}
          <section className="bg-[var(--primary)] py-16 lg:py-20">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <div className="relative flex flex-col md:flex-row items-center justify-center gap-8 md:gap-0">
                  <h1 className="text-3xl lg:text-5xl font-serif text-[#F5EDE6] text-center">
                    Fragrance Collection
                  </h1>
                  
                  <div className="md:absolute md:right-0 flex items-end justify-center gap-8 md:pb-1">
                    <div className="border-r border-[#F5EDE6]/20 pr-8 text-center md:text-left">
                      <span className="block font-serif text-3xl leading-none text-[#F5EDE6]">
                        {pagination.total || 0}
                      </span>
                      <span className="mt-1.5 block text-xs font-medium tracking-wide text-[#F5EDE6]/65 uppercase">
                        {selectedCategories.length === 1 ? (categories.find(c => c.id.toString() === selectedCategories[0])?.name || 'Fragrances') : 'Fragrances'}
                      </span>
                    </div>
                    <div className="text-center md:text-left">
                      <span className="block font-serif text-3xl leading-none text-[#F5EDE6]">
                        {categories.length || 0}
                      </span>
                      <span className="mt-1.5 block text-xs font-medium tracking-wide text-[#F5EDE6]/65 uppercase">
                        Families
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div className="bg-white py-20 lg:py-28">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
                  {/* Sidebar Filters */}
                  <div className={`lg:w-1/4 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                    <div className="bg-[#F5EDE6] rounded-sm border border-[var(--primary)]/10 p-8 sticky top-24 space-y-8">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-serif text-xl text-[#1A1A1A]">Filters</h3>
                        {hasFiltersApplied && (
                          <button
                            onClick={clearFilters}
                            className="text-xs font-bold tracking-[0.15em] uppercase text-[var(--primary)] hover:text-[#E8825A] transition-colors"
                          >
                            Clear All ✕
                          </button>
                        )}
                      </div>

                      {/* Search */}
                      <div>
                        <label className="block text-sm font-bold tracking-[0.1em] uppercase text-[#1A1A1A] mb-4">Search Fragrances</label>
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && applyFilters()}
                            placeholder="Search perfumes..."
                            className="w-full bg-white border border-[var(--primary)]/20 rounded-sm pl-10 pr-5 py-3 text-sm font-light text-[#1A1A1A] placeholder-gray-400 focus:outline-none focus:border-[var(--primary)] transition-colors duration-300"
                          />
                        </div>
                      </div>
                      
                      <div className="w-full h-px bg-[var(--primary)]/10" />

                      {/* Categories */}
                      <div>
                        <label className="block text-sm font-bold tracking-[0.1em] uppercase text-[#1A1A1A] mb-4">Fragrance Families</label>
                        <div className="space-y-2 max-h-40 overflow-y-auto pr-2 no-scrollbar">
                          {categories.map((category) => (
                            <label key={category.id} className="flex items-center cursor-pointer group">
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
                                className="mr-3 text-[var(--primary)] focus:ring-[var(--primary)] rounded-sm border-gray-300 cursor-pointer"
                              />
                              <span className="text-sm font-light text-gray-600 group-hover:text-[var(--primary)] transition-colors">{category.name}</span>
                              {category.products_count !== undefined && (
                                <span className="ml-auto text-xs text-gray-400 group-hover:text-[var(--primary)] transition-colors">({category.products_count})</span>
                              )}
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="w-full h-px bg-[var(--primary)]/10" />

                      {/* Price Range Slider */}
                      <div data-price-filter>
                        <label className="block text-sm font-bold tracking-[0.1em] uppercase text-[#1A1A1A] mb-4">Price Range</label>
                        <div className="bg-white rounded-sm border border-[var(--primary)]/10 p-5">
                          <div className="mb-6 flex items-center justify-between gap-3">
                            <span className="bg-[#F5EDE6] px-3 py-1.5 text-sm font-medium text-[#1A1A1A] rounded-sm">
                              {formatCurrency(priceRange.min, storeSettings, currencies)}
                            </span>
                            <span className="bg-[#F5EDE6] px-3 py-1.5 text-sm font-medium text-[#1A1A1A] rounded-sm">
                              {formatCurrency(priceRange.max, storeSettings, currencies)}
                            </span>
                          </div>
                          
                          <div className="relative h-8">
                            <div className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 bg-[var(--primary)]/10 rounded-sm" />
                            <div 
                              className="absolute top-1/2 h-1 -translate-y-1/2 bg-[var(--primary)] rounded-sm"
                              style={{ left: `${priceMinPercent}%`, width: `${Math.max(0, priceMaxPercent - priceMinPercent)}%` }}
                            />
                            <span 
                              className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 border-2 border-[var(--primary)] bg-white rounded-full shadow-sm transition-transform"
                              style={{ left: `${priceMinPercent}%` }}
                            />
                            <span 
                              className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 border-2 border-[var(--primary)] bg-white rounded-full shadow-sm transition-transform"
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
                              className="absolute top-1/2 left-0 right-0 -translate-y-1/2 w-full appearance-none bg-transparent opacity-0 cursor-pointer pointer-events-auto z-[3]"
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
                              className="absolute top-1/2 left-0 right-0 -translate-y-1/2 w-full appearance-none bg-transparent opacity-0 cursor-pointer pointer-events-auto z-[4]"
                            />
                          </div>
                          <div className="mt-2 flex justify-between text-xs text-gray-400 font-light">
                            <span>{formatCurrency(0, storeSettings, currencies)}</span>
                            <span>{formatCurrency(priceLimit, storeSettings, currencies)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Brands */}
                      {brands.length > 0 && (
                        <>
                          <div className="w-full h-px bg-[var(--primary)]/10" />
                          <div>
                            <label className="block text-sm font-bold tracking-[0.1em] uppercase text-[#1A1A1A] mb-4">Perfume Houses</label>
                            <div className="space-y-2 max-h-40 overflow-y-auto pr-2 no-scrollbar">
                              {brands.map((brand) => (
                                <label key={brand.id} className="flex items-center cursor-pointer group">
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
                                    className="mr-3 text-[var(--primary)] focus:ring-[var(--primary)] rounded-sm border-gray-300 cursor-pointer"
                                  />
                                  <span className="text-sm font-light text-gray-600 group-hover:text-[var(--primary)] transition-colors">{brand.name}</span>
                                  {brand.products_count !== undefined && (
                                    <span className="ml-auto text-xs text-gray-400 group-hover:text-[var(--primary)] transition-colors">({brand.products_count})</span>
                                  )}
                                </label>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                      
                      <div className="w-full h-px bg-[var(--primary)]/10" />

                      {/* Rating */}
                      <div>
                        <label className="block text-sm font-bold tracking-[0.1em] uppercase text-[#1A1A1A] mb-4">Rating</label>
                        <div className="space-y-2">
                          {[5, 4, 3, 2, 1].map((rating) => (
                            <label key={rating} className="flex items-center cursor-pointer group">
                              <input
                                type="radio"
                                name="rating"
                                checked={selectedRating === rating}
                                onChange={() => setSelectedRating(rating)}
                                className="mr-3 text-[var(--primary)] focus:ring-[var(--primary)] border-gray-300 cursor-pointer"
                              />
                              <div className="flex items-center">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`h-4 w-4 ${star <= rating ? 'text-[var(--primary)] fill-[var(--primary)]' : 'text-gray-200 fill-gray-200'}`}
                                  />
                                ))}
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="w-full h-px bg-[var(--primary)]/10" />

                      {/* Availability */}
                      <div>
                        <label className="block text-sm font-bold tracking-[0.1em] uppercase text-[#1A1A1A] mb-4">Availability</label>
                        <div className="space-y-2">
                          <label className="flex items-center cursor-pointer group">
                            <input
                              type="radio"
                              name="availability"
                              checked={availability === 'all'}
                              onChange={() => setAvailability('all')}
                              className="mr-3 text-[var(--primary)] focus:ring-[var(--primary)] border-gray-300 cursor-pointer"
                            />
                            <span className="text-sm font-light text-gray-600 group-hover:text-[var(--primary)] transition-colors">All Fragrances</span>
                          </label>
                          <label className="flex items-center cursor-pointer group">
                            <input
                              type="radio"
                              name="availability"
                              checked={availability === 'in_stock'}
                              onChange={() => setAvailability('in_stock')}
                              className="mr-3 text-[var(--primary)] focus:ring-[var(--primary)] border-gray-300 cursor-pointer"
                            />
                            <span className="text-sm font-light text-gray-600 group-hover:text-[var(--primary)] transition-colors">In Stock</span>
                          </label>
                          <label className="flex items-center cursor-pointer group">
                            <input
                              type="radio"
                              name="availability"
                              checked={availability === 'out_of_stock'}
                              onChange={() => setAvailability('out_of_stock')}
                              className="mr-3 text-[var(--primary)] focus:ring-[var(--primary)] border-gray-300 cursor-pointer"
                            />
                            <span className="text-sm font-light text-gray-600 group-hover:text-[var(--primary)] transition-colors">Out of Stock</span>
                          </label>
                        </div>
                      </div>

                      <button
                        onClick={applyFilters}
                        className="w-full bg-[var(--primary)] text-white border border-[var(--primary)] rounded-sm py-4 px-6 text-[11px] font-bold tracking-[0.15em] uppercase hover:bg-white hover:text-[var(--primary)] transition-all duration-500"
                      >
                        Apply Filters
                      </button>
                    </div>
                  </div>

                  {/* Main Content */}
                  <div className="lg:w-3/4">
                    {/* Toolbar */}
                    <div className="bg-[#F5EDE6] rounded-sm border border-[var(--primary)]/10 p-6 mb-8 lg:mb-12">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="lg:hidden flex items-center px-4 py-2 border border-[var(--primary)]/20 rounded-sm hover:bg-[#F5EDE6] text-sm text-gray-600 font-medium"
                          >
                            <Filter className="h-4 w-4 mr-2" />
                            Filters
                          </button>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setViewMode('grid')}
                              className={`p-2 rounded-sm transition-colors ${viewMode === 'grid' ? 'bg-[var(--primary)] text-white' : 'bg-[#F5EDE6] text-[var(--primary)] hover:bg-[#F5EDE6]/80'}`}
                            >
                              <Grid className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setViewMode('list')}
                              className={`p-2 rounded-sm transition-colors ${viewMode === 'list' ? 'bg-[var(--primary)] text-white' : 'bg-[#F5EDE6] text-[var(--primary)] hover:bg-[#F5EDE6]/80'}`}
                            >
                              <List className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <label className="text-sm font-light text-gray-500">Sort by:</label>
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
                              className="border border-[var(--primary)]/20 rounded-sm px-3 py-2 text-sm font-light text-[#1A1A1A] focus:outline-none focus:border-[var(--primary)] transition-colors bg-white cursor-pointer"
                            >
                              <option value="popularity">Most Popular</option>
                              <option value="newest">New Arrivals</option>
                              <option value="price_low_high">Price: Low to High</option>
                              <option value="price_high_low">Price: High to Low</option>
                              <option value="rating">Highest Rated</option>
                            </select>
                          </div>

                          <div className="flex items-center gap-2 hidden sm:flex">
                            <label className="text-sm font-light text-gray-500">Show:</label>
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
                              className="border border-[var(--primary)]/20 rounded-sm px-3 py-2 text-sm font-light text-[#1A1A1A] focus:outline-none focus:border-[var(--primary)] transition-colors bg-white cursor-pointer"
                            >
                              <option value={12}>12</option>
                              <option value={24}>24</option>
                              <option value={48}>48</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-[var(--primary)]/10 text-sm font-light text-gray-500">
                        Showing <span className="font-medium text-[#1A1A1A]">{pagination.from}-{pagination.to}</span> of <span className="font-medium text-[#1A1A1A]">{pagination.total}</span> fragrances
                      </div>
                    </div>

                    {/* Products Grid/List */}
                    {products.length > 0 ? (
                      <div className={viewMode === 'grid'
                        ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8'
                        : 'space-y-6 lg:space-y-8'
                      }>
                        {products.map((product) => {
                          const { minPrice, maxPrice, minSalePrice, maxSalePrice, hasVariants } = getProductPrice(product);
                          const isInStock = product.stock > 0 && product.is_active;
                          const isOnSale = product.sale_price && parseFloat(String(product.sale_price)) < parseFloat(String(product.price));
                          const discountPercentage = isOnSale
                            ? Math.round(((parseFloat(String(product.price)) - parseFloat(String(product.sale_price!))) / parseFloat(String(product.price))) * 100)
                            : 0;

                          const displayPrice = () => {
                            if (hasVariants && minPrice !== maxPrice) {
                              if (minPrice !== null && maxPrice !== null) {
                                return (
                                  <div className="flex flex-col">
                                    <span className="text-[10px] text-gray-400 leading-none mb-1">from</span>
                                    <span className="text-lg font-semibold text-[#1A1A1A]">
                                      {formatCurrency(minPrice as any, storeSettings as any, currencies as any)}
                                    </span>
                                  </div>
                                );
                              }
                            }

                            if (minSalePrice && minSalePrice < (minPrice || 0)) {
                              return (
                                <div className="flex flex-col">
                                  <span className="text-lg font-semibold text-[#1A1A1A]">
                                    {formatCurrency(minSalePrice as any, storeSettings as any, currencies as any)}
                                  </span>
                                  <span className="text-gray-400 line-through text-xs mt-1">
                                    {formatCurrency((minPrice || 0) as any, storeSettings as any, currencies as any)}
                                  </span>
                                </div>
                              );
                            }

                            return (
                              <span className="text-lg font-semibold text-[#1A1A1A]">
                                {formatCurrency((minPrice || 0) as any, storeSettings as any, currencies as any)}
                              </span>
                            );
                          };

                          return viewMode === 'list' ? (
                            <div key={product.id} className="group bg-white rounded-sm border border-[var(--primary)]/10 hover:border-[var(--primary)]/30 hover:shadow-xl transition-all duration-500 overflow-hidden">
                              <div className="flex flex-col sm:flex-row h-full sm:h-56">
                                <Link href={generateStoreUrl('store.product', store, { id: product.id })} className="w-full sm:w-48 xl:w-56 flex-shrink-0 relative overflow-hidden bg-[#F5EDE6]/60 h-64 sm:h-auto">
                                  <img
                                    src={getImageUrl(product.cover_image) || `https://placehold.co/300x400/F5EDE6/B5603E?text=${encodeURIComponent(product.name)}`}
                                    alt={product.name}
                                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-[1200ms] ease-out"
                                  />
                                  {/* Badges - match grid card style */}
                                  <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
                                    {!isInStock && (
                                      <span className="bg-black/80 backdrop-blur-sm text-white px-3 py-1 text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm">
                                        Sold Out
                                      </span>
                                    )}
                                    {isOnSale && isInStock && (
                                      <span className="bg-[var(--primary)] text-white px-3 py-1 text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm">
                                        -{discountPercentage}%
                                      </span>
                                    )}
                                  </div>
                                  {hasVariants && isInStock && (
                                    <span className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-[var(--primary)] border border-[var(--primary)]/20 px-3 py-1 text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm z-10">
                                      Options
                                    </span>
                                  )}
                                </Link>
                                <div className="flex-1 p-6 sm:p-8 flex flex-col justify-center">
                                  <div className="flex justify-between items-start h-full">
                                    <div className="flex-1 max-w-lg">
                                      <div className="mb-2">
                                        <span className="text-[10px] font-bold text-[#E8825A] uppercase tracking-[0.15em]">
                                          {product.category?.name || 'Fragrance'}
                                        </span>
                                      </div>
                                      <Link href={generateStoreUrl('store.product', store, { id: product.id })}>
                                        <h3 className="text-xl sm:text-2xl font-serif text-[#1A1A1A] mb-3 group-hover:text-[var(--primary)] transition-colors duration-300 line-clamp-2">{product.name}</h3>
                                      </Link>
                                      {(product.average_rating || product.rating || product.total_reviews || product.reviews_count) ? (
                                        <div className="flex items-center mb-6">
                                          <div className="flex">
                                            {[1, 2, 3, 4, 5].map((star) => {
                                              const rating = product.average_rating || product.rating || 0;
                                              return (
                                                <Star key={star} className={`h-3 w-3 ${star <= Math.floor(Number(rating)) ? 'text-[var(--primary)] fill-[var(--primary)]' : 'text-gray-200 fill-gray-200'}`} />
                                              );
                                            })}
                                          </div>
                                          <span className="text-[10px] text-gray-400 ml-2">({product.total_reviews || product.reviews_count || 0})</span>
                                        </div>
                                      ) : (
                                        <div className="mb-6"></div>
                                      )}
                                      
                                      <div className="w-full h-px bg-gray-100 mb-6" />
                                      
                                      <div className="flex flex-wrap items-center gap-6">
                                        <div className="flex items-center">
                                          {displayPrice()}
                                        </div>
                                        
                                        <div className="h-8 w-px bg-gray-200 hidden sm:block"></div>
                                        
                                        <div className="flex items-center">
                                          <div className={`w-1.5 h-1.5 rounded-full mr-2 ${product.stock > 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                          <span className="text-xs font-light text-gray-500 tracking-wide uppercase">
                                            {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                    
                                    <div className="ml-4 sm:ml-6 flex flex-col items-stretch gap-3 mt-4 sm:mt-0 min-w-[110px]">
                                      {hasVariants ? (
                                        <Link
                                          href={generateStoreUrl('store.product', store, { id: product.id })}
                                          className="flex items-center justify-center gap-2 py-3 px-4 rounded-sm bg-[var(--primary)] border border-[var(--primary)] text-white hover:bg-white hover:text-[var(--primary)] transition-all duration-500 text-[11px] font-bold tracking-[0.15em] uppercase whitespace-nowrap"
                                        >
                                          <Settings className="w-4 h-4 shrink-0" />
                                          <span>Options</span>
                                        </Link>
                                      ) : (
                                        <AddToCartButton
                                          product={product as any}
                                          store={store}
                                          iconOnly={true}
                                          className="flex items-center justify-center gap-2 py-3 px-4 rounded-sm bg-[var(--primary)] border border-[var(--primary)] text-white hover:bg-white hover:text-[var(--primary)] transition-all duration-500 text-[11px] font-bold tracking-[0.15em] uppercase whitespace-nowrap [&_svg]:w-4 [&_svg]:h-4 after:text-[11px] after:font-bold after:tracking-[0.15em] after:uppercase after:content-['Add']"
                                        />
                                      )}
                                      <WishlistTextButton productId={product.id} />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <PerfumeProductCard
                              key={product.id}
                              product={product}
                              storeSettings={storeSettings}
                              currencies={currencies}
                              showRating={true}
                            />
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-24 bg-[#F5EDE6]/30 border-2 border-dashed border-[var(--primary)]/20 rounded-sm">
                        <div className="w-20 h-20 bg-white rounded-sm flex items-center justify-center mx-auto mb-6">
                           <Sparkles className="h-8 w-8 text-[var(--primary)]" />
                        </div>
                        <h3 className="text-2xl font-serif text-[var(--primary)] mb-4">No Fragrances Found</h3>
                        <p className="text-gray-600 font-light max-w-md mx-auto mb-8">
                          Try adjusting your filters or search terms to discover more elegant scents.
                        </p>
                        <button
                          onClick={clearFilters}
                          className="bg-white border border-[var(--primary)] text-[var(--primary)] px-8 py-3 rounded-sm text-xs font-bold tracking-[0.15em] uppercase hover:bg-[var(--primary)] hover:text-white transition-all duration-300"
                        >
                          Clear all filters
                        </button>
                      </div>
                    )}

                    {/* Pagination */}
                    {pagination.last_page > 1 && (
                      <div className="mt-16 flex items-center justify-center border-t border-[var(--primary)]/10 pt-12">
                        <nav className="flex items-center space-x-2">
                          <button
                            onClick={() => goToPage(pagination.current_page - 1)}
                            disabled={pagination.current_page === 1}
                            className="px-5 py-2.5 bg-white border border-[var(--primary)]/20 rounded-sm text-xs font-bold tracking-[0.1em] uppercase text-gray-600 hover:text-[var(--primary)] hover:border-[var(--primary)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-[var(--primary)]/20 disabled:hover:text-gray-600"
                          >
                            Prev
                          </button>

                          {Array.from({ length: Math.min(5, pagination.last_page) }, (_, i) => {
                            const page = i + 1;
                            return (
                              <button
                                key={page}
                                onClick={() => goToPage(page)}
                                className={`w-10 h-10 border rounded-sm text-sm font-medium transition-all duration-300 flex items-center justify-center ${page === pagination.current_page
                                  ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                                  : 'bg-white border-[var(--primary)]/20 text-gray-600 hover:border-[var(--primary)] hover:text-[var(--primary)]'
                                  }`}
                              >
                                {page}
                              </button>
                            );
                          })}

                          <button
                            onClick={() => goToPage(pagination.current_page + 1)}
                            disabled={pagination.current_page === pagination.last_page}
                            className="px-5 py-2.5 bg-white border border-[var(--primary)]/20 rounded-sm text-xs font-bold tracking-[0.1em] uppercase text-gray-600 hover:text-[var(--primary)] hover:border-[var(--primary)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-[var(--primary)]/20 disabled:hover:text-gray-600"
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
        </main>
      </StoreLayout>
    </>
  );
}