import React, { useState } from 'react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, usePage } from '@inertiajs/react';
import { CarsFooter, CarsRelatedProducts, CarsImageGallery } from '@/components/store/cars-automotive';
import { Star, Heart, Share2, ChevronRight, ChevronLeft, Minus, Plus, Check, Info, Zap, Wrench, Settings, ShoppingCart, Eye, X } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { formatCurrency } from '@/utils/currency-formatter';
import { toast } from '@/components/custom-toast';
import AddToCartButton from '@/components/store/AddToCartButton';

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
  custom_fields?: Record<string, any>;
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

interface CarsProductDetailProps {
  product: Product;
  store: any;
  storeContent?: any;
  relatedProducts?: Product[];
  customPages?: any[];
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
}

import { CartProvider } from '@/contexts/CartContext';
import { WishlistProvider } from '@/contexts/WishlistContext';

function CarsProductDetailContent({
  product,
  store,
  storeContent,
  relatedProducts = [],
  customPages = [],
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false
}: CarsProductDetailProps) {
  const { props } = usePage();
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState('description');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  // Parse images from comma-separated string and ensure all images are included
  const productImages = (() => {
    let images: string[] = [];

    // Parse additional images first if they exist (comma-separated)
    if (product.images) {
      const imageUrls = product.images.split(',').map(url => url.trim()).filter(url => url && url !== '');
      images.push(...imageUrls);
    }

    // Add cover image if it exists and not already included
    if (product.cover_image && !images.includes(product.cover_image)) {
      images.unshift(product.cover_image); // Add cover image at the beginning
    }

    // Remove any empty or invalid URLs
    images = images.filter(url => url && url.trim() !== '');

    // Fallback to placeholder if no images
    if (images.length === 0) {
      images.push(`https://placehold.co/600x800/f5f5f5/666666?text=${encodeURIComponent(product.name)}`);
    }

    return images;
  })();

  const hasDiscount = product.sale_price && parseFloat(String(product.sale_price)) < parseFloat(String(product.price));
  const discountPercentage = hasDiscount ? Math.round(((parseFloat(String(product.price)) - parseFloat(String(product.sale_price!))) / parseFloat(String(product.price))) * 100) : 0;
  const isInStock = product.stock > 0 && product.is_active;

  // Parse variants safely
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
        price: vPrice > 0 ? vPrice : parseFloat(product.price as any),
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
  const isDisplayOnSale = displaySalePrice !== null && displaySalePrice !== undefined && displaySalePrice > 0 && displaySalePrice < displayPrice;

  // Check if all required variants are selected
  const allVariantsSelected = !hasVariants ||
    (productVariants && productVariants.every((variant: any) => selectedVariants[variant.name]));

  return (
    <StoreLayout
      storeName={store.name}
      logo={store.logo}
      isLoggedIn={isLoggedIn}
      customPages={customPages}
      storeContent={storeContent}
      storeId={store.id}
      theme={store.theme}
    >
      <CarsProductDetailInner
        product={product}
        store={store}
        storeContent={storeContent}
        relatedProducts={relatedProducts}
        customPages={customPages}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        productImages={productImages}
        hasDiscount={hasDiscount}
        discountPercentage={discountPercentage}
        isInStock={isInStock}
        productVariants={productVariants}
        hasVariants={hasVariants}
        selectedVariants={selectedVariants}
        setSelectedVariants={setSelectedVariants}
        quantity={quantity}
        setQuantity={setQuantity}
        selectedImage={selectedImage}
        setSelectedImage={setSelectedImage}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        handleVariantChange={handleVariantChange}
        allVariantsSelected={allVariantsSelected}
        displayPrice={displayPrice}
        displaySalePrice={displaySalePrice}
        displayStock={displayStock}
        isDisplayOnSale={isDisplayOnSale}
      />
    </StoreLayout>
  );
}

function CarsProductDetailInner({
  product,
  store,
  storeContent,
  relatedProducts,
  customPages,
  cartCount,
  wishlistCount,
  isLoggedIn,
  productImages,
  hasDiscount,
  discountPercentage,
  isInStock,
  productVariants,
  hasVariants,
  selectedVariants,
  setSelectedVariants,
  quantity,
  setQuantity,
  selectedImage,
  setSelectedImage,
  activeTab,
  setActiveTab,
  handleVariantChange,
  allVariantsSelected,
  displayPrice,
  displaySalePrice,
  displayStock,
  isDisplayOnSale
}: any) {
  const { props } = usePage();
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

  const [reviewRating, setReviewRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [productReviews, setProductReviews] = useState(product.reviews || []);
  const [totalReviews, setTotalReviews] = useState(product.total_reviews || 0);
  const [averageRating, setAverageRating] = useState(product.average_rating || 0);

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

  const { addToCart, loading: cartLoading } = useCart();
  const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();
  const isProductInWishlist = isInWishlist(product.id);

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

  const handleAddToCart = async () => {
    if (!isInStock) return;
    if (hasVariants && !allVariantsSelected) return;

    await addToCart(product, hasVariants ? selectedVariants : {}, quantity);
  };

  const handleWishlistToggle = async () => {
    await toggleWishlist(product.id);
  };

  return (
    <>
      {/* Page Banner & Breadcrumbs - matching CarsBlog style */}
      <section className="bg-[#111827]">
        <div className="container mx-auto px-4 py-8 lg:py-12">
          <nav className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.1em] uppercase text-white/50 mb-8" aria-label="Breadcrumb">
            <a href={generateStoreUrl('store.home', store)} className="hover:text-white transition-colors">HOME</a>
            <ChevronRight className="w-3 h-3" />
            <a href={generateStoreUrl('store.products', store)} className="hover:text-white transition-colors">PRODUCTS</a>
            <ChevronRight className="w-3 h-3" />
            {product.category && (
              <>
                <a href={generateStoreUrl('store.products', store) + '?category=' + product.category.id} className="hover:text-white transition-colors">{product.category.name}</a>
                <ChevronRight className="w-3 h-3" />
              </>
            )}
            <span className="text-white line-clamp-1">{product.name}</span>
          </nav>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-3xl lg:text-5xl font-black text-white uppercase tracking-tight leading-tight mb-2 max-w-4xl">
                {product.name}
              </h1>
            </div>
          </div>
        </div>
      </section>

      <div className="bg-white py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-start">
            
            {/* Product Images - Left Column */}
            <div className="w-full lg:w-[45%] space-y-6">
              <div className="relative aspect-square bg-gray-50 overflow-hidden border border-gray-200 group">
                <img
                  src={getImageUrl(productImages[selectedImage])}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://placehold.co/800x800/f9fafb/111827?text=${encodeURIComponent(product.name)}`;
                  }}
                />
                
                {/* Navigation Arrows */}
                {productImages.length > 1 && (
                  <>
                    <button
                      onClick={() => setSelectedImage((prev) => (prev > 0 ? prev - 1 : productImages.length - 1))}
                      className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-[#CC0000] text-[#111827] hover:text-white p-3 rounded-none shadow-md transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <ChevronLeft className="h-6 w-6" strokeWidth={2.5} />
                    </button>
                    <button
                      onClick={() => setSelectedImage((prev) => (prev < productImages.length - 1 ? prev + 1 : 0))}
                      className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-[#CC0000] text-[#111827] hover:text-white p-3 rounded-none shadow-md transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <ChevronRight className="h-6 w-6" strokeWidth={2.5} />
                    </button>
                  </>
                )}

                {hasDiscount && (
                  <div className="absolute top-4 left-4 bg-[#CC0000] text-white px-3 py-1.5 text-xs font-bold tracking-[0.1em] uppercase shadow-sm">
                    -{discountPercentage}% OFF
                  </div>
                )}
                <div className="absolute bottom-4 right-4 bg-white text-[#111827] px-3 py-1.5 text-[10px] font-bold tracking-[0.1em] shadow-sm uppercase">
                  {selectedImage + 1} / {productImages.length}
                </div>
              </div>

              {/* Thumbnail Gallery */}
              {productImages.length > 1 && (
                <div className="flex flex-wrap gap-3">
                  {productImages.map((image: string, index: number) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`relative w-20 h-20 bg-gray-50 overflow-hidden border transition-all duration-300 ${selectedImage === index ? 'border-[#CC0000]' : 'border-gray-200 hover:border-gray-400 opacity-70 hover:opacity-100'}`}
                    >
                      <img
                        src={getImageUrl(image)}
                        alt={`${product.name} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info - Right Column (Sticky) */}
            <div className="w-full lg:w-[55%] lg:sticky lg:top-24 flex flex-col space-y-8 bg-white border border-gray-200 p-8 lg:p-12">
              
              {/* Category & Rating */}
              <div className="flex flex-col gap-4 border-b border-gray-200 pb-6">
                <div className="flex justify-between items-start">
                  <div className="text-[12px] font-bold tracking-[0.1em] uppercase text-[#5A5A5A]">
                    <span className="text-[#CC0000]">{product.category?.name || 'PERFORMANCE PART'}</span>
                    {product.sku && <span className="ml-2 pl-2 border-l border-gray-300">SKU: {product.sku}</span>}
                  </div>
                  <div className={`px-3 py-1.5 text-[10px] font-bold tracking-[0.1em] uppercase ${displayStock > 0 ? 'bg-[#111827] text-white' : 'bg-red-100 text-red-800'}`}>
                    {displayStock > 0 ? `${displayStock} IN STOCK` : 'OUT OF STOCK'}
                  </div>
                </div>

                {(product.average_rating || product.rating || product.total_reviews || product.reviews_count) ? (
                  <div className="flex items-center gap-3">
                    <div className="flex text-[#CC0000]">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const rating = averageRating || 0;
                        return (
                          <Star
                            key={star}
                            className={`h-4 w-4 ${star <= Math.floor(rating) ? 'fill-[#CC0000]' : 'text-gray-300'}`}
                          />
                        );
                      })}
                    </div>
                    <span className="text-xs text-[#CC0000] font-bold tracking-[0.1em] uppercase">
                      ({(averageRating || product.average_rating || product.rating || 0).toFixed(1)}) • {totalReviews || product.reviews_count || productReviews?.length || 0} REVIEWS
                    </span>
                  </div>
                ) : <div />}
              </div>

              {/* Price */}
              <div>
                {isDisplayOnSale ? (
                  <div className="flex flex-col space-y-2">
                    <div className="flex items-baseline space-x-4">
                      <span className="text-4xl font-black text-[#CC0000] uppercase tracking-tight">
                        {formatCurrency(parseFloat(String(displaySalePrice)) as any, storeSettings as any, currencies as any)}
                      </span>
                      <span className="text-xl text-[#5A5A5A] line-through font-bold">
                        {formatCurrency(parseFloat(String(displayPrice)) as any, storeSettings as any, currencies as any)}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[#CC0000] tracking-[0.1em] uppercase">
                      YOU SAVE {formatCurrency((parseFloat(String(displayPrice)) - parseFloat(String(displaySalePrice!))) as any, storeSettings as any, currencies as any)}
                    </div>
                  </div>
                ) : (
                  <span className="text-4xl font-black text-[#111827] uppercase tracking-tight">
                    {formatCurrency(parseFloat(String(displayPrice)) as any, storeSettings as any, currencies as any)}
                  </span>
                )}
              </div>

              {/* Short Description */}
              <div>
                <p className="text-[#5A5A5A] leading-relaxed text-sm">
                  {product.description?.replace(/<[^>]*>/g, '').substring(0, 200)}
                  {product.description && product.description.replace(/<[^>]*>/g, '').length > 200 ? '...' : ''}
                </p>
              </div>

              {/* Variants */}
              {hasVariants && productVariants && (
                <div className="space-y-6 pt-6 border-t border-gray-200">
                  {productVariants.map((variant: any) => (
                    <div key={variant.name}>
                      <h3 className="text-[10px] font-bold tracking-[0.1em] uppercase text-[#111827] mb-3">
                        {variant.name}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {variant.values.map((value: string) => (
                          <button
                            key={value}
                            onClick={() => handleVariantChange(variant.name, value)}
                            className={`py-2 px-5 text-xs font-bold tracking-[0.1em] uppercase transition-colors rounded-none ${selectedVariants[variant.name] === value
                              ? 'bg-[#111827] text-white border-2 border-[#111827]'
                              : 'bg-white text-[#111827] border-2 border-gray-200 hover:border-[#111827]'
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

              {/* Quantity & Actions */}
              <div className="space-y-6 pt-6 border-t border-gray-200">
                <h3 className="text-[10px] font-bold tracking-[0.1em] uppercase text-[#111827]">QUANTITY</h3>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {/* Quantity Input */}
                  <div className="w-full sm:w-[140px] flex items-center border-2 border-gray-200 bg-white h-[52px]">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="flex-1 flex items-center justify-center hover:bg-gray-100 hover:text-[#CC0000] transition-colors h-full text-[#111827]"
                      disabled={quantity <= 1}
                    >
                      <Minus className="h-4 w-4" strokeWidth={3} />
                    </button>
                    <div className="w-12 flex items-center justify-center font-black text-sm text-[#111827] h-full border-x border-gray-200">
                      {quantity}
                    </div>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="flex-1 flex items-center justify-center hover:bg-gray-100 hover:text-[#CC0000] transition-colors h-full text-[#111827]"
                      disabled={displayStock !== undefined && quantity >= displayStock}
                    >
                      <Plus className="h-4 w-4" strokeWidth={3} />
                    </button>
                  </div>

                  {/* Add to Cart */}
                  <div className="flex-1 w-full">
                    <AddToCartButton
                      product={{
                        ...product,
                        sale_price: displaySalePrice,
                        price: displayPrice,
                        stock: displayStock,
                        variants: hasVariants ? (allVariantsSelected ? selectedVariants : productVariants) : null
                      }}
                      store={store}
                      quantity={quantity}
                      className={`w-full h-[52px] flex items-center justify-center text-xs font-bold uppercase tracking-[0.1em] transition-colors rounded-none ${displayStock <= 0 || (hasVariants && !allVariantsSelected)
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed border-2 border-gray-200'
                        : 'bg-[#CC0000] hover:bg-red-700 text-white border-2 border-[#CC0000] hover:border-red-700'
                        }`}
                      disabled={!allVariantsSelected || displayStock <= 0}
                      isShowOption={false}
                    />
                  </div>

                  {/* Wishlist Button */}
                  <button
                    onClick={handleWishlistToggle}
                    disabled={wishlistLoading}
                    className={`w-full sm:w-[52px] h-[52px] flex items-center justify-center border-2 transition-colors rounded-none ${isProductInWishlist
                      ? 'border-[#CC0000] text-[#CC0000] bg-red-50'
                      : 'border-gray-200 text-[#111827] hover:border-[#111827] bg-white'
                      } ${wishlistLoading ? 'cursor-not-allowed opacity-50' : ''}`}
                    title="Add to Wishlist"
                  >
                    <Heart className={`h-5 w-5 ${isProductInWishlist ? 'fill-current' : ''}`} strokeWidth={2} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Product Details Tabs (Industrial Spec Sheet Style) */}
          <div className="mt-24 pt-16 border-t border-gray-200">
            <div className="flex flex-wrap gap-8 border-b border-gray-200 mb-12">
              <button
                onClick={() => setActiveTab('description')}
                className={`pb-4 text-xs font-bold tracking-[0.1em] uppercase transition-colors relative ${activeTab === 'description'
                  ? 'text-[#111827]'
                  : 'text-[#5A5A5A] hover:text-[#111827]'
                  }`}
              >
                OVERVIEW
                {activeTab === 'description' && <div className="absolute bottom-[-1px] left-0 w-full h-0.5 bg-[#CC0000]"></div>}
              </button>
              
              {product.specifications && (
                <button
                  onClick={() => setActiveTab('specifications')}
                  className={`pb-4 text-xs font-bold tracking-[0.1em] uppercase transition-colors relative ${activeTab === 'specifications'
                    ? 'text-[#111827]'
                    : 'text-[#5A5A5A] hover:text-[#111827]'
                    }`}
                >
                  SPECIFICATIONS
                  {activeTab === 'specifications' && <div className="absolute bottom-[-1px] left-0 w-full h-0.5 bg-[#CC0000]"></div>}
                </button>
              )}
              
              {product.details && (
                <button
                  onClick={() => setActiveTab('details')}
                  className={`pb-4 text-xs font-bold tracking-[0.1em] uppercase transition-colors relative ${activeTab === 'details'
                    ? 'text-[#111827]'
                    : 'text-[#5A5A5A] hover:text-[#111827]'
                    }`}
                >
                  DETAILS
                  {activeTab === 'details' && <div className="absolute bottom-[-1px] left-0 w-full h-0.5 bg-[#CC0000]"></div>}
                </button>
              )}
              
              {hasCustomFields && (
                <button
                  onClick={() => setActiveTab('advanced')}
                  className={`pb-4 text-xs font-bold tracking-[0.1em] uppercase transition-colors relative ${activeTab === 'advanced'
                    ? 'text-[#111827]'
                    : 'text-[#5A5A5A] hover:text-[#111827]'
                    }`}
                >
                  ADVANCED
                  {activeTab === 'advanced' && <div className="absolute bottom-[-1px] left-0 w-full h-0.5 bg-[#CC0000]"></div>}
                </button>
              )}
              
              <button
                onClick={() => setActiveTab('reviews')}
                className={`pb-4 text-xs font-bold tracking-[0.1em] uppercase transition-colors relative ${activeTab === 'reviews'
                  ? 'text-[#111827]'
                  : 'text-[#5A5A5A] hover:text-[#111827]'
                  }`}
              >
                REVIEWS ({totalReviews || product.reviews_count || productReviews?.length || 0})
                {activeTab === 'reviews' && <div className="absolute bottom-[-1px] left-0 w-full h-0.5 bg-[#CC0000]"></div>}
              </button>
            </div>

            <div className="w-full">
              {activeTab === 'description' && (
                <div className="prose prose-lg max-w-none prose-headings:font-black prose-headings:uppercase prose-p:text-[#5A5A5A] prose-a:text-[#CC0000] max-h-[500px] overflow-y-auto pr-4 custom-scrollbar" dangerouslySetInnerHTML={{ __html: product.description || '' }} />
              )}

              {activeTab === 'specifications' && product.specifications && (
                <div className="prose prose-lg max-w-none prose-headings:font-black prose-headings:uppercase prose-p:text-[#5A5A5A] max-h-[500px] overflow-y-auto pr-4 custom-scrollbar" dangerouslySetInnerHTML={{ __html: product.specifications }} />
              )}

              {activeTab === 'details' && product.details && (
                <div className="prose prose-lg max-w-none prose-headings:font-black prose-headings:uppercase prose-p:text-[#5A5A5A] max-h-[500px] overflow-y-auto pr-4 custom-scrollbar" dangerouslySetInnerHTML={{ __html: product.details }} />
              )}

              {activeTab === 'advanced' && hasCustomFields && (
                <div className="space-y-6 max-h-[500px] overflow-y-auto pr-4 custom-scrollbar">
                  <div>
                    <h3 className="text-xl font-black text-[#111827] mb-2 uppercase tracking-tight">Technical Data</h3>
                    <p className="text-[#5A5A5A] text-sm">Detailed performance specifications and parameters.</p>
                  </div>
                  <div className="border border-gray-200">
                    <div className="divide-y divide-gray-200">
                      {customFields.map((field: any, index: number) => (
                        <div key={index} className="flex flex-col sm:flex-row hover:bg-[#F5F5F5] transition-colors">
                          <div className="px-6 py-4 sm:w-1/3 bg-gray-50/50">
                            <span className="text-xs font-bold text-[#111827] tracking-[0.1em] uppercase">
                              {field.name || field.label || `PARAM_${index + 1}`}
                            </span>
                          </div>
                          <div className="px-6 py-4 sm:w-2/3 border-l border-gray-100">
                            <span className="text-sm text-[#5A5A5A]">
                              {typeof field.value === 'object' ? JSON.stringify(field.value) : (field.value || 'N/A')}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="w-full">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-12 gap-6 bg-gray-50 p-6 sm:p-8 border border-gray-200">
                    <div>
                      <div className="text-3xl font-black text-[#111827] uppercase tracking-tight mb-2">
                        {(averageRating || product.average_rating || 0).toFixed(1)} <span className="text-[#5A5A5A] text-xl">/ 5.0</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex text-[#CC0000]">
                          {[1, 2, 3, 4, 5].map((star) => {
                            const rating = averageRating || product.average_rating || 0;
                            return (
                              <Star
                                key={star}
                                className={`h-4 w-4 ${star <= Math.floor(Number(rating)) ? 'fill-current' : 'text-gray-300'}`}
                              />
                            );
                          })}
                        </div>
                        <span className="text-xs font-bold tracking-[0.1em] uppercase text-[#5A5A5A]">
                          BASED ON {totalReviews || 0} REVIEWS
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        if (!isLoggedIn) {
                          window.location.href = generateStoreUrl('store.login', store);
                          return;
                        }
                        setShowReviewModal(true);
                      }}
                      className="px-8 py-4 bg-[#CC0000] hover:bg-red-700 text-white text-xs font-bold tracking-[0.1em] uppercase transition-colors rounded-none"
                    >
                      WRITE A REVIEW
                    </button>
                  </div>

                  <div className="space-y-8 max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
                    {productReviews && productReviews.length > 0 ? (
                      productReviews.map((review: any) => (
                        <div key={review.id} className="border-b border-gray-200 pb-8">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-gray-100 flex items-center justify-center text-[#111827] text-xs font-bold">
                                {review.customer_name?.charAt(0).toUpperCase()}
                              </div>
                              <span className="font-bold text-sm text-[#111827] uppercase">{review.customer_name}</span>
                            </div>
                            <span className="text-xs text-[#5A5A5A] font-bold tracking-widest uppercase">{review.created_at}</span>
                          </div>
                          
                          <div className="flex text-[#CC0000] mb-3">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-3 w-3 ${star <= review.rating ? 'fill-current' : 'text-gray-200'}`}
                              />
                            ))}
                          </div>
                          
                          <h4 className="font-black text-base text-[#111827] uppercase mb-2">{review.title}</h4>
                          <p className="text-[#5A5A5A] text-sm leading-relaxed">{review.content}</p>
                          
                          {review.store_response && (
                            <div className="bg-gray-50 border-l-2 border-[#CC0000] p-6 mt-6">
                              <div className="font-bold text-[10px] text-[#111827] tracking-[0.1em] uppercase mb-2">STORE RESPONSE</div>
                              <p className="text-[#5A5A5A] text-sm italic">{review.store_response}</p>
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-12 border border-gray-200 bg-gray-50">
                        <p className="text-[#5A5A5A] text-sm font-bold tracking-wide uppercase">NO REVIEWS YET. BE THE FIRST TO REVIEW THIS PART.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <CarsRelatedProducts
          products={relatedProducts}
          title="RELATED PARTS"
          subtitle="Explore more performance upgrades matching your vehicle specifications."
          storeSettings={storeSettings}
          currencies={currencies as any}
        />
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8">
          <div className="absolute inset-0 bg-[#111827]/70" onClick={() => setShowReviewModal(false)}></div>

          <div className="relative w-full max-w-xl rounded-none shadow-2xl overflow-hidden">
            {/* Modal Header - Red accent stripe */}
            <div className="relative bg-white px-8 py-6 border-l-4 border-[#CC0000]">
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="absolute right-5 top-5 text-gray-400 hover:text-[#111827] transition-colors p-1"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-1 h-8 bg-[#CC0000]"></div>
                <div>
                  <h3 className="text-xl font-black text-[#111827] tracking-tight uppercase">Write a Review</h3>
                  <p className="text-[#5A5A5A] text-[10px] font-bold tracking-[0.15em] uppercase mt-0.5">Rate Your Experience</p>
                </div>
              </div>
            </div>

            {/* Modal Body - Light */}
            <div className="bg-[#F4F5F7] px-8 py-8 border-t border-gray-200">
              <form className="space-y-5" onSubmit={async (e) => {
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

                    setProductReviews((prev: any[]) => {
                      const updatedReviews = [newReview, ...prev];
                      const totalRating = updatedReviews.reduce((sum, review) => sum + review.rating, 0);
                      const newAverage = totalRating / updatedReviews.length;
                      setAverageRating(newAverage);
                      return updatedReviews;
                    });
                    setTotalReviews((prev: number) => prev + 1);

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
                {/* Star Rating */}
                <div>
                  <label className="block text-[10px] font-bold text-[#5A5A5A] mb-2 tracking-[0.15em] uppercase">Your Rating *</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className="p-1 focus:outline-none"
                        onClick={() => setReviewRating(star)}
                      >
                        <Star
                          className={`h-7 w-7 transition-colors ${star <= reviewRating ? 'text-[#CC0000] fill-[#CC0000]' : 'text-gray-300 hover:text-[#CC0000]'}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Review Title */}
                <div>
                  <label htmlFor="cars-review-title" className="block text-[10px] font-bold text-[#5A5A5A] mb-2 tracking-[0.15em] uppercase">Review Title *</label>
                  <input
                    type="text"
                    id="cars-review-title"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-none focus:outline-none focus:border-[#CC0000] bg-white text-[#111827] placeholder:text-gray-400 transition-colors text-sm font-bold tracking-wide"
                    placeholder="Give your review a title"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    required
                  />
                </div>

                {/* Review Content */}
                <div>
                  <label htmlFor="cars-review-content" className="block text-[10px] font-bold text-[#5A5A5A] mb-2 tracking-[0.15em] uppercase">Your Review *</label>
                  <textarea
                    id="cars-review-content"
                    rows={4}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-none focus:outline-none focus:border-[#CC0000] bg-white text-[#111827] placeholder:text-gray-400 transition-colors resize-none text-sm"
                    placeholder="Write your review here..."
                    value={reviewContent}
                    onChange={(e) => setReviewContent(e.target.value)}
                    required
                  ></textarea>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end pt-2">
                  <button
                    type="button"
                    className="w-full sm:w-auto inline-flex justify-center border-2 border-gray-200 px-8 py-3 bg-white text-xs font-bold text-[#111827] hover:border-[#111827] transition-all tracking-[0.15em] uppercase rounded-none"
                    onClick={() => setShowReviewModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="w-full sm:w-auto inline-flex justify-center border-2 border-[#CC0000] px-8 py-3 !bg-[#CC0000] text-xs font-bold !text-white hover:!bg-[#A30000] hover:border-[#A30000] transition-all tracking-[0.15em] uppercase rounded-none disabled:opacity-50 disabled:cursor-not-allowed"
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

function CarsProductDetail(props: CarsProductDetailProps) {
  return (
    <>
      <Head title={`${props.product.name} - ${props.store.name}`} />
      <CarsProductDetailContent {...props} />
    </>
  );
}

export default CarsProductDetail;