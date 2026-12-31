import CatalogPurchase from '@/components/store/CatalogPurchase';
import React, { useState, useMemo, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { PerfumeProductCard } from '@/components/store/perfume-fragrances';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { CartProvider } from '@/contexts/CartContext';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import { toast } from '@/components/custom-toast';
import { Star, ShoppingCart, Settings, Heart, Plus, Minus, X } from 'lucide-react';

interface PerfumeProductDetailProps {
  product: any;
  relatedProducts?: any[];
  store: any;
  storeContent?: any;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

function PerfumeProductDetailContent({
  product,
  relatedProducts = [],
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: PerfumeProductDetailProps) {
  const { props } = usePage<any>();
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];
  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

  const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();
  const { addToCart, loading: cartLoading } = useCart();

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [productReviews, setProductReviews] = useState(product.reviews || []);
  const [totalReviews, setTotalReviews] = useState(product.total_reviews || 0);
  const [averageRating, setAverageRating] = useState(product.average_rating || 0);

  React.useEffect(() => {
    if (showReviewModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showReviewModal]);

  const isProductInWishlist = isInWishlist(product.id);
  const isOutOfStock = !product.is_active || product.stock <= 0;

  // Parse custom fields safely
  const customFields = (() => {
    if (!product.custom_fields) return [];
    if (Array.isArray(product.custom_fields)) return product.custom_fields;
    if (typeof product.custom_fields === 'object') {
      return Object.entries(product.custom_fields).map(([key, value]) => ({
        name: key,
        value: value
      }));
    }
    try {
      const parsed = JSON.parse(product.custom_fields);
      if (Array.isArray(parsed)) return parsed;
      if (typeof parsed === 'object') {
        return Object.entries(parsed).map(([key, value]) => ({
          name: key,
          value: value
        }));
      }
      return [];
    } catch (error) {
      return [];
    }
  })();

  const hasCustomFields = customFields && customFields.length > 0;

  const tabs = useMemo(() => [
    { key: 'description', label: 'Description', enabled: Boolean(product.description) },
    { key: 'specifications', label: 'Specifications', enabled: Boolean(product.specifications) },
    { key: 'details', label: 'Details', enabled: Boolean(product.details || hasCustomFields) },
    { key: 'reviews', label: 'Reviews', enabled: true },
  ].filter((t) => t.enabled), [product.description, product.specifications, product.details, hasCustomFields]);

  useEffect(() => {
    if (!tabs.some((t) => t.key === activeTab)) {
      setActiveTab(tabs[0]?.key || 'reviews');
    }
  }, [tabs]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewRating === 0) { toast.error('Please select a rating'); return; }
    setIsSubmittingReview(true);
    try {
      const response = await fetch(route('api.reviews.store'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({ product_id: product.id, rating: reviewRating, title: reviewTitle, content: reviewContent })
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Thank you for your review!');
        const newReview = { id: Date.now(), rating: reviewRating, title: reviewTitle, content: reviewContent, customer_name: data.review?.customer_name || 'You', created_at: 'Just now', store_response: null };
        setProductReviews((prev: any[]) => {
          const updated = [newReview, ...prev];
          setAverageRating(updated.reduce((s, r) => s + r.rating, 0) / updated.length);
          return updated;
        });
        setTotalReviews((prev: number) => prev + 1);
        setReviewRating(0); setReviewTitle(''); setReviewContent('');
        setShowReviewModal(false);
      } else {
        toast.error(data.message || 'Failed to submit review');
      }
    } catch { toast.error('Failed to submit review. Please try again.'); }
    finally { setIsSubmittingReview(false); }
  };

  const productImages = (() => {
    let images = [];

    // Parse additional images first if they exist (comma-separated)
    if (product.images) {
      const imageUrls = product.images.split(',').map((url: string) => url.trim()).filter((url: string) => url && url !== '');
      images.push(...imageUrls);
    }

    // Add cover image if it exists and not already included
    if (product.cover_image && !images.includes(product.cover_image)) {
      images.unshift(product.cover_image);
    }

    // Remove any empty or invalid URLs
    images = images.filter(url => url && url.trim() !== '');

    // Fallback to placeholder if no images
    if (images.length === 0) {
      images.push(`https://placehold.co/600x600/fafaf9/7c3aed?text=${encodeURIComponent(product.name)}`);
    }

    return images;
  })();
  const productVariants = (() => {
    if (!product.variants) return [];
    if (Array.isArray(product.variants)) return product.variants;
    try {
      return JSON.parse(product.variants);
    } catch (error) {
      return [];
    }
  })();

  const hasVariants = productVariants && productVariants.length > 0;
  const allVariantsSelected = !hasVariants ||
    (productVariants && productVariants.length > 0 && productVariants.every((variant: any) =>
      selectedVariants[variant.name as keyof typeof selectedVariants] !== undefined &&
      selectedVariants[variant.name as keyof typeof selectedVariants] !== null &&
      selectedVariants[variant.name as keyof typeof selectedVariants] !== ''
    ));

  const handleVariantChange = (variantName: string, value: string) => {
    setSelectedVariants(prev => ({
      ...prev,
      [variantName]: value
    }));
  };

  const getVariantPrices = () => {
    if (!hasVariants) {
      return {
        price: parseFloat(String(product.price)),
        sale_price: product.sale_price ? parseFloat(String(product.sale_price)) : null,
        stock: product.stock
      };
    }

    const variantOptions = (() => {
      if (!product.variant_options) return [];
      if (Array.isArray(product.variant_options)) return product.variant_options;
      try { return JSON.parse(product.variant_options as any); } catch { return []; }
    })();

    const allSelected = productVariants.every((variant: any) =>
      selectedVariants[variant.name as keyof typeof selectedVariants] !== undefined &&
      selectedVariants[variant.name as keyof typeof selectedVariants] !== null &&
      selectedVariants[variant.name as keyof typeof selectedVariants] !== ''
    );

    if (!allSelected) {
      return {
        price: parseFloat(String(product.price)),
        sale_price: product.sale_price ? parseFloat(String(product.sale_price)) : null,
        stock: product.stock,
        incomplete: true
      };
    }

    const comboParts = productVariants.map((v: any) => selectedVariants[v.name as keyof typeof selectedVariants]);
    const comboName = comboParts.join(' - ');

    const matchingOption = variantOptions.find((opt: any) =>
      opt.name?.toLowerCase() === comboName.toLowerCase() ||
      opt.name?.toLowerCase() === comboParts.join('-').toLowerCase() ||
      opt.variant?.toLowerCase() === comboName.toLowerCase()
    );

    if (matchingOption) {
      const vPrice = parseFloat(matchingOption.price);
      const vSalePrice = matchingOption.sale_price ? parseFloat(matchingOption.sale_price) : null;
      return {
        price: vPrice > 0 ? vPrice : parseFloat(String(product.price)),
        sale_price: (vSalePrice && vSalePrice > 0) ? vSalePrice : null,
        stock: matchingOption.stock !== undefined ? parseInt(matchingOption.stock) : (matchingOption.quantity !== undefined ? parseInt(matchingOption.quantity) : product.stock)
      };
    }

    return {
      price: parseFloat(String(product.price)),
      sale_price: product.sale_price ? parseFloat(String(product.sale_price)) : null,
      stock: product.stock
    };
  };

  const { price: displayPrice, sale_price: displaySalePrice, stock: displayStock } = getVariantPrices();
  const isInStock = (displayStock !== undefined ? displayStock : product.stock) > 0 && product.is_active;
  const isDisplayOnSale = displaySalePrice !== null && displaySalePrice !== undefined && displaySalePrice > 0 && displaySalePrice < displayPrice;
  const discountPercentage = isDisplayOnSale ? Math.round(((displayPrice - displaySalePrice) / displayPrice) * 100) : 0;

  const handleAddToCart = async () => {
    if (!isInStock || !allVariantsSelected) return;
    await addToCart(product, selectedVariants, quantity);
  };

  return (
    <>
      <Head title={`${product.name} - ${store.name}`} />

      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
        storeContent={storeContent}
        store={store}
        storeId={store.id}
        theme={store.theme}
      >
        <main className="min-h-screen bg-white" style={{ '--primary': primaryColor } as any}>
        {/* Breadcrumb */}
        <section className="border-b border-[var(--primary)]/10 bg-[#F5EDE6] py-4">
          <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
            <div className="max-w-[1400px] mx-auto">
              <nav className="flex items-center text-sm font-light overflow-x-auto no-scrollbar">
                <Link href={generateStoreUrl('store.home', store)} className="text-gray-600 hover:text-[var(--primary)] transition-colors whitespace-nowrap">Home</Link>
                <span className="mx-3 text-gray-400 shrink-0">/</span>
                <Link href={generateStoreUrl('store.products', store)} className="text-gray-600 hover:text-[var(--primary)] transition-colors whitespace-nowrap">Products</Link>
                <span className="mx-3 text-gray-400 shrink-0">/</span>
                {product.category && (
                  <>
                    <Link href={generateStoreUrl('store.products', store) + '?category=' + product.category?.id} className="text-gray-600 hover:text-[var(--primary)] transition-colors whitespace-nowrap">{product.category?.name}</Link>
                    <span className="mx-3 text-gray-400 shrink-0">/</span>
                  </>
                )}
                <span className="text-[var(--primary)] font-medium truncate">{product.name}</span>
              </nav>
            </div>
          </div>
        </section>

        {/* Banner */}
        <section className="bg-[var(--primary)] py-16 lg:py-20">
          <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
            <div className="max-w-[1400px] mx-auto text-center">
              <h1 className="text-4xl lg:text-5xl font-serif text-[#F5EDE6]">{product.name}</h1>
            </div>
          </div>
        </section>

        {/* Product Detail */}
        <section className="py-16 bg-white">
          <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
            <div className="max-w-[1400px] mx-auto">
              <div className="grid lg:grid-cols-2 gap-12 xl:gap-16 items-start">

                {/* Product Images */}
                <div className="flex flex-col-reverse lg:flex-row gap-3 lg:sticky lg:top-8 lg:self-start min-w-0 w-full">
                  {/* Thumbnails - below on mobile, left on desktop */}
                  {productImages.length > 1 && (
                    <div className="flex flex-row lg:flex-col gap-2 w-full max-w-full lg:w-16 overflow-x-auto lg:overflow-visible shrink-0 pb-2 lg:pb-0 scrollbar-thin">
                      {productImages.map((image, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedImage(index)}
                          className={`w-16 h-16 shrink-0 overflow-hidden rounded-sm border transition-colors duration-200 ${selectedImage === index ? 'border-[var(--primary)]' : 'border-transparent hover:border-[var(--primary)]/40'}`}
                        >
                          <img
                            src={getImageUrl(image) || `https://placehold.co/64x64/F5EDE6/B5603E?text=${index + 1}`}
                            alt={`${product.name} ${index + 1}`}
                            className="w-full h-full object-cover bg-[#F5EDE6]"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                  {/* Main image */}
                  <div className="flex-1 overflow-hidden rounded-sm bg-[#F5EDE6] w-full min-w-0">
                    <img
                      src={getImageUrl(productImages[selectedImage]) || `https://placehold.co/600x700/F5EDE6/B5603E?text=${encodeURIComponent(product.name)}`}
                      alt={product.name}
                      className="w-full h-full object-cover aspect-[4/5]"
                    />
                  </div>
                </div>

                {/* Product Info */}
                <div className="flex flex-col gap-6 py-2">

                  {/* Category + Brand */}
                  <div className="flex items-center gap-2">
                    {product.category && (
                      <Link
                        href={generateStoreUrl('store.products', store) + '?category=' + product.category?.id}
                        className="text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--primary)] transition-colors duration-200"
                      >
                        {product.category?.name}
                      </Link>
                    )}
                    {product.category && product.brand && (
                      <span className="text-gray-300 text-xs">·</span>
                    )}
                    {product.brand && (
                      <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--primary)]">
                        {product.brand}
                      </span>
                    )}
                  </div>

                  {/* Product Name */}
                  <div>
                    <h2 className="font-serif text-3xl lg:text-4xl text-[#1A1A1A] leading-tight">{product.name}</h2>
                  </div>

                  {/* Rating + Review count */}
                  {(averageRating > 0 || totalReviews > 0) && (
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <svg key={i} className={`w-3.5 h-3.5 ${i < Math.floor(Number(averageRating)) ? 'fill-[var(--primary)]' : 'fill-gray-200'}`} viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      <span className="text-xs text-gray-400 font-light">
                        {Number(averageRating).toFixed(1)} <span className="mx-1 text-gray-300">·</span> {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
                      </span>
                    </div>
                  )}

                  {/* Price */}
                  <div className="flex items-baseline gap-3">
                    {isDisplayOnSale ? (
                      <>
                        <span className="font-serif text-3xl text-[var(--primary)]">
                          {formatCurrency(displaySalePrice as any, storeSettings as any, currencies as any)}
                        </span>
                        <span className="text-sm text-gray-400 line-through font-light">
                          {formatCurrency(displayPrice as any, storeSettings as any, currencies as any)}
                        </span>
                        <span className="inline-block bg-[var(--primary)] text-white px-2 py-0.5 text-[10px] font-bold tracking-[0.15em] uppercase rounded-sm">
                          -{discountPercentage}% OFF
                        </span>
                      </>
                    ) : (
                      <span className="font-serif text-3xl text-[var(--primary)]">
                        {formatCurrency(displayPrice as any, storeSettings as any, currencies as any)}
                      </span>
                    )}
                  </div>

                  {/* Divider */}
                  <div className="border-t border-[var(--primary)]/10" />

                  {/* Description */}
                  {product.description && (
                    <p className="text-sm text-gray-500 font-light leading-relaxed">
                      {product.description.replace(/<[^>]*>/g, '').substring(0, 220)}
                      {product.description.replace(/<[^>]*>/g, '').length > 220 ? '...' : ''}
                    </p>
                  )}

                  {/* Variants */}
                  {hasVariants && productVariants && (
                    <div className="flex flex-col gap-5">
                      {productVariants.map((variant: any) => (
                        <div key={variant.name}>
                          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#1A1A1A] mb-2.5">
                            {variant.name}
                            {selectedVariants[variant.name as keyof typeof selectedVariants] && (
                              <span className="ml-2 font-light normal-case tracking-normal text-gray-400 text-xs">
                                — {selectedVariants[variant.name as keyof typeof selectedVariants] as string}
                              </span>
                            )}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {variant.values.map((value: string, index: number) => (
                              <button
                                key={`${variant.name}-${index}`}
                                onClick={() => handleVariantChange(variant.name, value)}
                                className={`px-4 py-2 text-xs font-medium rounded-sm border transition-colors duration-200 ${
                                  selectedVariants[variant.name as keyof typeof selectedVariants] === value
                                    ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                                    : 'border-gray-200 text-gray-500 hover:border-[var(--primary)] hover:text-[var(--primary)]'
                                }`}
                              >
                                {String(value)}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Stock indicator below row */}
                  {displayStock !== undefined && (
                    <p className={`text-xs font-light ${
                      displayStock > 0 ? 'text-green-600' : 'text-red-500'
                    }`}>
                      {displayStock > 0 ? `${displayStock} items in stock` : 'Out of stock'}
                    </p>
                  )}

                  {/* Qty + Add to Cart + Wishlist — single row */}
                  <div className="flex items-center gap-3">

                    {/* Qty stepper — cart page style */}
                    <div className="flex items-center border border-[var(--primary)]/20 rounded-sm overflow-hidden shrink-0">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                        className="flex h-11 w-11 items-center justify-center text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="flex h-11 w-11 items-center justify-center border-x border-[var(--primary)]/20 text-sm font-semibold text-[#1A1A1A]">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        disabled={displayStock !== null && quantity >= displayStock}
                        className="flex h-11 w-11 items-center justify-center text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Add to Cart / Select Options */}
                    <CatalogPurchase><button
                      onClick={handleAddToCart}
                      disabled={cartLoading || !isInStock || (hasVariants && !allVariantsSelected)}
                      className={`flex-1 h-11 rounded-sm border flex items-center justify-center gap-2 transition-all duration-500 ${
                        !isInStock || (hasVariants && !allVariantsSelected)
                          ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                          : 'bg-[var(--primary)] border-[var(--primary)] text-white hover:bg-transparent hover:text-[var(--primary)]'
                      } ${cartLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {hasVariants && !allVariantsSelected
                        ? <Settings className="h-4 w-4 shrink-0" />
                        : <ShoppingCart className="h-4 w-4 shrink-0" />}
                      <span className="hidden sm:inline text-[11px] font-bold tracking-[0.15em] uppercase">
                        {!isInStock ? 'Out of Stock'
                          : hasVariants && !allVariantsSelected ? 'Select Options'
                          : cartLoading ? 'Adding...'
                          : 'Add to Cart'}
                      </span>
                    </button></CatalogPurchase>

                    {/* Wishlist */}
                    <button
                      onClick={async () => await toggleWishlist(product.id)}
                      disabled={wishlistLoading}
                      title={isProductInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
                      className={`h-11 w-11 shrink-0 rounded-sm border flex items-center justify-center transition-all duration-500 ${
                        isProductInWishlist
                          ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                          : 'bg-transparent border-[var(--primary)]/30 text-[var(--primary)] hover:bg-[var(--primary)] hover:border-[var(--primary)] hover:text-white'
                      } ${wishlistLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <Heart className={`h-4 w-4 ${isProductInWishlist ? 'fill-current' : ''}`} />
                    </button>

                  </div>

                  {/* Tabs */}
                  <div className="border-t border-[var(--primary)]/10 pt-6">
                    <div className="grid grid-cols-2 gap-2 rounded-sm bg-[#F5EDE6] p-2 xl:grid-cols-4">
                      {tabs.map((tab) => (
                        <button
                          key={tab.key}
                          onClick={() => setActiveTab(tab.key)}
                          className={`rounded-sm px-2 py-2.5 text-xs font-medium transition-colors duration-300 sm:px-3 sm:text-sm ${
                            activeTab === tab.key
                              ? 'bg-[var(--primary)] text-white'
                              : 'text-[#1A1A1A] hover:bg-white hover:text-[var(--primary)]'
                          }`}
                        >
                          {tab.key === 'reviews' ? `Reviews (${totalReviews || 0})` : tab.label}
                        </button>
                      ))}
                    </div>

                    <div className="mt-4 rounded-sm border border-[var(--primary)]/15 bg-white p-5">
                      {activeTab === 'description' && (
                        <div
                          className="prose max-w-none overflow-y-auto pr-2 prose-headings:font-serif prose-headings:text-[#1A1A1A] prose-p:font-light prose-p:leading-8 prose-a:text-[var(--primary)] [&>*]:max-h-none max-h-[520px]"
                          dangerouslySetInnerHTML={{ __html: product.description || '<p class="text-gray-400 text-sm">No description available.</p>' }}
                        />
                      )}

                      {activeTab === 'specifications' && (
                        <div
                          className="prose max-w-none overflow-y-auto pr-2 prose-headings:font-serif prose-headings:text-[#1A1A1A] prose-p:font-light prose-p:leading-8 max-h-[520px]"
                          dangerouslySetInnerHTML={{ __html: product.specifications || '<p class="text-gray-400 text-sm">No specifications available.</p>' }}
                        />
                      )}

                      {activeTab === 'details' && (
                        <div className="overflow-y-auto pr-2 max-h-[520px]">
                          {product.details && (
                            <div className="prose max-w-none prose-headings:font-serif prose-headings:text-[#1A1A1A] prose-p:font-light prose-p:leading-8" dangerouslySetInnerHTML={{ __html: product.details }} />
                          )}
                          {hasCustomFields && (
                            <div className="mt-4 grid gap-3 sm:grid-cols-2">
                              {customFields.map((field: any, index: number) => (
                                <div key={index} className="rounded-sm border border-[var(--primary)]/15 bg-[#F5EDE6] p-4">
                                  <span className="block text-xs text-gray-500">{field.name || field.label || `Detail ${index + 1}`}</span>
                                  <span className="mt-1 block text-sm font-medium text-[#1A1A1A]">
                                    {typeof field.value === 'object' ? JSON.stringify(field.value) : field.value || 'N/A'}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                          {!product.details && !hasCustomFields && (
                            <p className="text-sm text-gray-400">No details available.</p>
                          )}
                        </div>
                      )}

                      {activeTab === 'reviews' && (
                        <div>
                          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                              <div className="flex">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star key={star} className={`h-5 w-5 ${star <= Math.floor(Number(averageRating || 0)) ? 'fill-[var(--primary)] text-[var(--primary)]' : 'text-gray-200'}`} />
                                ))}
                              </div>
                              <span className="text-sm text-gray-400 font-light">Based on {totalReviews || 0} reviews</span>
                            </div>
                            <button
                              onClick={() => {
                                if (!isLoggedIn) { window.location.href = generateStoreUrl('store.login', store); return; }
                                setShowReviewModal(true);
                              }}
                              className="rounded-sm border border-[var(--primary)] bg-[var(--primary)] px-5 py-2.5 text-xs font-bold tracking-[0.15em] uppercase text-white transition-all duration-500 hover:bg-transparent hover:text-[var(--primary)]"
                            >
                              Write a Review
                            </button>
                          </div>

                          <div className="space-y-4 overflow-y-auto pr-2 max-h-[520px]">
                            {productReviews.length > 0 ? (
                              productReviews.map((review: any, index: number) => (
                                <div key={review.id || index} className="rounded-sm border border-[var(--primary)]/15 bg-white p-5">
                                  <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                      <div className="flex">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                          <Star key={star} className={`h-4 w-4 ${star <= (review.rating || 0) ? 'fill-[var(--primary)] text-[var(--primary)]' : 'text-gray-200'}`} />
                                        ))}
                                      </div>
                                      {review.title && <h3 className="mt-2 font-serif text-base text-[#1A1A1A]">{review.title}</h3>}
                                      <p className="mt-1 text-xs text-gray-400">{review.customer_name || 'Anonymous'}</p>
                                    </div>
                                    {review.created_at && (
                                      <span className="text-xs text-gray-400">
                                        {(() => { try { const d = new Date(review.created_at); return isNaN(d.getTime()) ? review.created_at : d.toLocaleDateString(); } catch { return review.created_at; } })()}
                                      </span>
                                    )}
                                  </div>
                                  <p className="mt-3 text-sm font-light leading-7 text-gray-500">{review.content || review.comment || ''}</p>
                                  {review.store_response && (
                                    <div className="mt-4 border-l-2 border-[var(--primary)] bg-[#F5EDE6] p-4">
                                      <span className="text-xs font-medium text-[#1A1A1A]">Store Response</span>
                                      <p className="mt-1 text-sm text-gray-500">{review.store_response}</p>
                                    </div>
                                  )}
                                </div>
                              ))
                            ) : (
                              <div className="rounded-sm border border-[var(--primary)]/15 bg-white p-8 text-center">
                                <p className="text-sm text-gray-400">No reviews yet. Be the first to review this product.</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </section>


        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="border-t border-[var(--primary)]/10 bg-[#F5EDE6] py-16 lg:py-20">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <div className="text-center mb-12">
                  <h2 className="font-serif text-4xl text-[var(--primary)] mb-4">You Might Also Love</h2>
                  <p className="text-sm font-light text-gray-500 max-w-md mx-auto">Discover more exquisite fragrances from our collection</p>
                </div>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {relatedProducts.slice(0, 4).map((relatedProduct) => (
                    <PerfumeProductCard
                      key={relatedProduct.id}
                      product={{
                        id: relatedProduct.id,
                        name: relatedProduct.name,
                        price: relatedProduct.price,
                        sale_price: relatedProduct.sale_price,
                        cover_image: relatedProduct.cover_image,
                        variants: relatedProduct.variants,
                        stock: relatedProduct.stock,
                        is_active: relatedProduct.is_active,
                        category: relatedProduct.category,
                      }}
                      storeSettings={storeSettings}
                      currencies={currencies}
                    />
                  ))}
                </div>
                <div className="text-center mt-16">
                  <Link
                    href={generateStoreUrl('store.products', store)}
                    className="inline-block px-10 py-4 border border-[var(--primary)] text-[var(--primary)] text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm hover:bg-[var(--primary)] hover:text-white transition-all duration-500"
                  >
                    View All Products
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Review Modal */}
        {showReviewModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-screen items-center justify-center px-4 py-8">
              <div className="fixed inset-0 bg-[#1A1A1A]/60" onClick={() => setShowReviewModal(false)} />
              <div className="relative w-full max-w-xl rounded-sm border border-[var(--primary)]/20 bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-[var(--primary)]/15 bg-[var(--primary)] px-6 py-5">
                  <h2 className="font-serif text-xl text-[#F5EDE6]">Write a Review</h2>
                  <button onClick={() => setShowReviewModal(false)} className="text-[#F5EDE6] transition-colors hover:text-white">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <form className="space-y-5 p-6" onSubmit={handleReviewSubmit}>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#1A1A1A]">Your Rating</label>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button key={star} type="button" className="p-1 focus:outline-none" onClick={() => setReviewRating(star)}>
                          <Star className={`h-6 w-6 transition-colors ${star <= reviewRating ? 'fill-[var(--primary)] text-[var(--primary)]' : 'text-gray-200 hover:text-[var(--primary)]'}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="review-title" className="mb-2 block text-sm font-medium text-[#1A1A1A]">Review Title</label>
                    <input
                      type="text"
                      id="review-title"
                      className="w-full rounded-sm border border-[var(--primary)]/20 bg-[#F5EDE6] px-4 py-3 text-[#1A1A1A] outline-none transition-colors focus:border-[var(--primary)] focus:bg-white"
                      placeholder="Give your review a title"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="review-content" className="mb-2 block text-sm font-medium text-[#1A1A1A]">Your Review</label>
                    <textarea
                      id="review-content"
                      rows={4}
                      className="w-full rounded-sm border border-[var(--primary)]/20 bg-[#F5EDE6] px-4 py-3 text-[#1A1A1A] outline-none transition-colors focus:border-[var(--primary)] focus:bg-white"
                      placeholder="Write your review here"
                      value={reviewContent}
                      onChange={(e) => setReviewContent(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      className="rounded-sm border border-[var(--primary)] !bg-transparent px-6 py-3 text-xs font-bold tracking-[0.15em] uppercase text-[var(--primary)] transition-all duration-500 hover:!bg-[var(--primary)] hover:!text-white"
                      onClick={() => setShowReviewModal(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingReview}
                      className="rounded-sm border border-[var(--primary)] !bg-[var(--primary)] px-6 py-3 text-xs font-bold tracking-[0.15em] uppercase text-white transition-all duration-500 hover:!bg-transparent hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
        </main>
      </StoreLayout>
    </>
  );
}

export default function PerfumeProductDetail(props: PerfumeProductDetailProps) {
  return (
    <CartProvider storeId={props.store.id} isLoggedIn={props.isLoggedIn || false}>
      <WishlistProvider>
        <PerfumeProductDetailContent {...props} />
      </WishlistProvider>
    </CartProvider>
  );
}