import CatalogPurchase from '@/components/store/CatalogPurchase';
import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Search, Filter, Grid, List, Star, Heart, Gem, Eye, ShoppingBag } from 'lucide-react';
import JewelryProductCard from '@/components/store/jewelry/JewelryProductCard';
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
  variants?: Array<{
    name: string;
    values: string[];
  }>;
  average_rating?: number;
  total_reviews?: number;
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

interface JewelryProductsProps {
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
  const isSaved = isInWishlist(productId);

  return (
    <button
      onClick={() => toggleWishlist(productId)}
      className={`flex h-11 w-11 items-center justify-center border transition-colors duration-300 ${isSaved
        ? 'border-[#0D3830] bg-[#0D3830] text-[#EAE0CB] hover:bg-[#EAE0CB] hover:text-[#0D3830]'
        : 'border-[#0D3830]/25 bg-white text-[#0D3830] hover:border-[#0D3830] hover:bg-[#0D3830] hover:text-[#EAE0CB]'
      }`}
      title="Wishlist"
    >
      <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
    </button>
  );
}

export default function JewelryProducts({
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
}: JewelryProductsProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState(filters.search || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(filters.category ? [filters.category] : []);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(filters.brands || []);
  const highestProductPrice = products.reduce((highest, product) => {
    const regularPrice = Number(product.price || 0);
    const salePrice = Number(product.sale_price || 0);

    return Math.max(highest, regularPrice, salePrice);
  }, 0);
  const priceLimit = Math.max(1000, Math.ceil(highestProductPrice / 100) * 100);
  const [priceRange, setPriceRange] = useState({ min: filters.min_price || 0, max: filters.max_price || priceLimit });
  const [selectedRating, setSelectedRating] = useState(Number(filters.rating) || 0);
  const [availability, setAvailability] = useState(filters.availability || 'all');
  const [sortBy, setSortBy] = useState(filters.sort || 'popularity');
  const [perPage, setPerPage] = useState(filters.per_page || 12);
  const { addToCart, loading: cartLoading } = useCart();

  const priceMinPercent = Math.min(100, Math.max(0, (priceRange.min / priceLimit) * 100));
  const priceMaxPercent = Math.min(100, Math.max(0, (priceRange.max / priceLimit) * 100));

  const applyFilters = () => {
    const params: Record<string, any> = {};

    if (searchQuery) params.search = searchQuery;
    if (selectedCategories.length > 0) params.category = selectedCategories[0];
    if (selectedBrands.length > 0) params.brands = selectedBrands.join(',');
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
      <Head title={`Jewelry Collection - ${store.name || 'Jewelry Store'}`} />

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
        <div className="border-b border-[#0D3830]/10 bg-[#EAE0CB] py-4">
          <div className="container mx-auto px-4 lg:px-12">
            <div className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#0D3830]/60">
              <Link href={generateStoreUrl('store.home', store)} className="font-semibold transition-colors hover:text-[#0D3830]">Home</Link>
              <span className="h-px w-5 bg-[#0D3830]/25" />
              <span className="font-semibold text-[#0D3830]">Products</span>
            </div>
          </div>
        </div>

        {/* Page Header */}
        <section className="border-b border-[#0D3830]/10 bg-[#0D3830] py-10 lg:py-14">
          <div className="container mx-auto px-4 lg:px-12">
            <div className="grid grid-cols-1 gap-7 lg:grid-cols-[1fr_auto_1fr] lg:items-end">
              <div className="hidden lg:block" />
              <div className="text-center">
                <h1 className="font-serif text-4xl leading-tight text-[#EAE0CB] md:text-5xl">
                  Fine Jewelry Collection
                </h1>
                <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-[#EAE0CB]/75">
                  Discover polished essentials, signature pieces, and handcrafted details selected for refined everyday styling.
                </p>
              </div>
              <div className="flex justify-center pt-2 lg:justify-end lg:pt-0 lg:pl-8">
                <div className="border-l border-[#EAE0CB]/20 pl-5">
                  <span className="block font-serif text-3xl leading-none text-[#EAE0CB]">{pagination.total}</span>
                  <span className="mt-2 block text-xs font-light text-[#EAE0CB]/85">Pieces</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="bg-white py-12 md:py-14">
          <div className="container mx-auto px-4 lg:px-12">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filters */}
            <div className={`lg:w-1/4 ${showFilters ? 'block' : 'hidden lg:block'}`}>
              <div className="sticky top-24 border border-[#0D3830]/15 bg-white p-6 shadow-[0_18px_45px_rgba(13,56,48,0.06)]">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-serif text-2xl text-[#0D3830]">Refine Selection</h3>
                  <button
                    onClick={clearFilters}
                    className="text-sm font-medium text-[#0D3830]/70 transition-colors hover:text-[#0D3830]"
                  >
                    Clear All
                  </button>
                </div>

                {/* Search */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-[#0D3830] mb-2">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && applyFilters()}
                      placeholder="Search jewelry..."
                      className="w-full border border-[#0D3830]/15 bg-stone-50 py-2.5 pl-10 pr-4 text-sm text-[#0D3830] outline-none transition-colors placeholder:text-[#0D3830]/35 focus:border-[#0D3830]"
                    />
                  </div>
                </div>

                {/* Categories */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-[#0D3830] mb-3">Collections</label>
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
                          className="mr-2 accent-[#0D3830] focus:ring-[#0D3830]"
                        />
                        <span className="text-sm text-neutral-700">{category.name}</span>
                        {category.products_count && (
                          <span className="ml-auto text-xs text-neutral-500">({category.products_count})</span>
                        )}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div className="mb-6" data-price-filter>
                  <label className="mb-3 block text-sm font-medium text-[#0D3830]">Price Range</label>
                  <div className="border border-[#0D3830]/12 bg-stone-50 p-4">
                    <div className="mb-5 flex items-center justify-between gap-3">
                      <div className="bg-white px-3 py-2 text-sm font-semibold text-[#0D3830]">
                        {formatCurrency(priceRange.min, storeSettings as any, currencies as any)}
                      </div>
                      <div className="bg-white px-3 py-2 text-sm font-semibold text-[#0D3830]">
                        {formatCurrency(priceRange.max, storeSettings as any, currencies as any)}
                      </div>
                    </div>
                    <div className="relative h-8">
                      <div className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 bg-[#0D3830]/15" />
                      <div
                        className="absolute top-1/2 h-[3px] -translate-y-1/2 bg-[#0D3830]"
                        style={{ left: `${priceMinPercent}%`, width: `${Math.max(0, priceMaxPercent - priceMinPercent)}%` }}
                      />
                      <span
                        className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0D3830] bg-[#EAE0CB] shadow-[0_0_0_4px_#fff]"
                        style={{ left: `${priceMinPercent}%` }}
                      />
                      <span
                        className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0D3830] bg-[#EAE0CB] shadow-[0_0_0_4px_#fff]"
                        style={{ left: `${priceMaxPercent}%` }}
                      />
                      <input
                        type="range"
                        min={0}
                        max={priceLimit}
                        step={10}
                        value={priceRange.min}
                        onChange={(e) => {
                          const value = Math.min(Number(e.target.value), priceRange.max - 50);
                          setPriceRange({ ...priceRange, min: Math.max(0, value) });
                        }}
                        className="jewelry-range absolute inset-x-0 top-1/2 z-10 h-8 w-full -translate-y-1/2 cursor-pointer appearance-none bg-transparent opacity-0"
                      />
                      <input
                        type="range"
                        min={0}
                        max={priceLimit}
                        step={10}
                        value={priceRange.max}
                        onChange={(e) => {
                          const value = Math.max(Number(e.target.value), priceRange.min + 50);
                          setPriceRange({ ...priceRange, max: Math.min(priceLimit, value) });
                        }}
                        className="jewelry-range absolute inset-x-0 top-1/2 z-20 h-8 w-full -translate-y-1/2 cursor-pointer appearance-none bg-transparent opacity-0"
                      />
                    </div>
                    <div className="mt-2 flex justify-between text-xs text-[#0D3830]/45">
                      <span>{formatCurrency(0, storeSettings as any, currencies as any)}</span>
                      <span>{formatCurrency(priceLimit, storeSettings as any, currencies as any)}</span>
                    </div>
                  </div>
                </div>

                {/* Brands */}
                {brands.length > 0 && (
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-[#0D3830] mb-3">Designers</label>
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
                            className="mr-2 accent-[#0D3830] focus:ring-[#0D3830]"
                          />
                          <span className="text-sm text-neutral-700">{brand.name}</span>
                          {brand.products_count && (
                            <span className="ml-auto text-xs text-neutral-500">({brand.products_count})</span>
                          )}
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Rating */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-[#0D3830] mb-3">Rating</label>
                  <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <label key={rating} className="flex items-center">
                        <input
                          type="radio"
                          name="rating"
                          checked={selectedRating === rating}
                          onChange={() => setSelectedRating(rating)}
                          className="mr-2 accent-[#0D3830] focus:ring-[#0D3830]"
                        />
                        <div className="flex items-center">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`h-4 w-4 ${star <= rating ? 'text-[#D4AF37] fill-[#D4AF37]' : 'text-neutral-300'}`}
                            />
                          ))}

                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Availability */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-[#0D3830] mb-3">Availability</label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="availability"
                        checked={availability === 'all'}
                        onChange={() => setAvailability('all')}
                        className="mr-2 accent-[#0D3830] focus:ring-[#0D3830]"
                      />
                      <span className="text-sm text-neutral-700">All Items</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="availability"
                        checked={availability === 'in_stock'}
                        onChange={() => setAvailability('in_stock')}
                        className="mr-2 accent-[#0D3830] focus:ring-[#0D3830]"
                      />
                      <span className="text-sm text-neutral-700">In Stock</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="availability"
                        checked={availability === 'out_of_stock'}
                        onChange={() => setAvailability('out_of_stock')}
                        className="mr-2 accent-[#0D3830] focus:ring-[#0D3830]"
                      />
                      <span className="text-sm text-neutral-700">Out of Stock</span>
                    </label>
                  </div>
                </div>

                <button
                  onClick={applyFilters}
                  className="w-full border border-[#0D3830] bg-[#0D3830] px-6 py-3 font-medium text-[#EAE0CB] transition-colors hover:bg-[#EAE0CB] hover:text-[#0D3830]"
                >
                  Apply Filters
                </button>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:w-3/4">
              {/* Toolbar */}
              <div className="mb-8 border border-[#0D3830]/15 bg-white p-5 shadow-[0_18px_45px_rgba(13,56,48,0.06)]">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => setShowFilters(!showFilters)}
                      className="flex items-center border border-[#0D3830] bg-[#EAE0CB] px-4 py-2.5 text-sm text-[#0D3830] transition-colors hover:bg-[#0D3830] hover:text-[#EAE0CB] lg:hidden"
                    >
                      <Filter className="mr-2 h-4 w-4" />
                      Filters
                    </button>

                    <div className="flex border border-[#0D3830]/15 bg-white p-1">
                      <button
                        onClick={() => setViewMode('grid')}
                        className={`flex h-10 w-10 items-center justify-center transition-colors ${viewMode === 'grid' ? 'bg-[#0D3830] text-[#EAE0CB]' : 'text-[#0D3830] hover:bg-white'}`}
                        title="Grid view"
                      >
                        <Grid className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setViewMode('list')}
                        className={`flex h-10 w-10 items-center justify-center transition-colors ${viewMode === 'list' ? 'bg-[#0D3830] text-[#EAE0CB]' : 'text-[#0D3830] hover:bg-white'}`}
                        title="List view"
                      >
                        <List className="h-4 w-4" />
                      </button>
                    </div>
                    <span className="text-sm text-[#0D3830]/65">
                      Showing {pagination.from}-{pagination.to} of {pagination.total} pieces
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="text-sm text-[#0D3830]/60">Sort by</label>
                    <select
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value);
                        const params: Record<string, any> = {};
                        if (searchQuery) params.search = searchQuery;
                        if (selectedCategories.length > 0) params.category = selectedCategories[0];
                        if (selectedBrands.length > 0) params.brands = selectedBrands.join(',');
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
                      className="border border-[#0D3830]/15 bg-white px-4 py-2.5 text-sm text-[#0D3830] outline-none transition-colors focus:border-[#0D3830]"
                    >
                      <option value="popularity">Most Popular</option>
                      <option value="newest">New Arrivals</option>
                      <option value="price_low_high">Price: Low to High</option>
                      <option value="price_high_low">Price: High to Low</option>
                      <option value="rating">Highest Rated</option>
                    </select>

                    <label className="text-sm text-[#0D3830]/60">Show</label>
                    <select
                      value={perPage}
                      onChange={(e) => {
                        const newPerPage = Number(e.target.value);
                        setPerPage(newPerPage);
                        const params: Record<string, any> = {};
                        if (searchQuery) params.search = searchQuery;
                        if (selectedCategories.length > 0) params.category = selectedCategories[0];
                        if (selectedBrands.length > 0) params.brands = selectedBrands.join(',');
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
                      className="border border-[#0D3830]/15 bg-white px-4 py-2.5 text-sm text-[#0D3830] outline-none transition-colors focus:border-[#0D3830]"
                    >
                      <option value={12}>12</option>
                      <option value={24}>24</option>
                      <option value={48}>48</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Products Grid/List */}
              {products.length > 0 ? (
                <div className={viewMode === 'grid'
                  ? 'grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3'
                  : 'space-y-6'
                }>
                  {products.map((product) => (
                    viewMode === 'list' ? (
                      <div key={product.id} className="group border border-[#0D3830]/15 bg-white transition-shadow duration-300 hover:shadow-[0_20px_50px_rgba(13,56,48,0.08)]">
                        <div className="relative flex flex-col md:min-h-[190px] md:flex-row">
                          <Link href={generateStoreUrl('store.product', store, { id: product.id })} className="relative block aspect-[5/4] overflow-hidden bg-stone-50 md:w-[230px] md:flex-none md:self-stretch">
                            <img
                              src={getImageUrl(product.cover_image) || `https://placehold.co/500x400/f5f5f5/0D3830?text=${encodeURIComponent(product.name)}`}
                              alt={product.name}
                              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            {product.sale_price && (
                              <span className="absolute left-4 top-4 bg-[#0D3830] px-3 py-1 text-xs font-medium text-[#EAE0CB]">
                                -{Math.round(((product.price - (product.sale_price || 0)) / product.price) * 100)}%
                              </span>
                            )}
                          </Link>
                          <div className="min-w-0 flex-1 p-5 md:p-6 md:pr-24">
                            <div className="flex min-w-0 gap-4">
                              <div className="min-w-0 flex-1">
                                <div className="mb-3 flex flex-wrap items-center gap-3 text-sm text-[#0D3830]/60">
                                  <span>{product.category?.name || 'Fine Jewelry'}</span>
                                  <span className="h-px w-8 bg-[#0D3830]/20" />
                                  <span>{product.stock > 0 ? 'In stock' : 'Made to order'}</span>
                                </div>
                                <Link href={generateStoreUrl('store.product', store, { id: product.id })}>
                                  <h3 className="font-serif text-2xl leading-tight text-[#0D3830] transition-opacity group-hover:opacity-75">{product.name}</h3>
                                </Link>
                                {(product.average_rating || product.total_reviews) && (
                                  <div className="mt-4 flex items-center gap-2">
                                    <div className="flex">
                                      {[1, 2, 3, 4, 5].map((star) => {
                                        const rating = product.average_rating || 0;
                                        return (
                                          <Star key={star} className={`h-4 w-4 ${star <= Math.floor(Number(rating)) ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-stone-200'}`} />
                                        );
                                      })}
                                    </div>
                                    <span className="text-sm text-[#0D3830]/55">{Number(product.average_rating || 0).toFixed(1)} · {product.total_reviews || 0} reviews</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="mt-4">
                              <div>
                                {product.sale_price ? (
                                  <div className="flex flex-wrap items-baseline gap-2">
                                    <span className="text-2xl font-semibold text-[#0D3830]">{formatCurrency(product.sale_price, storeSettings as any, currencies as any)}</span>
                                    <span className="text-sm text-stone-400 line-through">{formatCurrency(product.price, storeSettings as any, currencies as any)}</span>
                                  </div>
                                ) : (
                                  <span className="text-2xl font-semibold text-[#0D3830]">{formatCurrency(product.price, storeSettings as any, currencies as any)}</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2 px-5 pb-5 md:absolute md:bottom-5 md:right-5 md:flex-col md:p-0">
                            <Link
                              href={generateStoreUrl('store.product', store, { id: product.id })}
                              className="flex h-11 w-11 items-center justify-center border border-[#0D3830]/25 text-[#0D3830] transition-colors hover:border-[#0D3830] hover:bg-[#0D3830] hover:text-[#EAE0CB]"
                              title="View product"
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                            <WishlistButton productId={product.id} />
                            <CatalogPurchase><button
                              onClick={async () => {
                                const hasVariants = product.variants &&
                                  ((Array.isArray(product.variants) && product.variants.length > 0) ||
                                    (typeof product.variants === 'string' && product.variants.trim() !== '' && product.variants !== '[]'));
                                if (hasVariants) {
                                  router.visit(generateStoreUrl('store.product', store, { id: product.id }));
                                  return;
                                }
                                await addToCart(product as any);
                              }}
                              disabled={cartLoading || product.stock <= 0 || !product.is_active}
                              className="flex h-11 w-11 items-center justify-center border border-[#0D3830] bg-[#0D3830] text-[#EAE0CB] transition-colors hover:bg-[#EAE0CB] hover:text-[#0D3830] disabled:cursor-not-allowed disabled:opacity-50"
                              title="Add to cart"
                            >
                              <ShoppingBag className="h-4 w-4" />
                            </button></CatalogPurchase>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <JewelryProductCard
                        key={product.id}
                        product={product}
                        storeSettings={storeSettings}
                        currencies={currencies}
                      />
                    )
                  ))}
                </div>
              ) : (
                <div className="border border-[#0D3830]/15 bg-white py-16 text-center">
                  <div className="mb-6 text-[#0D3830]/50">
                    <Gem className="h-16 w-16 mx-auto mb-6 opacity-50" />
                    <h3 className="mb-3 font-serif text-2xl text-[#0D3830]">No jewelry found</h3>
                    <p className="text-neutral-600">Try adjusting your filters to discover more pieces</p>
                  </div>
                  <button
                    onClick={clearFilters}
                    className="bg-[#0D3830] px-6 py-3 font-medium text-[#EAE0CB] transition-colors hover:bg-[#EAE0CB] hover:text-[#0D3830]"
                  >
                    Clear all filters
                  </button>
                </div>
              )}

              {/* Pagination */}
              {pagination.last_page > 1 && (
                <div className="mt-12 border border-[#0D3830]/15 bg-white p-4 shadow-[0_18px_45px_rgba(13,56,48,0.06)]">
                  <nav className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      onClick={() => goToPage(pagination.current_page - 1)}
                      disabled={pagination.current_page === 1}
                      className="border border-[#0D3830]/20 px-4 py-2 text-sm text-[#0D3830] transition-colors hover:border-[#0D3830] hover:bg-[#0D3830] hover:text-[#EAE0CB] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Previous
                    </button>

                    {Array.from({ length: Math.min(5, pagination.last_page) }, (_, i) => {
                      const page = i + 1;
                      return (
                        <button
                          key={page}
                          onClick={() => goToPage(page)}
                          className={`px-4 py-2 border text-sm ${page === pagination.current_page
                            ? 'border-[#0D3830] bg-[#0D3830] text-[#EAE0CB]'
                            : 'border-[#0D3830]/20 text-[#0D3830] hover:border-[#0D3830] hover:bg-[#0D3830] hover:text-[#EAE0CB]'
                            }`}
                        >
                          {page}
                        </button>
                      );
                    })}

                    <button
                      onClick={() => goToPage(pagination.current_page + 1)}
                      disabled={pagination.current_page === pagination.last_page}
                      className="border border-[#0D3830]/20 px-4 py-2 text-sm text-[#0D3830] transition-colors hover:border-[#0D3830] hover:bg-[#0D3830] hover:text-[#EAE0CB] disabled:cursor-not-allowed disabled:opacity-50"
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

        <style>{`
          .jewelry-range { pointer-events: none; }
          .jewelry-range::-webkit-slider-runnable-track { height: 1px; background: transparent; }
          .jewelry-range::-moz-range-track { height: 1px; background: transparent; }
          .jewelry-range::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 24px;
            height: 24px;
            border-radius: 9999px;
            border: 0;
            background: transparent;
            cursor: pointer;
            margin-top: -11.5px;
            pointer-events: auto;
          }
          .jewelry-range::-moz-range-thumb {
            width: 24px;
            height: 24px;
            border-radius: 9999px;
            border: 0;
            background: transparent;
            cursor: pointer;
            pointer-events: auto;
          }
        `}</style>
      </StoreLayout>
    </>
  );
}
