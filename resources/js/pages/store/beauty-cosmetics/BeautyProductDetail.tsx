import CatalogPurchase from '@/components/store/CatalogPurchase';
import React, { useState } from 'react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, usePage } from '@inertiajs/react';
import { BeautyProductCard } from '@/components/store/beauty-cosmetics';
import { Star, Heart, Minus, Plus, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { useWishlist, WishlistProvider } from '@/contexts/WishlistContext';
import { useCart, CartProvider } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/currency-formatter';
import { toast } from '@/components/custom-toast';

interface ProductVariant {
  name: string;
  values: string[];
}

interface Product {
  id: number;
  name: string;
  sku?: string;
  description: string;
  specifications?: string;
  details?: string;
  price: number;
  sale_price?: number;
  stock: number;
  cover_image?: string;
  images?: string;
  category?: {
    id: number;
    name: string;
  };
  is_active: boolean;
  variants?: any;
  variant_options?: any;
  variants_data?: any;
  custom_fields?: any;
  reviews?: Array<{
    id: number;
    rating: number;
    title: string;
    content: string;
    customer_name: string;
    created_at: string;
    store_response?: string;
  }>;
  average_rating?: number;
  total_reviews?: number;
  reviews_count?: number;
  rating?: number;
}

interface BeautyProductDetailProps {
  product: Product;
  store: any;
  storeContent?: any;
  relatedProducts?: Product[];
  customPages?: any[];
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
}

function BeautyProductDetailContent({
  product,
  store,
  storeContent,
  relatedProducts = [],
  customPages = [],
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false
}: BeautyProductDetailProps) {
  const { props } = usePage() as any;
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState('description');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [productReviews, setProductReviews] = useState(product.reviews || []);
  const [totalReviews, setTotalReviews] = useState(product.total_reviews || 0);
  const [averageRating, setAverageRating] = useState(product.average_rating || 0);

  const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();
  const { addToCart, loading: cartLoading } = useCart();

  const productCategory = typeof (product as any).category === 'string'
    ? { id: (product as any).category_id, name: (product as any).category }
    : product.category || ((product as any).category_name ? { id: (product as any).category_id, name: (product as any).category_name } : null);

  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const isProductInWishlist = isInWishlist(product.id);

  const productImages = (() => {
    let images: string[] = [];
    if (product.images) {
      const imageUrls = product.images.split(',').map(url => url.trim()).filter(url => url && url !== '');
      images.push(...imageUrls);
    }
    if (product.cover_image && !images.includes(product.cover_image)) {
      images.unshift(product.cover_image);
    }
    images = images.filter(url => url && url.trim() !== '');
    if (images.length === 0) {
      images.push(`https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=800&fit=crop&crop=center`);
    }
    return images;
  })();

  const hasDiscount = product.sale_price && parseFloat(product.sale_price as any) < parseFloat(product.price as any);
  const discountPercentage = hasDiscount ? Math.round(((parseFloat(product.price as any) - parseFloat(product.sale_price! as any)) / parseFloat(product.price as any)) * 100) : 0;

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
      selectedVariants[variant.name] !== undefined &&
      selectedVariants[variant.name] !== null &&
      selectedVariants[variant.name] !== ''
    );

    if (!allSelected) {
      return {
        price: parseFloat(String(product.price)),
        sale_price: product.sale_price ? parseFloat(String(product.sale_price)) : null,
        stock: product.stock,
        incomplete: true
      };
    }

    const comboParts = productVariants.map((v: any) => selectedVariants[v.name]);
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
  const currentDiscountPercentage = isDisplayOnSale ? Math.round(((displayPrice - displaySalePrice) / displayPrice) * 100) : 0;

  const handleVariantChange = (variantName: string, value: string) => {
    setSelectedVariants(prev => ({
      ...prev,
      [variantName]: value
    }));
  };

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

  const allVariantsSelected = !hasVariants ||
    (productVariants && productVariants.length > 0 && productVariants.every((variant: any) =>
      selectedVariants[variant.name] !== undefined &&
      selectedVariants[variant.name] !== null &&
      selectedVariants[variant.name] !== ''
    ));

  // Add scroll lock effect for modal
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

  const handleAddToCart = async () => {
    if (!isInStock || !allVariantsSelected) return;

    setIsAddingToCart(true);
    try {
      await addToCart(product, selectedVariants, quantity);
    } catch (error) {
      console.error('Failed to add to cart:', error);
    } finally {
      setIsAddingToCart(false);
    }
  };

  return (
    <>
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
        <main className="min-h-screen bg-white" style={{ '--primary': storeContent?.theme_colors?.primary || '#EF7B8E', '--primary-light': `${storeContent?.theme_colors?.primary || '#EF7B8E'}1a` } as React.CSSProperties}>
          <div className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-4">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
                <a href={generateStoreUrl('store.home', store)} className="font-medium text-gray-500 transition-colors hover:text-[var(--primary)]">Home</a>
                <span className="text-[var(--primary-light)]">/</span>
                <a href={generateStoreUrl('store.products', store)} className="font-medium text-gray-500 transition-colors hover:text-[var(--primary)]">Products</a>
                <span className="text-[var(--primary-light)]">/</span>
                {productCategory && (
                  <>
                    <a
                      href={productCategory.id ? `${generateStoreUrl('store.products', store)}?category=${productCategory.id}` : generateStoreUrl('store.products', store)}
                      className="font-medium text-gray-500 transition-colors hover:text-[var(--primary)]"
                    >
                      {productCategory.name}
                    </a>
                    <span className="text-[var(--primary-light)]">/</span>
                  </>
                )}
                <span className="min-w-0 truncate font-semibold text-gray-900">{product.name}</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-5 lg:py-6">
            <div className="container mx-auto px-4 lg:px-8">
              <h1 className="font-serif text-4xl leading-tight text-gray-900 md:text-5xl">{product.name}</h1>
            </div>
          </section>

          <section className="py-14 lg:py-20">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 xl:gap-12">
                <div className="w-full min-w-0 lg:sticky lg:top-28 lg:self-start">
                  <div className="w-full overflow-hidden rounded-2xl border border-[var(--primary-light)] bg-stone-50 p-2 sm:p-4">
                    <div className="relative flex aspect-[4/5] w-full max-h-[620px] min-h-[320px] sm:min-h-[460px] items-center justify-center rounded-xl bg-white p-4 sm:p-6 sm:aspect-square lg:aspect-[4/3] xl:aspect-[6/5]">
                      <img
                        src={getImageUrl(productImages[selectedImage])}
                        alt={product.name}
                        className="max-h-full max-w-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://placehold.co/720x900/fdf2f8/be185d?text=${encodeURIComponent(product.name)}`;
                        }}
                      />
                      {productImages.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setSelectedImage((selectedImage - 1 + productImages.length) % productImages.length)}
                            className="absolute left-6 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg border border-[var(--primary-light)] bg-white/95 text-[var(--primary)] shadow-sm transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
                            aria-label="Previous product image"
                          >
                            <ChevronLeft className="h-5 w-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedImage((selectedImage + 1) % productImages.length)}
                            className="absolute right-6 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg border border-[var(--primary-light)] bg-white/95 text-[var(--primary)] shadow-sm transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
                            aria-label="Next product image"
                          >
                            <ChevronRight className="h-5 w-5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {productImages.length > 1 && (
                    <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                      {productImages.map((image, index) => (
                        <button
                          type="button"
                          key={index}
                          onClick={() => setSelectedImage(index)}
                          className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border bg-stone-50 p-1.5 transition-colors sm:h-[72px] sm:w-[72px] ${
                            selectedImage === index ? 'border-[var(--primary)] bg-white' : 'border-[var(--primary-light)] hover:border-[var(--primary)] hover:bg-white'
                          }`}
                          aria-label={`View product image ${index + 1}`}
                          aria-pressed={selectedImage === index}
                        >
                          <img
                            src={getImageUrl(image)}
                            alt={`${product.name} ${index + 1}`}
                            className="h-full w-full object-contain"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://placehold.co/160x160/fdf2f8/be185d?text=${index + 1}`;
                            }}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="bg-white">
                    <div className="mb-5 flex flex-wrap items-center gap-3">
                      {product.category && (
                        <span className="rounded-md bg-[var(--primary)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                          {product.category.name}
                        </span>
                      )}
                      <span className={`rounded-md px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] ${
                        isInStock ? 'bg-[var(--primary-light)] text-[var(--primary)]' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {isInStock ? `In Stock${displayStock !== undefined ? ` (${displayStock})` : ''}` : 'Out of Stock'}
                      </span>
                    </div>

                    {((product.total_reviews || 0) > 0 || (product.reviews_count || 0) > 0 || (product.reviews && product.reviews.length > 0)) && (
                      <div className="mb-5 flex flex-wrap items-center gap-3">
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((star) => {
                            const rating = averageRating || 0;
                            return (
                              <Star
                                key={star}
                                className={`h-4 w-4 ${star <= Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                              />
                            );
                          })}
                        </div>
                        <span className="text-sm font-medium text-gray-500">
                          {Number(averageRating || 0).toFixed(1)} · {totalReviews || 0} reviews
                        </span>
                      </div>
                    )}

	                    <div className="mb-5 flex flex-wrap items-end gap-3">
                      {isDisplayOnSale ? (
                        <>
                          <span className="text-3xl font-bold text-[var(--primary)]">{formatCurrency(displaySalePrice!, storeSettings as any, currencies as any)}</span>
                          <span className="text-lg font-medium text-gray-400 line-through">{formatCurrency(displayPrice, storeSettings as any, currencies as any)}</span>
                          <span className="rounded-md bg-[var(--primary)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white">
                            -{currentDiscountPercentage}%
                          </span>
                        </>
                      ) : (
                        <span className="text-3xl font-bold text-gray-900">{formatCurrency(displayPrice, storeSettings as any, currencies as any)}</span>
                      )}
                    </div>

                    <p className="mb-6 text-sm leading-6 text-gray-500">
                      {product.description?.replace(/<[^>]*>/g, '').substring(0, 260)}
                      {product.description && product.description.replace(/<[^>]*>/g, '').length > 260 ? '...' : ''}
                    </p>

                    {hasVariants && productVariants && (
                      <div className="space-y-5">
                        {productVariants.map((variant: any) => (
                          <div key={variant.name}>
                            <h3 className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">{variant.name}</h3>
                            <div className="flex flex-wrap gap-2.5">
                              {variant.values.map((value: string) => (
                                <button
                                  key={value}
                                  onClick={() => handleVariantChange(variant.name, value)}
                                  className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
                                    selectedVariants[variant.name] === value
                                      ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                                      : 'border-[var(--primary-light)] bg-[#FFFAFA] text-gray-700 hover:border-[var(--primary)] hover:text-[var(--primary)]'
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

                    <div className="mt-7 grid gap-4 sm:grid-cols-[auto_1fr_auto] sm:items-end">
                      <div>
                        <h3 className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">Quantity</h3>
                        <div className="inline-flex items-center rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA]">
                          <button
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            className="flex h-11 w-11 items-center justify-center text-[var(--primary)] transition-colors hover:bg-white disabled:opacity-40"
                            disabled={quantity <= 1}
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="min-w-10 text-center text-sm font-bold text-gray-900">{quantity}</span>
                          <button
                            onClick={() => setQuantity(quantity + 1)}
                            className="flex h-11 w-11 items-center justify-center text-[var(--primary)] transition-colors hover:bg-white disabled:opacity-40"
                            disabled={displayStock !== undefined ? quantity >= displayStock : (product.stock !== null && quantity >= product.stock)}
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <CatalogPurchase><button
                        onClick={handleAddToCart}
                        disabled={!isInStock || isAddingToCart || cartLoading || (hasVariants && !allVariantsSelected)}
                        className={`flex h-12 items-center justify-center rounded-lg px-6 text-sm font-bold uppercase tracking-[0.16em] transition-colors ${
                          !isInStock || isAddingToCart || cartLoading || (hasVariants && !allVariantsSelected)
                            ? 'cursor-not-allowed bg-gray-200 text-gray-500'
                            : '!bg-[var(--primary)] !text-white hover:!bg-[var(--primary)]'
                        }`}
                      >
                        {isAddingToCart || cartLoading
                          ? 'Adding...'
                          : !isInStock
                            ? 'Out of Stock'
                            : hasVariants && !allVariantsSelected
                              ? 'Select Options'
                              : 'Add to Beauty Bag'
                        }
                      </button></CatalogPurchase>

                      <button
                        onClick={async () => await toggleWishlist(product.id)}
                        disabled={wishlistLoading}
                        className={`flex h-12 w-12 items-center justify-center rounded-lg border transition-colors ${
                          isProductInWishlist
                            ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                            : 'border-[var(--primary-light)] bg-white text-[var(--primary)] hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white'
                        } ${wishlistLoading ? 'cursor-not-allowed opacity-50' : ''}`}
                        aria-label={isProductInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                      >
                        <Heart className={`h-5 w-5 ${isProductInWishlist ? 'fill-current' : ''}`} />
                      </button>
	                    </div>
	                  </div>

                  <div className="mt-8 pt-6">
                    <div className="mb-6 flex flex-wrap gap-2 border-b border-[var(--primary-light)] pb-4">
                      <button onClick={() => setActiveTab('description')} className={`rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-colors ${activeTab === 'description' ? 'bg-[var(--primary)] text-white' : 'bg-[#FFFAFA] text-gray-600 hover:text-[var(--primary)]'}`}>Description</button>
                      {product.specifications && <button onClick={() => setActiveTab('specifications')} className={`rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-colors ${activeTab === 'specifications' ? 'bg-[var(--primary)] text-white' : 'bg-[#FFFAFA] text-gray-600 hover:text-[var(--primary)]'}`}>Ingredients</button>}
                      {product.details && <button onClick={() => setActiveTab('details')} className={`rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-colors ${activeTab === 'details' ? 'bg-[var(--primary)] text-white' : 'bg-[#FFFAFA] text-gray-600 hover:text-[var(--primary)]'}`}>Details</button>}
                      {hasCustomFields && <button onClick={() => setActiveTab('advanced')} className={`rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-colors ${activeTab === 'advanced' ? 'bg-[var(--primary)] text-white' : 'bg-[#FFFAFA] text-gray-600 hover:text-[var(--primary)]'}`}>Advanced</button>}
                      <button onClick={() => setActiveTab('reviews')} className={`rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-colors ${activeTab === 'reviews' ? 'bg-[var(--primary)] text-white' : 'bg-[#FFFAFA] text-gray-600 hover:text-[var(--primary)]'}`}>Reviews ({totalReviews || product.reviews_count || productReviews?.length || 0})</button>
                    </div>

                    {activeTab === 'description' && <div className="prose max-h-96 max-w-none overflow-y-auto prose-headings:font-serif prose-headings:font-normal prose-a:text-[var(--primary)] prose-img:rounded-2xl" dangerouslySetInnerHTML={{ __html: product.description || '' }} />}
                    {activeTab === 'specifications' && product.specifications && <div className="prose max-h-96 max-w-none overflow-y-auto prose-headings:font-serif prose-headings:font-normal prose-a:text-[var(--primary)] prose-img:rounded-2xl" dangerouslySetInnerHTML={{ __html: product.specifications }} />}
                    {activeTab === 'details' && product.details && <div className="prose max-h-96 max-w-none overflow-y-auto prose-headings:font-serif prose-headings:font-normal prose-a:text-[var(--primary)] prose-img:rounded-2xl" dangerouslySetInnerHTML={{ __html: product.details }} />}
                    {activeTab === 'advanced' && hasCustomFields && (
                      <div className="max-h-96 space-y-4 overflow-y-auto">
                        {customFields.map((field, index) => (
                          <div key={index} className="border-b border-[var(--primary-light)] px-1 py-4 last:border-b-0">
                            <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--primary)]">{field.name || field.label || `Field ${index + 1}`}</dt>
                            <dd className="mt-2 text-sm text-gray-700">{typeof field.value === 'object' ? JSON.stringify(field.value) : (field.value || 'N/A')}</dd>
                          </div>
                        ))}
                      </div>
                    )}
                    {activeTab === 'reviews' && (
                      <div>
                        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                          <div className="flex items-center gap-3">
                            <div className="flex">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star key={star} className={`h-5 w-5 ${star <= Math.floor(Number(averageRating || 0)) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                              ))}
                            </div>
                            <span className="text-sm font-medium text-gray-500">Based on {totalReviews || 0} reviews</span>
                          </div>
                          <button
                            onClick={() => {
                              if (!isLoggedIn) {
                                window.location.href = generateStoreUrl('store.login', store);
                                return;
                              }
                              setShowReviewModal(true);
                            }}
                            className="w-fit rounded-lg !bg-[var(--primary)] px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] !text-white transition-colors hover:!bg-[var(--primary)]"
                          >
                            Write a Review
                          </button>
                        </div>
                        <div className="max-h-96 space-y-5 overflow-y-auto">
                          {productReviews && productReviews.length > 0 ? (
                            productReviews.map((review) => (
	                              <div key={review.id} className="border-b border-[var(--primary-light)] pb-5 last:border-b-0">
                                <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                  <div>
                                    <div className="flex">
                                      {[1, 2, 3, 4, 5].map((star) => (
                                        <Star key={star} className={`h-4 w-4 ${star <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                                      ))}
                                    </div>
                                    <h4 className="mt-2 font-semibold text-gray-900">{review.title}</h4>
                                    <p className="text-sm font-medium text-gray-500">{review.customer_name}</p>
                                  </div>
                                  <span className="text-xs font-medium text-gray-400">{review.created_at}</span>
                                </div>
                                <p className="text-sm leading-6 text-gray-700">{review.content}</p>
                                {review.store_response && (
                                  <div className="mt-4 border-l-2 border-[var(--primary)] bg-white p-4">
                                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--primary)]">Store Response</span>
                                    <p className="mt-2 text-sm text-gray-700">{review.store_response}</p>
                                  </div>
                                )}
                              </div>
                            ))
                          ) : (
                            <div className="py-12 text-center">
                              <p className="text-gray-500">No reviews yet. Be the first to review this product.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
	                </div>
	              </div>
	            </div>
	          </section>

          {relatedProducts.length > 0 && (
            <section className="border-t border-[var(--primary-light)] bg-white py-16 lg:py-20">
              <div className="container mx-auto px-4 lg:px-8">
                <div className="mb-10 max-w-3xl">
                  <h2 className="font-serif text-3xl leading-tight text-gray-900 md:text-4xl">You Might Also Love</h2>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500">Complete your beauty routine with these essentials.</p>
                </div>
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                  {relatedProducts.slice(0, 4).map((relatedProduct) => (
                    <BeautyProductCard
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
                        category: relatedProduct.category
                      } as any}
                      storeSettings={storeSettings}
                      currencies={currencies}
                    />
                  ))}
                </div>
              </div>
            </section>
          )}
        </main>
      </StoreLayout>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={() => setShowReviewModal(false)}></div>
            </div>

            <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-[var(--primary-light)]">
              <div className="relative bg-[#FFF7F8] px-6 pt-6 pb-4 sm:p-8 sm:pb-6">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="absolute top-4 right-4 p-2 text-[var(--primary)] hover:text-[var(--primary)] hover:bg-[var(--primary-light)] rounded-full transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="sm:flex sm:items-start">
                  <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                    <h3 className="text-2xl font-light text-gray-900 mb-6">Write a Review</h3>

                    <form className="space-y-4" onSubmit={async (e) => {
                      e.preventDefault();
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

                        if (data.success) {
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

                          setProductReviews(prev => {
                            const updatedReviews = [newReview, ...prev] as any;
                            const totalRating = updatedReviews.reduce((sum: number, review: any) => sum + review.rating, 0);
                            const newAverage = totalRating / updatedReviews.length;
                            setAverageRating(newAverage);
                            return updatedReviews;
                          });
                          setTotalReviews(prev => prev + 1);

                          setReviewRating(0);
                          setReviewTitle('');
                          setReviewContent('');
                          setShowReviewModal(false);
                        } else {
                          toast.error(data.message || 'Failed to submit review');
                        }
                      } catch (error) {
                        console.error('Error submitting review:', error);
                        toast.error('Failed to submit review. Please try again.');
                      } finally {
                        setIsSubmittingReview(false);
                      }
                    }}>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Your Rating *</label>
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              className="p-1 focus:outline-none"
                              onClick={() => setReviewRating(star)}
                            >
                              <Star
                                className={`h-6 w-6 ${star <= reviewRating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 hover:text-yellow-400 hover:fill-yellow-400'}`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="review-title" className="block text-sm font-medium text-gray-700 mb-1">Review Title *</label>
                        <input
                          type="text"
                          id="review-title"
                          className="w-full px-4 py-3 border-2 border-[var(--primary-light)] rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-white/80 backdrop-blur-sm"
                          placeholder="Give your review a title"
                          value={reviewTitle}
                          onChange={(e) => setReviewTitle(e.target.value)}
                          required
                        />
                      </div>

                      <div>
                        <label htmlFor="review-content" className="block text-sm font-medium text-gray-700 mb-1">Your Review *</label>
                        <textarea
                          id="review-content"
                          rows={4}
                          className="w-full px-4 py-3 border-2 border-[var(--primary-light)] rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-white/80 backdrop-blur-sm"
                          placeholder="Write your review here"
                          value={reviewContent}
                          onChange={(e) => setReviewContent(e.target.value)}
                          required
                        ></textarea>
                      </div>

                      <div className="mt-8 sm:mt-6 sm:flex sm:flex-row-reverse gap-3">
                        <button
                          type="submit"
                          disabled={isSubmittingReview}
                          className="w-full inline-flex justify-center rounded-full border border-transparent shadow-lg px-6 py-3 !bg-[var(--primary)] text-base font-semibold !text-white hover:!bg-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--primary)] sm:w-auto transition-all duration-300 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                        </button>
                        <button
                          type="button"
                          className="mt-3 w-full inline-flex justify-center rounded-full border-2 border-[var(--primary-light)] shadow-lg px-6 py-3 bg-white text-base font-semibold text-gray-700 hover:bg-[var(--primary-light)] hover:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--primary)] sm:mt-0 sm:w-auto transition-all duration-300 hover:shadow-xl"
                          onClick={() => setShowReviewModal(false)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function BeautyProductDetail(props: BeautyProductDetailProps) {
  return (
    <>
      <Head title={`${props.product.name} - ${props.store.name}`} />
      <CartProvider storeId={props.store.id} isLoggedIn={!!props.isLoggedIn}>
        <WishlistProvider>
          <BeautyProductDetailContent {...props} />
        </WishlistProvider>
      </CartProvider>
    </>
  );
}
