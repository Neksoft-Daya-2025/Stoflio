import React, { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Clock, Eye, Filter, Grid, Heart, List, Search, Star } from 'lucide-react';
import WatchesProductCard from '@/components/store/watches/WatchesProductCard';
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
  slug?: string;
  category?: { id: number; name: string };
  stock: number;
  is_active: boolean;
  variants?: any;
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

interface WatchesProductsProps {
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
  if (!variants) {
    return false;
  }

  if (Array.isArray(variants)) {
    return variants.length > 0;
  }

  return typeof variants === 'string' && variants.trim() !== '' && variants !== '[]';
};

function WishlistButton({ productId }: { productId: number }) {
  const { toggleWishlist, isInWishlist, loading } = useWishlist();
  const isSaved = isInWishlist(productId);

  return (
    <button
      onClick={() => toggleWishlist(productId)}
      disabled={loading}
      className={`flex h-11 w-11 items-center justify-center rounded-sm border transition-colors duration-300 ${
        isSaved
          ? 'border-[#0A192F] bg-[#0A192F] text-white hover:border-[#C39F6F] hover:bg-[#C39F6F] hover:text-white'
          : 'border-[#CAD5E2] bg-white text-[#0A192F] hover:border-[#C39F6F] hover:bg-[#C39F6F] hover:text-white'
      } ${loading ? 'cursor-not-allowed opacity-60' : ''}`}
      title="Wishlist"
    >
      <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
    </button>
  );
}

export default function WatchesProducts({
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
}: WatchesProductsProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState(filters.search || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(filters.category ? [String(filters.category)] : []);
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

  const buildParams = (overrides: Record<string, any> = {}) => {
    const nextSearch = overrides.search ?? searchQuery;
    const nextCategories = overrides.categories ?? selectedCategories;
    const nextBrands = overrides.brands ?? selectedBrands;
    const nextPriceRange = overrides.priceRange ?? priceRange;
    const nextRating = overrides.rating ?? selectedRating;
    const nextAvailability = overrides.availability ?? availability;
    const nextSort = overrides.sort ?? sortBy;
    const nextPerPage = overrides.perPage ?? perPage;
    const params: Record<string, any> = {};

    if (String(nextSearch || '').trim()) params.search = String(nextSearch).trim();
    if (nextCategories.length > 0) params.category = nextCategories[0];
    if (nextBrands.length > 0) params.brands = nextBrands.join(',');
    if (nextPriceRange.min > 0) params.min_price = nextPriceRange.min;
    if (nextPriceRange.max < priceLimit) params.max_price = nextPriceRange.max;
    if (nextRating > 0) params.rating = nextRating;
    if (nextAvailability !== 'all') params.availability = nextAvailability;
    if (nextSort !== 'popularity') params.sort = nextSort;
    if (nextPerPage !== 12) params.per_page = nextPerPage;

    return params;
  };

  const applyFilters = () => {
    router.visit(generateStoreUrl('store.products', store), {
      data: buildParams(),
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
      <Head title={`Timepiece Collection - ${store.name || 'Watch Store'}`} />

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
          <section className="border-b border-[#CAD5E2] bg-[#F0F4F8]">
            <div className="container mx-auto px-4 py-4 sm:px-8 lg:px-12">
              <nav className="flex items-center gap-3 text-sm text-[#64748B]" aria-label="Breadcrumb">
                <Link href={generateStoreUrl('store.home', store)} className="transition-colors duration-300 hover:text-[#0A192F]">
                  Home
                </Link>
                <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
                  <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]"></span>
                </span>
                <span className="font-medium text-[#0A192F]">Products</span>
              </nav>
            </div>
          </section>

          <section className="bg-[#0A192F] py-16 text-white lg:py-20">
            <div className="container mx-auto px-4 sm:px-8 lg:px-12">
              <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
                <div>
                  <h1 className="font-serif text-5xl tracking-tight text-[#C39F6F] md:text-6xl">Luxury Timepieces</h1>
                </div>
                <div className="border-l border-[#C39F6F] pl-6">
                  <span className="block font-serif text-4xl text-[#C39F6F]">{pagination.total}</span>
                  <span className="mt-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#B8C2CF]">Timepieces</span>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white py-12 lg:py-16">
            <div className="container mx-auto px-4 sm:px-8 lg:px-12">
              <div className="flex flex-col gap-8 lg:flex-row">
                <aside className={`lg:w-[300px] xl:w-[330px] ${showFilters ? 'block' : 'hidden lg:block'}`}>
                  <div className="sticky top-24 rounded-sm border border-[#CAD5E2] bg-white p-5 shadow-[0_16px_40px_rgba(10,25,47,0.06)]">
                    <div className="mb-5 flex items-center justify-between border-b border-[#CAD5E2] pb-4">
                      <h2 className="font-serif text-2xl text-[#0A192F]">Refine</h2>
                      <button
                        onClick={clearFilters}
                        className="text-xs font-bold uppercase tracking-[0.16em] text-[#C39F6F] transition-colors duration-300 hover:text-[#0A192F]"
                      >
                        Clear
                      </button>
                    </div>

                    <div className="mb-5">
                      <label className="mb-2 block text-sm font-medium text-[#0A192F]">Search</label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                          placeholder="Search watches..."
                          className="w-full rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] py-2.5 pl-10 pr-4 text-sm text-[#0A192F] outline-none transition-colors duration-300 placeholder:text-[#64748B]/65 focus:border-[#C39F6F] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="mb-5">
                      <label className="mb-2 block text-sm font-medium text-[#0A192F]">Collections</label>
                      <div className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
                        {categories.map((category) => {
                          const categoryId = category.id.toString();
                          const selected = selectedCategories.includes(categoryId);

                          return (
                            <label
                              key={category.id}
                              className="flex cursor-pointer items-center gap-2 rounded-sm px-2 text-sm text-[#475569] transition-colors duration-300 hover:bg-[#F0F4F8] hover:text-[#0A192F]"
                            >
                              <input
                                type="checkbox"
                                checked={selected}
                                onChange={(e) => setSelectedCategories(e.target.checked ? [categoryId] : [])}
                                className="h-4 w-4 rounded-sm border-[#CAD5E2] accent-[#0A192F] focus:ring-[#C39F6F]"
                              />
                              <span className="min-w-0 flex-1 truncate">{category.name}</span>
                              {category.products_count !== undefined && (
                                <span className="text-xs text-[#64748B]">({category.products_count})</span>
                              )}
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mb-5" data-price-filter>
                      <label className="mb-2 block text-sm font-medium text-[#0A192F]">Price Range</label>
                      <div className="rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-4">
                        <div className="mb-5 flex items-center justify-between gap-3">
                          <span className="rounded-sm bg-white px-3 py-2 text-sm font-semibold text-[#0A192F]">
                            {formatCurrency(priceRange.min, storeSettings as any, currencies as any)}
                          </span>
                          <span className="rounded-sm bg-white px-3 py-2 text-sm font-semibold text-[#0A192F]">
                            {formatCurrency(priceRange.max, storeSettings as any, currencies as any)}
                          </span>
                        </div>
                        <div className="relative h-8">
                          <div className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[#CAD5E2]" />
                          <div
                            className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[#C39F6F]"
                            style={{ left: `${priceMinPercent}%`, width: `${Math.max(0, priceMaxPercent - priceMinPercent)}%` }}
                          />
                          <span
                            className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0A192F] bg-white shadow-[0_0_0_4px_rgba(211,158,130,0.25)]"
                            style={{ left: `${priceMinPercent}%` }}
                          />
                          <span
                            className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0A192F] bg-white shadow-[0_0_0_4px_rgba(211,158,130,0.25)]"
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
                            className={`watches-range absolute inset-x-0 top-1/2 h-8 w-full -translate-y-1/2 cursor-pointer appearance-none bg-transparent opacity-0 ${priceMinPercent > 90 ? 'z-30' : 'z-20'}`}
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
                            className="watches-range absolute inset-x-0 top-1/2 z-20 h-8 w-full -translate-y-1/2 cursor-pointer appearance-none bg-transparent opacity-0"
                          />
                        </div>
                        <div className="mt-2 flex justify-between text-xs text-[#64748B]">
                          <span>{formatCurrency(0, storeSettings as any, currencies as any)}</span>
                          <span>{formatCurrency(priceLimit, storeSettings as any, currencies as any)}</span>
                        </div>
                      </div>
                    </div>

                    {brands.length > 0 && (
                      <div className="mb-5">
                        <label className="mb-2 block text-sm font-medium text-[#0A192F]">Brands</label>
                        <div className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
                          {brands.map((brand) => {
                            const brandId = brand.id.toString();

                            return (
                              <label
                                key={brand.id}
                                className="flex cursor-pointer items-center gap-2 rounded-sm px-2 text-sm text-[#475569] transition-colors duration-300 hover:bg-[#F0F4F8] hover:text-[#0A192F]"
                              >
                                <input
                                  type="checkbox"
                                  checked={selectedBrands.includes(brandId)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedBrands([...selectedBrands, brandId]);
                                    } else {
                                      setSelectedBrands(selectedBrands.filter((id) => id !== brandId));
                                    }
                                  }}
                                  className="h-4 w-4 rounded-sm border-[#CAD5E2] accent-[#0A192F] focus:ring-[#C39F6F]"
                                />
                                <span className="min-w-0 flex-1 truncate">{brand.name}</span>
                                {brand.products_count !== undefined && (
                                  <span className="text-xs text-[#64748B]">({brand.products_count})</span>
                                )}
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="mb-5">
                      <label className="mb-2 block text-sm font-medium text-[#0A192F]">Rating</label>
                      <div className="space-y-1.5">
                        {[5, 4, 3, 2, 1].map((rating) => (
                          <label
                            key={rating}
                            className="flex cursor-pointer items-center gap-2 rounded-sm px-2 transition-colors duration-300 hover:bg-[#F0F4F8]"
                          >
                            <input
                              type="radio"
                              name="rating"
                              checked={selectedRating === rating}
                              onChange={() => setSelectedRating(rating)}
                              className="h-4 w-4 accent-[#0A192F] focus:ring-[#C39F6F]"
                            />
                            <span className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-4 w-4 ${star <= rating ? 'fill-[#C39F6F] text-[#C39F6F]' : 'text-[#CAD5E2]'}`}
                                />
                              ))}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="mb-2 block text-sm font-medium text-[#0A192F]">Availability</label>
                      <div className="space-y-1.5">
                        {[
                          ['all', 'All Timepieces'],
                          ['in_stock', 'In Stock'],
                          ['out_of_stock', 'Out of Stock']
                        ].map(([value, label]) => (
                          <label
                            key={value}
                            className="flex cursor-pointer items-center gap-2 rounded-sm px-2 text-sm text-[#475569] transition-colors duration-300 hover:bg-[#F0F4F8] hover:text-[#0A192F]"
                          >
                            <input
                              type="radio"
                              name="availability"
                              checked={availability === value}
                              onChange={() => setAvailability(value)}
                              className="h-4 w-4 accent-[#0A192F] focus:ring-[#C39F6F]"
                            />
                            <span>{label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={applyFilters}
                      className="w-full rounded-sm bg-[#0A192F] px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#C39F6F]"
                    >
                      Apply Filters
                    </button>
                  </div>
                </aside>

                <div className="min-w-0 flex-1">
                  <div className="mb-8 rounded-sm border border-[#CAD5E2] bg-white p-5 shadow-[0_12px_30px_rgba(10,25,47,0.05)]">
                    <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          onClick={() => setShowFilters(!showFilters)}
                        className="flex items-center rounded-sm border border-[#CAD5E2] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0A192F] transition-colors duration-300 hover:border-[#C39F6F] hover:text-[#C39F6F] lg:hidden"
                        >
                          <Filter className="mr-2 h-4 w-4" />
                          Filters
                        </button>

                        <div className="flex rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-1">
                          <button
                            onClick={() => setViewMode('grid')}
                            className={`flex h-10 w-10 items-center justify-center rounded-sm transition-colors duration-300 ${
                              viewMode === 'grid' ? 'bg-[#0A192F] text-white' : 'text-[#64748B] hover:bg-white hover:text-[#0A192F]'
                            }`}
                          >
                            <Grid className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setViewMode('list')}
                            className={`flex h-10 w-10 items-center justify-center rounded-sm transition-colors duration-300 ${
                              viewMode === 'list' ? 'bg-[#0A192F] text-white' : 'text-[#64748B] hover:bg-white hover:text-[#0A192F]'
                            }`}
                          >
                            <List className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <label className="flex items-center gap-2 text-sm text-[#64748B]">
                          <span>Sort</span>
                          <select
                            value={sortBy}
                            onChange={(e) => {
                              const nextSort = e.target.value;
                              setSortBy(nextSort);
                              router.visit(generateStoreUrl('store.products', store), {
                                data: buildParams({ sort: nextSort }),
                                preserveState: true,
                                preserveScroll: true
                              });
                            }}
                            className="rounded-sm border border-[#CAD5E2] bg-white px-3 py-2 text-sm text-[#0A192F] outline-none transition-colors duration-300 focus:border-[#C39F6F]"
                          >
                            <option value="popularity">Most Popular</option>
                            <option value="newest">New Arrivals</option>
                            <option value="price_low_high">Price: Low to High</option>
                            <option value="price_high_low">Price: High to Low</option>
                            <option value="rating">Highest Rated</option>
                          </select>
                        </label>

                        <label className="flex items-center gap-2 text-sm text-[#64748B]">
                          <span>Show</span>
                          <select
                            value={perPage}
                            onChange={(e) => {
                              const nextPerPage = Number(e.target.value);
                              setPerPage(nextPerPage);
                              router.visit(generateStoreUrl('store.products', store), {
                                data: buildParams({ perPage: nextPerPage }),
                                preserveState: true,
                                preserveScroll: true
                              });
                            }}
                            className="rounded-sm border border-[#CAD5E2] bg-white px-3 py-2 text-sm text-[#0A192F] outline-none transition-colors duration-300 focus:border-[#C39F6F]"
                          >
                            <option value={12}>12</option>
                            <option value={24}>24</option>
                            <option value={48}>48</option>
                          </select>
                        </label>
                      </div>
                    </div>

                    <p className="mt-4 text-sm text-[#64748B]">
                      Showing {pagination.from}-{pagination.to} of {pagination.total} timepieces
                    </p>
                  </div>

                  {products.length > 0 ? (
                    <div className={viewMode === 'grid' ? 'grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3' : 'space-y-5'}>
                      {products.map((product) => {
                        const rating = Number(product.average_rating || product.rating || 0);
                        const reviews = product.total_reviews || product.reviews_count || 0;
                        const hasDiscount = product.sale_price && Number(product.sale_price) < Number(product.price);
                        const discountPercentage = hasDiscount
                          ? Math.round(((Number(product.price) - Number(product.sale_price)) / Number(product.price)) * 100)
                          : 0;
                        const productUrl = generateStoreUrl('store.product', store, { id: product.id });
                        const hasVariants = hasProductVariants(product.variants);

                        return viewMode === 'list' ? (
                          <article
                            key={product.id}
                            className="group overflow-hidden rounded-sm border border-[#CAD5E2] bg-white shadow-[0_14px_34px_rgba(10,25,47,0.05)] transition-all duration-300 hover:border-[#C39F6F] hover:shadow-[0_20px_48px_rgba(10,25,47,0.11)]"
                          >
                            <div className="grid gap-0 lg:grid-cols-[250px_minmax(0,1fr)]">
                              <Link href={productUrl} className="relative block min-h-[250px] overflow-hidden bg-[#F0F4F8] lg:border-r lg:border-[#CAD5E2]">
                                <img
                                  src={getImageUrl(product.cover_image) || `https://placehold.co/420x420/F0F4F8/0A192F?text=${encodeURIComponent(product.name)}`}
                                  alt={product.name}
                                  className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = `https://placehold.co/420x420/F0F4F8/0A192F?text=${encodeURIComponent(product.name)}`;
                                  }}
                                />
                                {hasDiscount && (
                                  <span className="absolute left-4 top-4 rounded-sm bg-[#C39F6F] px-3 py-1 text-xs font-bold text-white">
                                    -{discountPercentage}%
                                  </span>
                                )}
                              </Link>

                              <div className="flex min-h-[250px] flex-col justify-between p-6 lg:p-7">
                                <div>
                                  <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-[#64748B]">
                                    <span>{product.category?.name || 'Timepiece'}</span>
                                    <span className="h-[1px] w-8 bg-[#CAD5E2]"></span>
                                    <span className={product.stock > 0 ? 'text-[#0A192F]' : 'text-[#C39F6F]'}>
                                      {product.stock > 0 ? 'In stock' : 'Made to order'}
                                    </span>
                                    {hasVariants && (
                                      <span className="rounded-sm bg-[#F0F4F8] px-2.5 py-1 text-xs font-medium text-[#0A192F]">
                                        Options
                                      </span>
                                    )}
                                  </div>

                                  <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_190px] md:items-start">
                                    <div>
                                      <Link href={productUrl}>
                                        <h3 className="font-serif text-2xl leading-tight text-[#0A192F] transition-colors duration-300 group-hover:text-[#C39F6F]">
                                          {product.name}
                                        </h3>
                                      </Link>

                                      <div className="mt-3 flex flex-wrap items-center gap-3">
                                        <div className="flex items-center">
                                          {[1, 2, 3, 4, 5].map((star) => (
                                            <Star
                                              key={star}
                                              className={`h-4 w-4 ${star <= Math.floor(rating) ? 'fill-[#C39F6F] text-[#C39F6F]' : 'text-[#CAD5E2]'}`}
                                            />
                                          ))}
                                        </div>
                                        <span className="text-sm text-[#64748B]">{rating.toFixed(1)} · {reviews} reviews</span>
                                      </div>
                                    </div>

                                    <div className="border-l-0 border-[#CAD5E2] md:border-l md:pl-5">
                                      <span className="mt-1 block font-serif text-3xl text-[#0A192F]">
                                        {formatCurrency(product.sale_price || product.price, storeSettings as any, currencies as any)}
                                      </span>
                                      {hasDiscount && (
                                        <span className="mt-1 block text-sm font-medium text-[#94A3B8] line-through">
                                          {formatCurrency(product.price, storeSettings as any, currencies as any)}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                <div className="mt-7 flex flex-wrap items-center gap-3">
                                  <Link
                                    href={productUrl}
                                    className="flex h-11 w-11 items-center justify-center rounded-sm border border-[#CAD5E2] bg-white text-[#0A192F] transition-colors duration-300 hover:border-[#C39F6F] hover:bg-[#C39F6F] hover:text-white"
                                    title="View"
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Link>
                                  <WishlistButton productId={product.id} />
                                  <AddToCartButton
                                    product={product as any}
                                    store={store}
                                    isShowOption={hasVariants}
                                    className="flex h-11 w-11 items-center justify-center rounded-sm border border-[#0A192F] bg-[#0A192F] p-0 text-[0px] text-white transition-colors duration-300 hover:border-[#C39F6F] hover:bg-[#C39F6F] [&>svg]:mr-0"
                                  />
                                </div>
                              </div>
                            </div>
                          </article>
                        ) : (
                          <WatchesProductCard
                            key={product.id}
                            product={product as any}
                            store={store}
                            storeSettings={storeSettings}
                            currencies={currencies}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] px-6 py-20 text-center">
                      <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-sm bg-[#0A192F] text-[#C39F6F]">
                        <Clock className="h-7 w-7" />
                      </div>
                      <h3 className="font-serif text-3xl text-[#0A192F]">No timepieces found</h3>
                      <p className="mt-3 text-sm text-[#64748B]">Try adjusting the filters to discover more watches.</p>
                      <button
                        onClick={clearFilters}
                        className="mt-7 rounded-sm bg-[#0A192F] px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#C39F6F]"
                      >
                        Clear Filters
                      </button>
                    </div>
                  )}

                  {pagination.last_page > 1 && (
                    <div className="mt-12 rounded-sm border border-[#CAD5E2] bg-white p-4 shadow-[0_12px_30px_rgba(10,25,47,0.05)]">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-[#64748B]">
                          Page {pagination.current_page} of {pagination.last_page}
                        </p>
                        <nav className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => goToPage(pagination.current_page - 1)}
                            disabled={pagination.current_page === 1}
                            className="rounded-sm border border-[#CAD5E2] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#0A192F] transition-colors duration-300 hover:border-[#C39F6F] hover:text-[#C39F6F] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Previous
                          </button>

                          {Array.from({ length: Math.min(5, pagination.last_page) }, (_, index) => {
                            const page = index + 1;

                            return (
                              <button
                                key={page}
                                onClick={() => goToPage(page)}
                                className={`rounded-sm border px-4 py-2 text-sm transition-colors duration-300 ${
                                  page === pagination.current_page
                                    ? 'border-[#0A192F] bg-[#0A192F] text-white'
                                    : 'border-[#CAD5E2] text-[#0A192F] hover:border-[#C39F6F] hover:bg-[#C39F6F] hover:text-white'
                                }`}
                              >
                                {page}
                              </button>
                            );
                          })}

                          <button
                            onClick={() => goToPage(pagination.current_page + 1)}
                            disabled={pagination.current_page === pagination.last_page}
                            className="rounded-sm border border-[#CAD5E2] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#0A192F] transition-colors duration-300 hover:border-[#C39F6F] hover:text-[#C39F6F] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Next
                          </button>
                        </nav>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </main>

        <style>{`
          .watches-range { pointer-events: none; }
          .watches-range::-webkit-slider-runnable-track { height: 1px; background: transparent; }
          .watches-range::-moz-range-track { height: 1px; background: transparent; }
          .watches-range::-webkit-slider-thumb {
            pointer-events: auto;
            height: 24px;
            width: 24px;
            border-radius: 2px;
            border: 0;
            background: transparent;
            appearance: none;
          }
          .watches-range::-moz-range-thumb {
            pointer-events: auto;
            height: 24px;
            width: 24px;
            border-radius: 2px;
            border: 0;
            background: transparent;
          }
        `}</style>
      </StoreLayout>
    </>
  );
}
