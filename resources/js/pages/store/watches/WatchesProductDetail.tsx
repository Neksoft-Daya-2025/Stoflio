import React, { useEffect, useMemo, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import WatchesRelatedProducts from '@/components/store/watches/WatchesRelatedProducts';
import AddToCartButton from '@/components/store/AddToCartButton';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { toast } from '@/components/custom-toast';
import { useWishlist, WishlistProvider } from '@/contexts/WishlistContext';
import { ChevronLeft, ChevronRight, Heart, Minus, Plus, Star, X } from 'lucide-react';

interface ProductVariant {
  name: string;
  values: string[];
}

interface Product {
  id: number;
  name: string;
  sku?: string;
  description?: string;
  specifications?: string;
  details?: string;
  price: number;
  sale_price?: number | null;
  stock: number;
  cover_image?: string;
  images?: string;
  category?: {
    id: number;
    name: string;
  };
  is_active: boolean;
  variants?: ProductVariant[] | string;
  custom_fields?: Record<string, any> | any[] | string;
  reviews?: Array<{
    id: number;
    rating: number;
    title: string;
    content: string;
    customer_name: string;
    created_at: string;
    store_response?: string | null;
  }>;
  average_rating?: number;
  rating?: number;
  total_reviews?: number;
  reviews_count?: number;
  variant_options?: any;
}

interface WatchesProductDetailProps {
  product: Product;
  store: any;
  storeContent?: any;
  relatedProducts?: Product[];
  customPages?: any[];
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
}

const stripHtml = (value?: string) => (value || '').replace(/<[^>]*>/g, '').trim();

const parseArray = (value: any) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const formatReviewDate = (date?: string) => {
  if (!date) return '';

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

function WatchesProductDetail({
  product,
  store,
  storeContent,
  relatedProducts = [],
  customPages = [],
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false
}: WatchesProductDetailProps) {
  const { props } = usePage() as any;
  const storeSettings = props.storeSettings || (store as any)?.settings || {};
  const currencies = props.currencies || (store as any)?.currencies || [];
  const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState('description');
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [productReviews, setProductReviews] = useState(product.reviews || []);
  const [totalReviews, setTotalReviews] = useState(product.total_reviews || product.reviews_count || product.reviews?.length || 0);
  const [averageRating, setAverageRating] = useState(product.average_rating || product.rating || 0);

  useEffect(() => {
    document.body.style.overflow = showReviewModal ? 'hidden' : 'unset';

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showReviewModal]);

  const productImages = useMemo(() => {
    const images = [
      ...(product.images ? product.images.split(',').map((url) => url.trim()).filter(Boolean) : []),
    ];

    if (product.cover_image && !images.includes(product.cover_image)) {
      images.unshift(product.cover_image);
    }

    return images.length > 0
      ? images
      : [`https://placehold.co/700x820/F0F4F8/0A192F?text=${encodeURIComponent(product.name)}`];
  }, [product.cover_image, product.images, product.name]);

  const productVariants = useMemo(() => parseArray(product.variants), [product.variants]);
  const variantOptions = useMemo(() => parseArray(product.variant_options), [product.variant_options]);
  const hasVariants = productVariants.length > 0;
  const allVariantsSelected = !hasVariants || productVariants.every((variant: any) => selectedVariants[variant.name]);

  const customFields = useMemo(() => {
    if (!product.custom_fields) return [];
    if (Array.isArray(product.custom_fields)) return product.custom_fields;

    if (typeof product.custom_fields === 'object') {
      return Object.entries(product.custom_fields).map(([name, value]) => ({ name, value }));
    }

    try {
      const parsed = JSON.parse(product.custom_fields);
      if (Array.isArray(parsed)) return parsed;
      if (typeof parsed === 'object' && parsed) {
        return Object.entries(parsed).map(([name, value]) => ({ name, value }));
      }
    } catch {
      return [];
    }

    return [];
  }, [product.custom_fields]);

  const currentPrices = useMemo(() => {
    const base = {
      price: Number(product.price || 0),
      sale_price: product.sale_price ? Number(product.sale_price) : null,
      stock: Number(product.stock || 0),
      variant_id: null as number | null,
      incomplete: false,
    };

    if (!hasVariants || variantOptions.length === 0) return base;

    if (!allVariantsSelected) {
      return { ...base, incomplete: true };
    }

    const selectedValues = productVariants.map((variant: any) => selectedVariants[variant.name]);
    const variantKey = selectedValues.join('-').toLowerCase();
    const variantKeySpaced = selectedValues.join(' - ').toLowerCase();
    const sortedVariantKey = [...selectedValues].sort().join('-').toLowerCase();

    const matchedVariant = variantOptions.find((option: any) => {
      const optionName = String(option.variant_name || option.variant || option.name || '').toLowerCase();
      const sortedOptionName = optionName.split(/[ \-]/).filter(Boolean).sort().join('-');

      return optionName === variantKey || optionName === variantKeySpaced || sortedOptionName === sortedVariantKey;
    });

    if (!matchedVariant) return base;

    return {
      price: Number(matchedVariant.price || product.price || 0),
      sale_price: matchedVariant.sale_price ? Number(matchedVariant.sale_price) : null,
      stock: Number(matchedVariant.stock ?? matchedVariant.quantity ?? product.stock ?? 0),
      variant_id: matchedVariant.id || null,
      incomplete: false,
    };
  }, [allVariantsSelected, hasVariants, product.price, product.sale_price, product.stock, productVariants, selectedVariants, variantOptions]);

  const displayPrice = currentPrices.price;
  const displaySalePrice = currentPrices.sale_price;
  const displayStock = currentPrices.stock;
  const activePrice = displaySalePrice && displaySalePrice < displayPrice ? displaySalePrice : displayPrice;
  const hasDiscount = Boolean(displaySalePrice && displaySalePrice < displayPrice);
  const discountPercentage = hasDiscount
    ? Math.round(((displayPrice - Number(displaySalePrice)) / displayPrice) * 100)
    : 0;
  const isProductInWishlist = isInWishlist(product.id);
  const isInStock = displayStock > 0 && product.is_active;

  const tabs = useMemo(() => [
    { key: 'description', label: 'Description', enabled: Boolean(product.description) },
    { key: 'specifications', label: 'Specifications', enabled: Boolean(product.specifications) },
    { key: 'details', label: 'Details', enabled: Boolean(product.details || customFields.length > 0) },
    { key: 'reviews', label: 'Reviews', enabled: true },
  ].filter((tab) => tab.enabled), [customFields.length, product.description, product.details, product.specifications]);

  useEffect(() => {
    if (!tabs.some((tab) => tab.key === activeTab)) {
      setActiveTab(tabs[0]?.key || 'reviews');
    }
  }, [activeTab, tabs]);

  const handleReviewSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (reviewRating === 0) {
      toast.error('Please select a rating');
      return;
    }

    setIsSubmittingReview(true);

    try {
      const response = await fetch(route('api.reviews.store'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({
          product_id: product.id,
          rating: reviewRating,
          title: reviewTitle,
          content: reviewContent
        })
      });

      const data = await response.json();

      if (!data.success) {
        toast.error(data.message || 'Failed to submit review');
        return;
      }

      toast.success('Thank you for your review!', {
        description: 'Your review has been submitted successfully.'
      });

      const newReview = {
        id: Date.now(),
        rating: reviewRating,
        title: reviewTitle,
        content: reviewContent,
        customer_name: data.review?.customer_name || 'You',
        created_at: 'Just now',
        store_response: null
      };

      setProductReviews((prev: any) => {
        const updatedReviews = [newReview, ...prev];
        const newAverage = updatedReviews.reduce((sum: number, review: any) => sum + review.rating, 0) / updatedReviews.length;
        setAverageRating(newAverage);
        return updatedReviews;
      });
      setTotalReviews((prev) => prev + 1);
      setReviewRating(0);
      setReviewTitle('');
      setReviewContent('');
      setShowReviewModal(false);
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Failed to submit review. Please try again.');
    } finally {
      setIsSubmittingReview(false);
    }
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
        storeId={store.id}
        theme={store.theme}
      >
        <main className="min-h-screen bg-white">
          <section className="border-b border-[#CAD5E2] bg-[#F0F4F8]">
            <div className="container mx-auto px-4 py-4 sm:px-8 lg:px-12">
              <nav className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#64748B]" aria-label="Breadcrumb">
                <Link href={generateStoreUrl('store.home', store)} className="transition-colors duration-300 hover:text-[#0A192F]">
                  Home
                </Link>
                <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
                  <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]"></span>
                </span>
                <Link href={generateStoreUrl('store.products', store)} className="shrink-0 transition-colors duration-300 hover:text-[#0A192F]">Products</Link>
                <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
                  <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]"></span>
                </span>
                {product.category && (
                  <>
                    <Link
                      href={`${generateStoreUrl('store.products', store)}?category=${product.category.id}`}
                      className="transition-colors duration-300 hover:text-[#0A192F]"
                    >
                      {product.category.name}
                    </Link>
                    <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
                      <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]"></span>
                    </span>
                  </>
                )}
                <span className="max-w-[320px] truncate font-medium text-[#0A192F]">{product.name}</span>
              </nav>
            </div>
          </section>

          <section className="bg-[#0A192F] py-16 text-white lg:py-20">
            <div className="container mx-auto px-4 sm:px-8 lg:px-12">
              <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
                <div>
                  <h1 className="max-w-4xl break-words font-serif text-5xl leading-tight tracking-tight text-[#C39F6F] md:text-6xl">
                    {product.name}
                  </h1>
                </div>
                <div className="border-l border-[#C39F6F] pl-6">
                  <span className="block break-words font-serif text-4xl text-[#C39F6F]">
                    {formatCurrency(activePrice, storeSettings as any, currencies as any)}
                  </span>
                  <span className="mt-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#B8C2CF]">
                    {product.category?.name || 'Timepiece'}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white py-10 lg:py-16">
            <div className="mx-auto w-full max-w-7xl px-3 sm:px-6 lg:px-10 xl:px-12">
              <div className="grid min-w-0 grid-cols-1 gap-8 xl:grid-cols-[minmax(0,0.82fr)_minmax(420px,0.78fr)] xl:items-start xl:gap-10">
                <div className="flex flex-col gap-4 xl:sticky xl:top-8 xl:self-start">
                  {/* Main Image Container */}
                  <div className="relative min-w-0 rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] shadow-[0_16px_44px_rgba(10,25,47,0.06)] overflow-hidden">
                    {hasDiscount && (
                      <span className="absolute left-4 top-4 z-20 rounded-sm bg-[#C39F6F] px-3 py-1 text-xs font-bold text-white">
                        -{discountPercentage}%
                      </span>
                    )}
                    <div className="relative mx-auto flex h-[300px] w-full items-center justify-center sm:h-[420px] md:h-[500px] xl:h-[560px]">
                      <div className="relative z-10 flex h-full w-full min-w-0 items-center justify-center p-2 sm:p-4">
                        <img
                          src={getImageUrl(productImages[selectedImage] || productImages[0])}
                          alt={product.name}
                          className="h-full w-full object-contain object-center"
                          onError={(event) => {
                            (event.target as HTMLImageElement).src = `https://placehold.co/640x800/F0F4F8/0A192F?text=${encodeURIComponent(product.name)}`;
                          }}
                        />
                      </div>

                      {productImages.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setSelectedImage((previous) => (previous === 0 ? productImages.length - 1 : previous - 1))}
                            className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-sm border border-[#CAD5E2] bg-white/90 text-[#0A192F] shadow-[0_10px_24px_rgba(10,25,47,0.10)] backdrop-blur transition-colors duration-300 hover:border-[#C39F6F] hover:bg-[#C39F6F] hover:text-white sm:left-4 sm:h-11 sm:w-11"
                            aria-label="Previous product image"
                          >
                            <ChevronLeft className="h-5 w-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedImage((previous) => (previous === productImages.length - 1 ? 0 : previous + 1))}
                            className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-sm border border-[#CAD5E2] bg-white/90 text-[#0A192F] shadow-[0_10px_24px_rgba(10,25,47,0.10)] backdrop-blur transition-colors duration-300 hover:border-[#C39F6F] hover:bg-[#C39F6F] hover:text-white sm:right-4 sm:h-11 sm:w-11"
                            aria-label="Next product image"
                          >
                            <ChevronRight className="h-5 w-5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Thumbnails Container */}
                  {productImages.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-3 sm:gap-3 sm:p-4">
                      {productImages.map((image, index) => (
                        <button
                          key={`${image}-${index}`}
                          onClick={() => setSelectedImage(index)}
                          className={`h-20 w-20 shrink-0 overflow-hidden rounded-sm border bg-white p-1 transition-colors duration-300 sm:h-24 sm:w-24 ${
                            selectedImage === index ? 'border-[#C39F6F] shadow-sm ring-1 ring-[#C39F6F]' : 'border-[#CAD5E2] hover:border-[#0A192F]'
                          }`}
                        >
                          <img
                            src={getImageUrl(image)}
                            alt={`${product.name} ${index + 1}`}
                            className="h-full w-full object-contain object-center"
                            onError={(event) => {
                              (event.target as HTMLImageElement).src = `https://placehold.co/160x160/F0F4F8/0A192F?text=Watch`;
                            }}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="min-w-0 rounded-sm border border-[#CAD5E2] bg-white shadow-[0_18px_48px_rgba(10,25,47,0.07)]">
                  <div className="p-5 sm:p-6 lg:p-7">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-4 w-4 ${star <= Math.floor(Number(averageRating || 0)) ? 'fill-[#C39F6F] text-[#C39F6F]' : 'text-[#CAD5E2]'}`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-[#64748B]">{Number(averageRating || 0).toFixed(1)} · {totalReviews} reviews</span>
                      <span className="h-[1px] w-8 bg-[#CAD5E2]"></span>
                      <span className={isInStock ? 'text-sm text-[#0A192F]' : 'text-sm text-[#C39F6F]'}>
                        {isInStock ? `${displayStock} in stock` : 'Out of stock'}
                      </span>
                      <span className="h-[1px] w-8 bg-[#CAD5E2]"></span>
                      <span className="break-all text-sm text-[#64748B]">
                        SKU <span className="font-medium text-[#0A192F]">{product.sku || `#${product.id}`}</span>
                      </span>
                    </div>

                    <div className="mt-5 flex flex-wrap items-end gap-3">
                      <span className="font-serif text-4xl text-[#0A192F]">
                        {formatCurrency(activePrice, storeSettings as any, currencies as any)}
                      </span>
                      {hasDiscount && (
                        <span className="pb-1 text-base text-[#94A3B8] line-through">
                          {formatCurrency(displayPrice, storeSettings as any, currencies as any)}
                        </span>
                      )}
                    </div>

                    {product.description && (
                      <p className="mt-5 text-sm font-light leading-7 text-[#475569]">
                        {stripHtml(product.description).slice(0, 190)}
                        {stripHtml(product.description).length > 190 ? '...' : ''}
                      </p>
                    )}
                  </div>

                  <div className="space-y-6 p-5 sm:p-6 lg:p-7">
                    {hasVariants && (
                      <div className="space-y-5">
                        {productVariants.map((variant: any) => (
                          <div key={variant.name}>
                            <div className="mb-3 flex items-center justify-between">
                              <h2 className="text-sm font-medium text-[#0A192F]">{variant.name}</h2>
                              {selectedVariants[variant.name] && (
                                <span className="text-sm text-[#C39F6F]">{selectedVariants[variant.name]}</span>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {variant.values.map((value: string) => (
                                <button
                                  key={value}
                                  onClick={() => setSelectedVariants((previous) => ({ ...previous, [variant.name]: value }))}
                                  className={`rounded-sm border px-4 py-2 text-sm transition-colors duration-300 ${
                                    selectedVariants[variant.name] === value
                                      ? 'border-[#0A192F] bg-[#0A192F] text-white'
                                      : 'border-[#CAD5E2] bg-white text-[#0A192F] hover:border-[#C39F6F] hover:bg-[#C39F6F] hover:text-white'
                                  }`}
                                >
                                  {value}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div>
                      <h2 className="mb-3 text-sm font-medium text-[#0A192F]">Quantity</h2>
                      <div className="inline-flex overflow-hidden rounded-sm border border-[#CAD5E2]">
                        <button
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          disabled={quantity <= 1}
                          className="flex h-11 w-11 items-center justify-center text-[#0A192F] transition-colors duration-300 hover:bg-[#0A192F] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="flex h-11 w-14 items-center justify-center border-x border-[#CAD5E2] text-sm font-medium text-[#0A192F]">
                          {quantity}
                        </span>
                        <button
                          onClick={() => setQuantity(quantity + 1)}
                          disabled={displayStock !== null && quantity >= displayStock}
                          className="flex h-11 w-11 items-center justify-center text-[#0A192F] transition-colors duration-300 hover:bg-[#0A192F] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-[minmax(0,1fr)_52px] gap-3">
                      <AddToCartButton
                        product={{
                          ...product,
                          price: displayPrice,
                          sale_price: displaySalePrice,
                          stock: displayStock,
                          variant_id: currentPrices.variant_id,
                          variants: hasVariants ? (allVariantsSelected ? selectedVariants : productVariants) : null
                        } as any}
                        store={store}
                        quantity={quantity}
                        className="flex h-12 items-center justify-center rounded-sm border border-[#0A192F] bg-[#0A192F] px-6 text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:border-[#C39F6F] hover:bg-[#C39F6F] disabled:cursor-not-allowed disabled:opacity-50"
                        isShowOption={false}
                        disabled={!allVariantsSelected || displayStock <= 0}
                      />

                      <button
                        onClick={async () => await toggleWishlist(product.id)}
                        disabled={wishlistLoading}
                        className={`flex h-12 items-center justify-center rounded-sm border transition-colors duration-300 ${
                          isProductInWishlist
                            ? 'border-[#0A192F] bg-[#0A192F] text-white hover:border-[#C39F6F] hover:bg-[#C39F6F]'
                            : 'border-[#CAD5E2] bg-white text-[#0A192F] hover:border-[#C39F6F] hover:bg-[#C39F6F] hover:text-white'
                        } ${wishlistLoading ? 'cursor-not-allowed opacity-60' : ''}`}
                      >
                        <Heart className={`h-4 w-4 ${isProductInWishlist ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <div className="border-t border-[#CAD5E2] pt-6">
                      <div className="grid grid-cols-2 gap-2 rounded-sm bg-[#F0F4F8] p-2 xl:grid-cols-4">
                        {tabs.map((tab) => (
                          <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`rounded-sm px-2 py-2.5 text-xs font-medium transition-colors duration-300 sm:px-3 sm:text-sm ${
                              activeTab === tab.key
                                ? 'bg-[#0A192F] text-white shadow-[0_10px_24px_rgba(10,25,47,0.14)]'
                                : 'text-[#0A192F] hover:bg-white hover:text-[#C39F6F]'
                            }`}
                          >
                            {tab.key === 'reviews' ? `Reviews (${totalReviews || 0})` : tab.label}
                          </button>
                        ))}
                      </div>

                      <div className="mt-5 rounded-sm border border-[#CAD5E2] bg-white p-5">
                        {activeTab === 'description' && (
                          <div className="prose prose-slate max-h-[520px] max-w-none overflow-y-auto pr-2 prose-headings:font-serif prose-headings:text-[#0A192F] prose-p:font-light prose-p:leading-8 prose-a:text-[#C39F6F]" dangerouslySetInnerHTML={{ __html: product.description || '' }} />
                        )}

                        {activeTab === 'specifications' && (
                          <div className="prose prose-slate max-h-[520px] max-w-none overflow-y-auto pr-2 prose-headings:font-serif prose-headings:text-[#0A192F] prose-p:font-light prose-p:leading-8" dangerouslySetInnerHTML={{ __html: product.specifications || '' }} />
                        )}

                        {activeTab === 'details' && (
                          <div className="max-h-[520px] overflow-y-auto pr-2">
                            {product.details && (
                              <div className="prose prose-slate max-w-none prose-headings:font-serif prose-headings:text-[#0A192F] prose-p:font-light prose-p:leading-8" dangerouslySetInnerHTML={{ __html: product.details }} />
                            )}
                            {customFields.length > 0 && (
                              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                {customFields.map((field: any, index: number) => (
                                  <div key={index} className="rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-4">
                                    <span className="block text-xs text-[#64748B]">{field.name || field.label || `Detail ${index + 1}`}</span>
                                    <span className="mt-1 block text-sm font-medium text-[#0A192F]">
                                      {typeof field.value === 'object' ? JSON.stringify(field.value) : field.value || 'N/A'}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {activeTab === 'reviews' && (
                          <div>
                            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                              <div className="flex items-center gap-3">
                                <div className="flex">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      className={`h-5 w-5 ${star <= Math.floor(Number(averageRating || 0)) ? 'fill-[#C39F6F] text-[#C39F6F]' : 'text-[#CAD5E2]'}`}
                                    />
                                  ))}
                                </div>
                                <span className="text-sm text-[#64748B]">Based on {totalReviews || 0} reviews</span>
                              </div>

                              <button
                                onClick={() => {
                                  if (!isLoggedIn) {
                                    window.location.href = generateStoreUrl('store.login', store);
                                    return;
                                  }
                                  setShowReviewModal(true);
                                }}
                                className="rounded-sm bg-[#0A192F] px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#C39F6F]"
                              >
                                Write a Review
                              </button>
                            </div>

                            <div className="max-h-[520px] space-y-4 overflow-y-auto pr-2">
                              {productReviews.length > 0 ? (
                                productReviews.map((review) => (
                                  <div key={review.id} className="rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-5">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                      <div>
                                        <div className="flex">
                                          {[1, 2, 3, 4, 5].map((star) => (
                                            <Star
                                              key={star}
                                              className={`h-4 w-4 ${star <= review.rating ? 'fill-[#C39F6F] text-[#C39F6F]' : 'text-[#CAD5E2]'}`}
                                            />
                                          ))}
                                        </div>
                                        <h3 className="mt-2 font-serif text-xl text-[#0A192F]">{review.title}</h3>
                                        <p className="mt-1 text-sm text-[#64748B]">{review.customer_name}</p>
                                      </div>
                                      <span className="text-sm text-[#64748B]">{formatReviewDate(review.created_at)}</span>
                                    </div>
                                    <p className="mt-4 text-sm font-light leading-7 text-[#475569]">{review.content}</p>
                                    {review.store_response && (
                                      <div className="mt-4 border-l-2 border-[#C39F6F] bg-white p-4">
                                        <span className="text-xs font-medium text-[#0A192F]">Store Response</span>
                                        <p className="mt-1 text-sm text-[#475569]">{review.store_response}</p>
                                      </div>
                                    )}
                                  </div>
                                ))
                              ) : (
                                <div className="rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-8 text-center">
                                  <p className="text-sm text-[#64748B]">No reviews yet. Be the first to review this timepiece.</p>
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

          {relatedProducts.length > 0 && (
            <WatchesRelatedProducts
              products={relatedProducts as any}
              title="Related Timepieces"
              subtitle="Curated watches with a similar collector profile"
              storeSettings={storeSettings}
              currencies={currencies}
            />
          )}
        </main>
      </StoreLayout>

      {showReviewModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center px-4 py-8">
            <div className="fixed inset-0 bg-[#0A192F]/70" onClick={() => setShowReviewModal(false)}></div>
            <div className="relative w-full max-w-xl rounded-sm border border-[#CAD5E2] bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#CAD5E2] bg-[#0A192F] px-6 py-5">
                <h2 className="font-serif text-2xl text-[#C39F6F]">Write a Review</h2>
                <button onClick={() => setShowReviewModal(false)} className="text-white transition-colors hover:text-[#C39F6F]">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form className="space-y-5 p-6" onSubmit={handleReviewSubmit}>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#0A192F]">Your Rating</label>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className="p-1 focus:outline-none"
                        onClick={() => setReviewRating(star)}
                      >
                        <Star
                          className={`h-6 w-6 transition-colors ${star <= reviewRating ? 'fill-[#C39F6F] text-[#C39F6F]' : 'text-[#CAD5E2] hover:text-[#C39F6F]'}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="review-title" className="mb-2 block text-sm font-medium text-[#0A192F]">Review Title</label>
                  <input
                    type="text"
                    id="review-title"
                    className="w-full rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] px-4 py-3 text-[#0A192F] outline-none transition-colors focus:border-[#C39F6F] focus:bg-white"
                    placeholder="Give your review a title"
                    value={reviewTitle}
                    onChange={(event) => setReviewTitle(event.target.value)}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="review-content" className="mb-2 block text-sm font-medium text-[#0A192F]">Your Review</label>
                  <textarea
                    id="review-content"
                    rows={4}
                    className="w-full rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] px-4 py-3 text-[#0A192F] outline-none transition-colors focus:border-[#C39F6F] focus:bg-white"
                    placeholder="Write your review here"
                    value={reviewContent}
                    onChange={(event) => setReviewContent(event.target.value)}
                    required
                  ></textarea>
                </div>

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    className="rounded-sm border-2 border-[#0A192F] px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] text-[#0A192F] transition-colors duration-300 hover:border-[#C39F6F] hover:text-[#C39F6F]"
                    onClick={() => setShowReviewModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="rounded-sm !bg-[#0A192F] px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] !text-white transition-colors duration-300 hover:!bg-[#C39F6F] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function WatchesProductDetailWrapper(props: WatchesProductDetailProps) {
  return (
    <WishlistProvider>
      <WatchesProductDetail {...props} />
    </WishlistProvider>
  );
}
