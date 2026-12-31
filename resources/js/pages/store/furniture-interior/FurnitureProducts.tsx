import React, { useState, useMemo } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Search, Filter, Grid, List, Star, Heart, Home, Sofa, Palette, Award } from 'lucide-react';
import FurnitureProductCard from '@/components/store/furniture-interior/FurnitureProductCard';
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

interface FurnitureProductsProps {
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
      className="w-12 h-12 bg-white border border-[#2C2A28]/10 hover:border-[#9A7E64] transition-all duration-300 flex items-center justify-center rounded-full hover:shadow-lg shadow-[#2C2A28]/5"
    >
      <Heart className={`h-5 w-5 transition-colors ${isInWishlist(productId) ? 'text-[#9A7E64] fill-[#9A7E64]' : 'text-[#2C2A28]/40 hover:text-[#9A7E64]'}`} />
    </button>
  );
}

export default function FurnitureProducts({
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
}: FurnitureProductsProps) {
  const { props } = usePage();
  const storeSlug = (props.store as any)?.slug || 'furniture-store';

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState(filters.search || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(filters.category ? [filters.category] : []);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(filters.brands || []);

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

  const [selectedRating, setSelectedRating] = useState(Number(filters.rating) || 0);
  const [availability, setAvailability] = useState(filters.availability || 'all');
  const [sortBy, setSortBy] = useState(filters.sort || 'popularity');
  const [perPage, setPerPage] = useState(filters.per_page || 12);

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
      <Head title={`Furniture Collection - ${store.name || 'Furniture Store'}`} />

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
        <main className="min-h-screen bg-white">
          {/* Breadcrumb Navigation */}
          <section className="border-b border-[#2C2A28]/5 bg-[#F5F2EC]/50 py-4">
            <div className="container mx-auto px-6 lg:px-12">
              <nav className="flex items-center text-sm font-light overflow-x-auto no-scrollbar">
                <Link href={generateStoreUrl('store.home', store)} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors whitespace-nowrap">
                  Home
                </Link>
                <span className="mx-3 text-[#2C2A28]/30 font-light shrink-0">/</span>
                <span className="text-[#2C2A28] font-light shrink min-w-0">
                  Products
                </span>
              </nav>
            </div>
          </section>

          {/* Banner Section */}
          <section className="bg-[#2C2A28] py-10 sm:py-12 lg:py-16">
            <div className="container mx-auto px-4 sm:px-6 lg:px-12 text-center">
              <h1 className="break-words font-serif text-2xl text-[#F5F2EC] sm:text-3xl lg:text-5xl max-w-4xl mx-auto mb-3 sm:mb-4">
                Furniture Collection
              </h1>
              <p className="break-words text-[#F5F2EC]/70 text-base font-light max-w-2xl mx-auto sm:text-lg">
                Discover thoughtfully designed furniture that brings warmth and character to every room
              </p>
            </div>
          </section>

        <div className="py-8">
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Sidebar Filters */}
              <div className={`lg:w-1/4 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                <div className="bg-[#F5F2EC]/50 rounded-[2rem] p-5 sm:p-8 border border-[#2C2A28]/5 sticky top-28 lg:self-start">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-serif text-[#2C2A28]">Filter Options</h3>
                    <button
                      onClick={clearFilters}
                      className="text-xs font-light text-[#9A7E64] hover:text-[#2C2A28] transition-colors"
                    >
                      Clear All
                    </button>
                  </div>

                  {/* Search */}
                  <div className="mb-6">
                    <label className="block text-sm font-light text-[#2C2A28]/70 mb-3">Search</label>
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#2C2A28]/40" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && applyFilters()}
                        placeholder="Search furniture..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white border-none rounded-[2rem] font-light text-[#2C2A28] placeholder:text-[#2C2A28]/40 focus:ring-1 focus:ring-[#9A7E64] transition-all"
                      />
                    </div>
                  </div>

                  {/* Categories */}
                  <div className="mb-8">
                    <label className="block text-sm font-light text-[#2C2A28]/70 mb-3">Room Categories</label>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto">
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
                            className="mr-3 rounded-sm border-[#2C2A28]/20 text-[#9A7E64] focus:ring-[#9A7E64]"
                          />
                          <span className="text-sm font-light text-[#2C2A28]/80 group-hover:text-[#9A7E64] transition-colors">{category.name}</span>
                          {category.products_count && (
                            <span className="ml-auto text-xs font-light text-[#2C2A28]/50">({category.products_count})</span>
                          )}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Price Range */}
                  <div className="mb-8" data-price-filter>
                    <label className="block text-sm font-light text-[#2C2A28]/70 mb-3">Price Range</label>
                    <div className="rounded-2xl border border-[#2C2A28]/5 bg-white p-5 shadow-sm">
                      <div className="mb-5 flex items-center justify-between gap-3">
                        <span className="rounded-xl bg-[#F5F2EC] px-3 py-2 text-sm font-light text-[#2C2A28]">
                          {formatCurrency(priceRange.min as any, storeSettings as any, currencies as any)}
                        </span>
                        <span className="rounded-xl bg-[#F5F2EC] px-3 py-2 text-sm font-light text-[#2C2A28]">
                          {formatCurrency(priceRange.max as any, storeSettings as any, currencies as any)}
                        </span>
                      </div>
                      <div className="relative h-8">
                        <div className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[#2C2A28]/10" />
                        <div
                          className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[#9A7E64]"
                          style={{ left: `${priceMinPercent}%`, width: `${Math.max(0, priceMaxPercent - priceMinPercent)}%` }}
                        />
                        <span
                          className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#9A7E64] bg-white shadow-[0_0_0_4px_rgba(154,126,100,0.25)]"
                          style={{ left: `${priceMinPercent}%` }}
                        />
                        <span
                          className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#9A7E64] bg-white shadow-[0_0_0_4px_rgba(154,126,100,0.25)]"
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
                      <div className="mt-2 flex justify-between text-xs font-light text-[#2C2A28]/40">
                        <span>{formatCurrency(0 as any, storeSettings as any, currencies as any)}</span>
                        <span>{formatCurrency(priceLimit as any, storeSettings as any, currencies as any)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Brands */}
                  {brands.length > 0 && (
                    <div className="mb-8">
                      <label className="block text-sm font-light text-[#2C2A28]/70 mb-3">Brands</label>
                      <div className="space-y-4 max-h-40 overflow-y-auto">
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
                              className="mr-3 rounded-sm border-[#2C2A28]/20 text-[#9A7E64] focus:ring-[#9A7E64]"
                            />
                            <span className="text-sm font-light text-[#2C2A28]/80 group-hover:text-[#9A7E64] transition-colors">{brand.name}</span>
                            {brand.products_count && (
                              <span className="ml-auto text-xs font-light text-[#2C2A28]/50">({brand.products_count})</span>
                            )}
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Rating */}
                  <div className="mb-8">
                    <label className="block text-sm font-light text-[#2C2A28]/70 mb-3">Rating</label>
                    <div className="space-y-1.5">
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <label key={rating} className="flex items-center cursor-pointer group">
                          <input
                            type="radio"
                            name="rating"
                            checked={selectedRating === rating}
                            onChange={() => setSelectedRating(rating)}
                            className="mr-3 border-[#2C2A28]/20 text-[#9A7E64] focus:ring-[#9A7E64]"
                          />
                          <div className="flex items-center">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-4 w-4 ${star <= rating ? 'text-[#9A7E64] fill-[#9A7E64]' : 'text-[#2C2A28]/20'} transition-colors group-hover:scale-105`}
                              />
                            ))}

                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Availability */}
                  <div className="mb-8">
                    <label className="block text-sm font-light text-[#2C2A28]/70 mb-3">Availability</label>
                    <div className="space-y-1.5">
                      <label className="flex items-center cursor-pointer group">
                        <input
                          type="radio"
                          name="availability"
                          checked={availability === 'all'}
                          onChange={() => setAvailability('all')}
                          className="mr-3 border-[#2C2A28]/20 text-[#9A7E64] focus:ring-[#9A7E64]"
                        />
                        <span className="text-sm font-light text-[#2C2A28]/80 group-hover:text-[#9A7E64] transition-colors">All Items</span>
                      </label>
                      <label className="flex items-center cursor-pointer group">
                        <input
                          type="radio"
                          name="availability"
                          checked={availability === 'in_stock'}
                          onChange={() => setAvailability('in_stock')}
                          className="mr-3 border-[#2C2A28]/20 text-[#9A7E64] focus:ring-[#9A7E64]"
                        />
                        <span className="text-sm font-light text-[#2C2A28]/80 group-hover:text-[#9A7E64] transition-colors">In Stock</span>
                      </label>
                      <label className="flex items-center cursor-pointer group">
                        <input
                          type="radio"
                          name="availability"
                          checked={availability === 'out_of_stock'}
                          onChange={() => setAvailability('out_of_stock')}
                          className="mr-3 border-[#2C2A28]/20 text-[#9A7E64] focus:ring-[#9A7E64]"
                        />
                        <span className="text-sm font-light text-[#2C2A28]/80 group-hover:text-[#9A7E64] transition-colors">Out of Stock</span>
                      </label>
                    </div>
                  </div>

                  <button
                    onClick={applyFilters}
                    className="w-full bg-[#2C2A28] text-white py-3.5 px-6 rounded-full tracking-wider font-light hover:bg-[#9A7E64] transition-all duration-300"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>

              {/* Main Content */}
              <div className="lg:w-3/4">
                {/* Toolbar */}
                <div className="bg-[#F5F2EC]/30 rounded-[2rem] p-4 sm:p-6 mb-8 border border-[#2C2A28]/5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="lg:hidden flex items-center px-4 py-2 border border-[#2C2A28]/20 rounded-full hover:bg-[#F5F2EC] text-[#2C2A28] font-light text-sm transition-colors"
                      >
                        <Filter className="h-4 w-4 mr-2" />
                        Filters
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setViewMode('grid')}
                          className={`p-2.5 rounded-full transition-colors ${viewMode === 'grid' ? 'bg-[#2C2A28] text-[#F5F2EC]' : 'bg-[#F5F2EC] text-[#2C2A28]/50 hover:text-[#2C2A28]'}`}
                        >
                          <Grid className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setViewMode('list')}
                          className={`p-2.5 rounded-full transition-colors ${viewMode === 'list' ? 'bg-[#2C2A28] text-[#F5F2EC]' : 'bg-[#F5F2EC] text-[#2C2A28]/50 hover:text-[#2C2A28]'}`}
                        >
                          <List className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                      <div className="flex items-center gap-2">
                        <label className="text-sm font-light text-[#2C2A28]/70 whitespace-nowrap">Sort by:</label>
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
                          className="border border-[#2C2A28]/10 bg-white rounded-full px-4 py-1.5 text-sm font-light text-[#2C2A28] focus:outline-none focus:ring-1 focus:ring-[#9A7E64]"
                        >
                          <option value="popularity">Most Popular</option>
                          <option value="newest">New Arrivals</option>
                          <option value="price_low_high">Price: Low to High</option>
                          <option value="price_high_low">Price: High to Low</option>
                          <option value="rating">Highest Rated</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="text-sm font-light text-[#2C2A28]/70 whitespace-nowrap">Show:</label>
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
                          className="border border-[#2C2A28]/10 bg-white rounded-full px-4 py-1.5 text-sm font-light text-[#2C2A28] focus:outline-none focus:ring-1 focus:ring-[#9A7E64]"
                        >
                          <option value={12}>12</option>
                          <option value={24}>24</option>
                          <option value={48}>48</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 text-sm font-light text-[#2C2A28]/50 text-center sm:text-left">
                    Showing {pagination.from}-{pagination.to} of {pagination.total} furniture pieces
                  </div>
                </div>

                {/* Products Grid/List */}
                {products.length > 0 ? (
                  <div className={viewMode === 'grid'
                    ? 'grid min-w-0 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6'
                    : 'min-w-0 space-y-6'
                  }>
                    {products.map((product) => (
                      viewMode === 'list' ? (
                        <div key={product.id} className="bg-[#F5F2EC]/30 rounded-[2rem] border border-[#2C2A28]/5 overflow-hidden transition-all duration-500 hover:shadow-xl hover:shadow-[#2C2A28]/5">
                          <div className="flex flex-col md:flex-row h-auto md:h-64">
                            <Link href={generateStoreUrl('store.product', store, { id: product.id })} className="w-full md:w-80 flex-shrink-0 relative overflow-hidden bg-[#F5F2EC] group">
                              <img
                                src={getImageUrl(product.cover_image) || `https://placehold.co/400x400/2C2A28/F5F2EC?text=${encodeURIComponent(product.name)}`}
                                alt={product.name}
                                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                              />
                              <div className="absolute inset-0 bg-[#2C2A28]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                              {/* Badges */}
                              <div className="absolute top-4 left-4 flex flex-col items-start gap-2">
                                {product.is_featured && (
                                  <span className="bg-[#2C2A28] text-[#F5F2EC] px-3 py-1 text-[10px] font-semibold rounded-full">Featured</span>
                                )}
                                {product.sale_price && parseFloat(String(product.sale_price)) > 0 && parseFloat(String(product.sale_price)) < parseFloat(String(product.price)) && (
                                  <span className="bg-[#9A7E64] text-white text-[10px] font-semibold px-3 py-1 rounded-full shadow-lg tracking-wider">
                                    -{Math.round(((parseFloat(String(product.price)) - parseFloat(String(product.sale_price))) / parseFloat(String(product.price))) * 100)}%
                                  </span>
                                )}
                                {product.stock > 0 && product.variants && ((Array.isArray(product.variants) && product.variants.length > 0) || (typeof product.variants === 'string' && product.variants.trim() !== '' && product.variants !== '[]')) && (
                                  <span className="bg-white text-[#2C2A28] px-3 py-1 text-[10px] font-semibold rounded-full shadow-sm">Options</span>
                                )}
                                {(!product.is_active || product.stock <= 0) && (
                                  <span className="bg-[#2C2A28]/60 text-white px-3 py-1 text-[10px] font-semibold rounded-full">Sold Out</span>
                                )}
                              </div>
                            </Link>
                            <div className="flex-1 p-6 md:p-8 flex flex-col justify-between">
                              <div>
                                <div className="flex items-center justify-between mb-4">
                                  <span className="text-xs font-light tracking-widest text-[#9A7E64] uppercase bg-white px-3 py-1.5 rounded-full border border-[#2C2A28]/5">
                                    {product.category?.name || 'Furniture'}
                                  </span>
                                  {product.stock > 0 ? (
                                    <div className="flex items-center text-[#2C2A28]/60 text-sm font-light">
                                      <Award className="h-4 w-4 mr-1 text-[#9A7E64]" />
                                      <span>In Stock ({product.stock})</span>
                                    </div>
                                  ) : (
                                    <div className="flex items-center text-[#2C2A28]/60 text-sm font-light">
                                      <Home className="h-4 w-4 mr-1 text-[#9A7E64]" />
                                      <span>Made to Order</span>
                                    </div>
                                  )}
                                </div>
                                <Link href={generateStoreUrl('store.product', store, { id: product.id })}>
                                  <h3 className="text-2xl font-serif text-[#2C2A28] hover:text-[#9A7E64] transition-colors leading-tight mb-3">
                                    {product.name}
                                  </h3>
                                </Link>
                                {/* Star Rating — always shown */}
                                <div className="flex items-center mb-4">
                                  <div className="flex">
                                    {[1, 2, 3, 4, 5].map((star) => {
                                      const rating = Number(product.average_rating || product.rating || 0);
                                      return (
                                        <Star key={star} className={`h-4 w-4 ${star <= Math.floor(rating) ? 'text-[#9A7E64] fill-[#9A7E64]' : 'text-[#2C2A28]/20'}`} />
                                      );
                                    })}
                                  </div>
                                  <span className="text-sm font-light text-[#2C2A28]/60 ml-2">({Number(product.average_rating || product.rating || 0).toFixed(1)})</span>
                                  <span className="text-xs font-light text-[#2C2A28]/40 ml-2">• {product.total_reviews || product.reviews_count || 0} reviews</span>
                                </div>
                              </div>
                              <div className="flex flex-wrap items-end justify-between mt-4 gap-4">
                                <div>
                                  {product.sale_price && parseFloat(String(product.sale_price)) > 0 ? (
                                    <div className="flex items-center gap-3">
                                      <span className="text-2xl font-serif text-[#2C2A28]">{formatCurrency(product.sale_price as any, storeSettings as any, currencies as any[])}</span>
                                      <span className="text-sm font-light text-[#2C2A28]/40 line-through">{formatCurrency(product.price as any, storeSettings as any, currencies as any[])}</span>
                                    </div>
                                  ) : (
                                    <span className="text-2xl font-serif text-[#2C2A28]">{formatCurrency(product.price as any, storeSettings as any, currencies as any[])}</span>
                                  )}
                                </div>
                                <div className="flex items-center gap-3">
                                  <WishlistButton productId={product.id} />
                                  <div className="relative group/btn">
                                    <AddToCartButton
                                      product={product as any}
                                      store={store}
                                      isShowOption={true}
                                      className="w-12 h-12 bg-[#2C2A28] hover:bg-[#9A7E64] text-[#F5F2EC] transition-all duration-300 flex items-center justify-center p-0 text-[0px] [&>svg]:mr-0 rounded-full shadow-lg shadow-[#2C2A28]/20"
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <FurnitureProductCard
                          key={product.id}
                          product={product}
                          storeSettings={storeSettings}
                          currencies={currencies}
                          showRating={true}
                        />
                      )
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-[#F5F2EC]/30 rounded-[2rem] border border-[#2C2A28]/5">
                    <div className="text-[#2C2A28]/40 mb-6">
                      <Sofa className="h-16 w-16 mx-auto mb-6 opacity-50" />
                      <h3 className="text-2xl font-serif mb-3 text-[#2C2A28]">No furniture found</h3>
                      <p className="font-light">Try adjusting your filters to discover more pieces</p>
                    </div>
                    <button
                      onClick={clearFilters}
                      className="bg-[#2C2A28] text-white px-8 py-3.5 rounded-full tracking-wider font-light hover:bg-[#9A7E64] transition-colors"
                    >
                      Clear all filters
                    </button>
                  </div>
                )}

                {/* Pagination */}
                {pagination.last_page > 1 && (
                  <div className="mt-16 flex items-center justify-center">
                    <nav className="flex items-center space-x-2">
                      <button
                        onClick={() => goToPage(pagination.current_page - 1)}
                        disabled={pagination.current_page === 1}
                        className="px-5 py-2.5 border border-[#2C2A28]/10 rounded-full text-sm font-light text-[#2C2A28] hover:bg-[#F5F2EC] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Previous
                      </button>

                      {Array.from({ length: Math.min(5, pagination.last_page) }, (_, i) => {
                        const page = i + 1;
                        return (
                          <button
                            key={page}
                            onClick={() => goToPage(page)}
                            className={`h-10 w-10 flex items-center justify-center rounded-full text-sm font-light transition-colors ${page === pagination.current_page
                              ? 'bg-[#2C2A28] text-white border-none'
                              : 'border border-[#2C2A28]/10 text-[#2C2A28] hover:bg-[#F5F2EC]'
                              }`}
                          >
                            {page}
                          </button>
                        );
                      })}

                      <button
                        onClick={() => goToPage(pagination.current_page + 1)}
                        disabled={pagination.current_page === pagination.last_page}
                        className="px-5 py-2.5 border border-[#2C2A28]/10 rounded-full text-sm font-light text-[#2C2A28] hover:bg-[#F5F2EC] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
        </main>
      </StoreLayout>
    </>
  );
}