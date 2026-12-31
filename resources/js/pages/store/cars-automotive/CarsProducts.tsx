import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Search, Filter, Grid, List, Star, Heart, Eye, Gauge, Wrench } from 'lucide-react';
import CarsProductCard from '@/components/store/cars-automotive/CarsProductCard';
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

interface CarsProductsProps {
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

const hasProductVariants = (variants: any) => {
  if (!variants) return false;
  if (Array.isArray(variants)) return variants.length > 0;
  return typeof variants === 'string' && variants.trim() !== '' && variants !== '[]';
};

function WishlistButton({ productId }: { productId: number }) {
  const { toggleWishlist, isInWishlist, loading } = useWishlist();
  const isSaved = isInWishlist(productId);
  
  return (
    <button 
      onClick={() => toggleWishlist(productId)}
      disabled={loading}
      className={`w-10 h-10 flex items-center justify-center rounded-none border transition-colors duration-300 ${
        isSaved
          ? 'bg-[#CC0000] border-[#CC0000] text-white hover:bg-[#A30000]'
          : 'bg-white border-gray-200 text-[#111827] hover:bg-[#CC0000] hover:border-[#CC0000] hover:text-white'
      } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
    </button>
  );
}

export default function CarsProducts({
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
}: CarsProductsProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState(filters.search || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(filters.category ? [filters.category] : []);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(filters.brands || []);
  const [selectedRating, setSelectedRating] = useState(Number(filters.rating) || 0);
  const [availability, setAvailability] = useState(filters.availability || 'all');
  const [sortBy, setSortBy] = useState(filters.sort || 'popularity');
  const [perPage, setPerPage] = useState(filters.per_page || 12);

  const highestProductPrice = useMemo(() => {
    return products.reduce((highest, product) => {
      const regularPrice = Number(product.price || 0);
      const salePrice = Number(product.sale_price || 0);
      return Math.max(highest, regularPrice, salePrice);
    }, 0);
  }, [products]);

  const priceLimit = Math.max(1000, Math.ceil(highestProductPrice / 100) * 100);
  const [priceRange, setPriceRange] = useState({
    min: Number(filters.min_price || 0),
    max: Number(filters.max_price || priceLimit)
  });
  const priceStep = 10;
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
      <Head title={`Auto Parts - ${store.name || 'Auto Store'}`} />
      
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
        {/* Banner & Breadcrumbs */}
        <section className="bg-[#111827]">
          <div className="container mx-auto px-4 py-8 lg:py-12">
            <nav className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] uppercase text-white/50 mb-8" aria-label="Breadcrumb">
              <Link href={generateStoreUrl('store.home', store)} className="hover:text-white transition-colors">
                HOME
              </Link>
              <span className="mx-1">|</span>
              <span className="text-white">PRODUCTS</span>
            </nav>
            
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h1 className="text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-none">
                  Auto Parts Catalog
                </h1>
              </div>
              <div className="text-white/50 text-sm font-bold tracking-[0.1em] uppercase">
                <span className="text-white text-2xl font-black mr-2">{pagination.total}</span>
                {pagination.total === 1 ? 'PART' : 'PARTS'}
              </div>
            </div>
          </div>
        </section>

        <div className="bg-white py-12">
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Sidebar Filters */}
              <div className={`lg:w-1/4 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                <div className="bg-[#F4F5F7] border border-[#111827]/10 rounded-none p-6 sticky top-24">
                  <div className="flex items-center justify-between mb-8 pb-6 border-b border-[#111827]/10">
                    <h3 className="text-lg font-black text-[#111827] tracking-[0.1em] uppercase">Filters</h3>
                    <button
                      onClick={clearFilters}
                      className="text-xs text-[#CC0000] hover:text-[#111827] font-bold tracking-[0.1em] uppercase transition-colors"
                    >
                      Clear
                    </button>
                  </div>

                  {/* Search */}
                  <div className="mb-6">
                    <label className="block text-sm font-bold text-[#111827] mb-3 tracking-[0.1em] uppercase">Search</label>
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#5A5A5A]" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && applyFilters()}
                        placeholder="Search parts..."
                        className="w-full pl-11 pr-4 py-3 bg-white border border-[#111827]/20 rounded-none text-[#111827] text-sm focus:outline-none focus:border-[#CC0000] transition-colors placeholder:text-[#5A5A5A]/50"
                      />
                    </div>
                  </div>

                  {/* Categories */}
                  <div className="mb-6">
                    <label className="block text-sm font-bold text-[#111827] mb-3 tracking-[0.1em] uppercase">Categories</label>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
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
                            className="mr-3 rounded-none border-[#111827]/20 text-[#CC0000] focus:ring-[#CC0000]"
                          />
                          <span className="text-sm text-[#111827]/80 font-medium group-hover:text-[#CC0000] transition-colors">{category.name}</span>
                          {category.products_count && (
                            <span className="ml-auto text-xs text-[#5A5A5A] font-bold">({category.products_count})</span>
                          )}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Price Range Slider */}
                  <div className="mb-6" data-price-filter>
                    <label className="block text-sm font-bold text-[#111827] mb-3 tracking-[0.1em] uppercase">Price Range</label>
                    <div className="rounded-none border border-[#111827]/10 bg-white p-5">
                      <div className="mb-5 flex items-center justify-between gap-3">
                        <span className="bg-[#F4F5F7] px-3 py-2 text-sm font-bold text-[#111827] rounded-none">
                          {formatCurrency(priceRange.min, storeSettings, currencies)}
                        </span>
                        <span className="bg-[#F4F5F7] px-3 py-2 text-sm font-bold text-[#111827] rounded-none">
                          {formatCurrency(priceRange.max, storeSettings, currencies)}
                        </span>
                      </div>
                      <div className="relative h-8">
                        <div className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 bg-[#111827]/10 rounded-none" />
                        <div 
                          className="absolute top-1/2 h-[3px] -translate-y-1/2 bg-[#CC0000] rounded-none"
                          style={{ left: `${priceMinPercent}%`, width: `${Math.max(0, priceMaxPercent - priceMinPercent)}%` }}
                        />
                        <span 
                          className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 border-2 border-[#CC0000] bg-white rounded-full shadow-sm"
                          style={{ left: `${priceMinPercent}%` }}
                        />
                        <span 
                          className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 border-2 border-[#CC0000] bg-white rounded-full shadow-sm"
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
                      <div className="mt-2 flex justify-between text-xs text-[#5A5A5A]">
                        <span>{formatCurrency(0, storeSettings, currencies)}</span>
                        <span>{formatCurrency(priceLimit, storeSettings, currencies)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Brands */}
                  {brands.length > 0 && (
                    <div className="mb-6">
                      <label className="block text-sm font-bold text-[#111827] mb-3 tracking-[0.1em] uppercase">Brands</label>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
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
                              className="mr-3 rounded-none border-[#111827]/20 text-[#CC0000] focus:ring-[#CC0000]"
                            />
                            <span className="text-sm text-[#111827]/80 font-medium group-hover:text-[#CC0000] transition-colors">{brand.name}</span>
                            {brand.products_count && (
                              <span className="ml-auto text-xs text-[#5A5A5A] font-bold">({brand.products_count})</span>
                            )}
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Rating */}
                  <div className="mb-6">
                    <label className="block text-sm font-bold text-[#111827] mb-3 tracking-[0.1em] uppercase">Rating</label>
                    <div className="space-y-2">
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <label key={rating} className="flex items-center cursor-pointer group">
                          <input
                            type="radio"
                            name="rating"
                            checked={selectedRating === rating}
                            onChange={() => setSelectedRating(rating)}
                            className="mr-3 border-[#111827]/20 text-[#CC0000] focus:ring-[#CC0000]"
                          />
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-4 w-4 ${star <= rating ? 'text-[#CC0000] fill-[#CC0000]' : 'text-[#111827]/20'}`}
                              />
                            ))}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Availability */}
                  <div className="mb-6">
                    <label className="block text-sm font-bold text-[#111827] mb-3 tracking-[0.1em] uppercase">Availability</label>
                    <div className="space-y-2">
                      <label className="flex items-center cursor-pointer group">
                        <input
                          type="radio"
                          name="availability"
                          checked={availability === 'all'}
                          onChange={() => setAvailability('all')}
                          className="mr-3 border-[#111827]/20 text-[#CC0000] focus:ring-[#CC0000]"
                        />
                        <span className="text-sm text-[#111827]/80 font-medium group-hover:text-[#CC0000] transition-colors">All Parts</span>
                      </label>
                      <label className="flex items-center cursor-pointer group">
                        <input
                          type="radio"
                          name="availability"
                          checked={availability === 'in_stock'}
                          onChange={() => setAvailability('in_stock')}
                          className="mr-3 border-[#111827]/20 text-[#CC0000] focus:ring-[#CC0000]"
                        />
                        <span className="text-sm text-[#111827]/80 font-medium group-hover:text-[#CC0000] transition-colors">In Stock</span>
                      </label>
                      <label className="flex items-center cursor-pointer group">
                        <input
                          type="radio"
                          name="availability"
                          checked={availability === 'out_of_stock'}
                          onChange={() => setAvailability('out_of_stock')}
                          className="mr-3 border-[#111827]/20 text-[#CC0000] focus:ring-[#CC0000]"
                        />
                        <span className="text-sm text-[#111827]/80 font-medium group-hover:text-[#CC0000] transition-colors">Out of Stock</span>
                      </label>
                    </div>
                  </div>

                  <button
                    onClick={applyFilters}
                    className="w-full bg-[#CC0000] hover:bg-[#A30000] text-white py-3.5 px-6 rounded-none font-bold tracking-[0.1em] uppercase transition-colors duration-300 text-sm"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>

              {/* Main Content */}
              <div className="lg:w-3/4">
                {/* Toolbar */}
                <div className="bg-[#F4F5F7] border border-[#111827]/10 rounded-none p-6 mb-8">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="lg:hidden flex items-center px-4 py-2 border border-[#111827]/20 rounded-none hover:bg-white text-[#111827] font-bold text-xs tracking-[0.1em] uppercase transition-colors"
                      >
                        <Filter className="h-4 w-4 mr-2" />
                        Filters
                      </button>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setViewMode('grid')}
                          className={`p-2.5 rounded-none transition-colors ${viewMode === 'grid' ? 'bg-[#CC0000] text-white' : 'bg-white border border-[#111827]/20 text-[#111827] hover:bg-[#111827] hover:text-white'}`}
                        >
                          <Grid className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setViewMode('list')}
                          className={`p-2.5 rounded-none transition-colors ${viewMode === 'list' ? 'bg-[#CC0000] text-white' : 'bg-white border border-[#111827]/20 text-[#111827] hover:bg-[#111827] hover:text-white'}`}
                        >
                          <List className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                      <div className="flex items-center gap-2">
                        <label className="text-sm text-[#5A5A5A] font-bold tracking-wide uppercase whitespace-nowrap">Sort:</label>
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
                          className="border border-[#111827]/20 bg-white rounded-none px-4 py-2 text-sm font-medium text-[#111827] focus:outline-none focus:border-[#CC0000]"
                        >
                          <option value="popularity">Most Popular</option>
                          <option value="newest">New Arrivals</option>
                          <option value="price_low_high">Price: Low to High</option>
                          <option value="price_high_low">Price: High to Low</option>
                          <option value="rating">Highest Rated</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="text-sm text-[#5A5A5A] font-bold tracking-wide uppercase whitespace-nowrap">Show:</label>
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
                          className="border border-[#111827]/20 bg-white rounded-none px-4 py-2 text-sm font-medium text-[#111827] focus:outline-none focus:border-[#CC0000]"
                        >
                          <option value={12}>12</option>
                          <option value={24}>24</option>
                          <option value={48}>48</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 text-sm text-[#5A5A5A] font-bold tracking-wide">
                    Showing {pagination.from}-{pagination.to} of {pagination.total} auto parts
                  </div>
                </div>

                {/* Products Grid/List */}
                {products.length > 0 ? (
                  <div className={viewMode === 'grid' 
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' 
                    : 'space-y-6'
                  }>
                    {products.map((product) => {
                      const rating = Number(product.average_rating || product.rating || 0);
                      const reviews = product.total_reviews || product.reviews_count || 0;
                      const hasDiscount = product.sale_price && Number(product.sale_price) < Number(product.price);
                      const discountPercentage = hasDiscount
                        ? Math.round(((Number(product.price) - Number(product.sale_price)) / Number(product.price)) * 100)
                        : 0;
                      const hasVariants = hasProductVariants(product.variants);
                      const productUrl = generateStoreUrl('store.product', store, { id: product.id });
                      
                      return viewMode === 'list' ? (
                        <article
                          key={product.id}
                          className="group bg-white border border-gray-200 hover:border-[#CC0000] rounded-none overflow-hidden transition-all duration-300 shadow-sm hover:shadow-lg"
                        >
                          <div className="flex flex-col md:flex-row">
                            {/* Image Section - Compact 200px */}
                            <Link href={productUrl} className="md:w-52 flex-shrink-0 relative overflow-hidden bg-[#F4F5F7]">
                              <div className="aspect-square md:h-52">
                                <img 
                                  src={getImageUrl(product.cover_image) || `https://placehold.co/400x400/F4F5F7/111827?text=${encodeURIComponent(product.name)}`}
                                  alt={product.name}
                                  className="w-full h-full object-contain p-4 mix-blend-multiply group-hover:scale-110 transition-transform duration-700"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = `https://placehold.co/400x400/F4F5F7/111827?text=${encodeURIComponent(product.name)}`;
                                  }}
                                />
                              </div>
                              {/* Badges on Image */}
                              {hasDiscount && (
                                <div className="absolute top-3 left-3 bg-[#CC0000] text-white px-2.5 py-1 text-[10px] font-bold tracking-[0.1em] uppercase">
                                  -{discountPercentage}%
                                </div>
                              )}
                              {(!product.is_active || product.stock <= 0) && (
                                <div className="absolute top-3 right-3 bg-[#111827] text-white px-2.5 py-1 text-[10px] font-bold tracking-[0.1em] uppercase">
                                  SOLD OUT
                                </div>
                              )}
                            </Link>

                            {/* Content Section - Simple Layout */}
                            <div className="flex-1 p-5 md:p-6 flex flex-col">
                              {/* Top: Category + Stock */}
                              <div className="flex items-center gap-4 mb-3">
                                <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#CC0000]">
                                  {product.category?.name || 'AUTO PARTS'}
                                </span>
                                {product.stock > 0 && (
                                  <div className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 bg-[#CC0000] rounded-full"></div>
                                    <span className="text-[10px] font-bold tracking-wide uppercase text-[#5A5A5A]">
                                      IN STOCK
                                    </span>
                                  </div>
                                )}
                                {hasVariants && product.stock > 0 && (
                                  <span className="text-[10px] font-bold tracking-wide uppercase text-[#5A5A5A] bg-[#F4F5F7] px-2 py-1">
                                    OPTIONS
                                  </span>
                                )}
                              </div>

                              {/* Title */}
                              <Link href={productUrl}>
                                <h3 className="text-lg md:text-xl font-black text-[#111827] uppercase tracking-tight leading-tight mb-3 hover:text-[#CC0000] transition-colors line-clamp-2">
                                  {product.name}
                                </h3>
                              </Link>

                              {/* Rating - Simple Row */}
                              {reviews > 0 && (
                                <div className="flex items-center gap-2 mb-4">
                                  <div className="flex items-center gap-0.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <Star key={star} className={`h-3.5 w-3.5 ${star <= Math.floor(rating) ? 'text-[#CC0000] fill-[#CC0000]' : 'text-gray-200'}`} />
                                    ))}
                                  </div>
                                  <span className="text-xs font-bold text-[#5A5A5A]">({rating.toFixed(1)}) {reviews} reviews</span>
                                </div>
                              )}

                              {/* Bottom: Price + Actions */}
                              <div className="mt-auto flex items-center justify-between gap-4 pt-3 border-t border-gray-100">
                                {/* Price */}
                                <div>
                                  {hasDiscount ? (
                                    <>
                                      <div className="text-xl font-black text-[#CC0000]">
                                        {formatCurrency(product.sale_price!, storeSettings, currencies)}
                                      </div>
                                      <div className="text-xs text-gray-400 line-through">
                                        {formatCurrency(product.price, storeSettings, currencies)}
                                      </div>
                                    </>
                                  ) : (
                                    <div className="text-xl font-black text-[#111827]">
                                      {formatCurrency(product.price, storeSettings, currencies)}
                                    </div>
                                  )}
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center gap-2">
                                  <Link
                                    href={productUrl}
                                    className="w-9 h-9 bg-white border border-gray-200 hover:bg-[#CC0000] hover:border-[#CC0000] text-[#111827] hover:text-white flex items-center justify-center rounded-none transition-colors"
                                    title="View"
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Link>
                                  <WishlistButton productId={product.id} />
                                  <AddToCartButton
                                    product={product}
                                    store={store}
                                    isShowOption={hasVariants}
                                    className="w-9 h-9 bg-[#CC0000] hover:bg-[#111827] text-white flex items-center justify-center p-0 text-[0px] rounded-none transition-colors [&>svg]:mr-0"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </article>
                      ) : (
                        <CarsProductCard
                          key={product.id}
                          product={product}
                          storeSettings={storeSettings}
                          currencies={currencies}
                        />
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-[#F4F5F7] border border-[#111827]/10 rounded-none">
                    <div className="mb-6">
                      <Gauge className="h-16 w-16 mx-auto mb-6 text-[#111827]/20" strokeWidth={1.5} />
                      <h3 className="text-2xl font-black text-[#111827] uppercase tracking-tight mb-3">No Parts Found</h3>
                      <p className="text-[#5A5A5A] font-medium">Try adjusting your filters to discover more auto parts</p>
                    </div>
                    <button
                      onClick={clearFilters}
                      className="bg-[#CC0000] hover:bg-[#111827] text-white px-8 py-3.5 rounded-none font-bold tracking-[0.1em] uppercase transition-colors text-sm"
                    >
                      Clear All Filters
                    </button>
                  </div>
                )}

                {/* Pagination */}
                {pagination.last_page > 1 && (
                  <div className="mt-12">
                    <nav className="flex flex-col sm:flex-row items-center justify-center gap-3">
                      <button
                        onClick={() => goToPage(pagination.current_page - 1)}
                        disabled={pagination.current_page === 1}
                        className="w-full sm:w-auto px-5 py-2.5 border border-[#111827]/20 rounded-none text-sm font-bold tracking-wide uppercase text-[#111827] hover:bg-[#F4F5F7] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Previous
                      </button>
                      
                      <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-2 sm:pb-0">
                        {Array.from({ length: Math.min(5, pagination.last_page) }, (_, i) => {
                          const page = i + 1;
                          return (
                            <button
                              key={page}
                              onClick={() => goToPage(page)}
                              className={`w-10 h-10 flex items-center justify-center rounded-none text-sm font-black transition-colors shrink-0 ${
                                page === pagination.current_page
                                  ? 'bg-[#CC0000] text-white border-none'
                                  : 'bg-white border border-[#111827]/20 text-[#111827] hover:bg-[#111827] hover:text-white'
                              }`}
                            >
                              {page}
                            </button>
                          );
                        })}
                      </div>
                      
                      <button
                        onClick={() => goToPage(pagination.current_page + 1)}
                        disabled={pagination.current_page === pagination.last_page}
                        className="w-full sm:w-auto px-5 py-2.5 border border-[#111827]/20 rounded-none text-sm font-bold tracking-wide uppercase text-[#111827] hover:bg-[#F4F5F7] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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