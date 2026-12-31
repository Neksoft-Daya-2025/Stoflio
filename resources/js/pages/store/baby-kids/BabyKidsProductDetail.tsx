import CatalogPurchase from '@/components/store/CatalogPurchase';
import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { CartProvider } from '@/contexts/CartContext';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import { toast } from '@/components/custom-toast';
import { Star, Heart, X } from 'lucide-react';
import BabyKidsProductCard from '@/components/store/baby-kids/BabyKidsProductCard';

interface BabyKidsProductDetailProps {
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

function BabyKidsProductDetailContent({
  product,
  relatedProducts = [],
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: BabyKidsProductDetailProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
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

  const { props } = usePage<any>();
  const storeSettings = (props as any).storeSettings || {};
  const currencies = ((props as any).currencies as any) || [];
  const primaryColor = (storeContent || (props as any).storeContent)?.theme_colors?.primary || '#917EAD';
  
  const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();
  const { addToCart, loading: cartLoading } = useCart();
  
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
  
  // Parse images from comma-separated string and ensure all images are included
  const images = (() => {
    let imageList: string[] = [];

    // Parse additional images first if they exist (comma-separated)
    if (product.images) {
      const imageUrls = product.images.split(',').map(url => url.trim()).filter(url => url && url !== '');
      imageList.push(...imageUrls);
    }

    // Add cover image if it exists and not already included
    if (product.cover_image && !imageList.includes(product.cover_image)) {
      imageList.unshift(product.cover_image); // Add cover image at the beginning
    }

    // Remove any empty or invalid URLs
    imageList = imageList.filter(url => url && url.trim() !== '');

    // Fallback to placeholder if no images
    if (imageList.length === 0) {
      imageList.push(`https://placehold.co/600x600/fef7f7/ec4899?text=${encodeURIComponent(product.name)}`);
    }

    return imageList;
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
  const allVariantsSelected = hasVariants
    ? productVariants.every((v: any) => selectedVariants[v.name])
    : true;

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

  const handleAddToCart = async () => {
    if (hasVariants) {
      const allVariantsSelected = productVariants.every(
        variant => selectedVariants[variant.name]
      );
      if (!allVariantsSelected) {
        alert('Please select all options');
        return;
      }
    }
    
    await addToCart(product, selectedVariants, quantity);
  };

  const handleVariantChange = (variantName: string, value: string) => {
    setSelectedVariants(prev => ({
      ...prev,
      [variantName]: value
    }));
  };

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
              <Link
                href={generateStoreUrl('store.products', store)}
                className="text-[#837398] hover:text-[#917EAD] transition-colors duration-300 font-medium"
              >
                Products
              </Link>
              {product.category && (
                <>
                  <svg className="w-4 h-4 text-[#917EAD]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                  </svg>
                  <Link 
                    href={generateStoreUrl('store.products', store) + '?category=' + product.category.id} 
                    className="text-[#837398] hover:text-[#917EAD] transition-colors duration-300 font-medium"
                  >
                    {product.category.name}
                  </Link>
                  <svg className="w-4 h-4 text-[#917EAD]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                  </svg>
                </>
              )}
              <span className="text-[#342A45] font-bold line-clamp-1 max-w-xs sm:max-w-md lg:max-w-lg">{product.name}</span>
            </nav>
          </div>
        </section>

        {/* Banner Section */}
        <section className="bg-[var(--primary)] py-12 lg:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="text-center max-w-4xl mx-auto">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.1] tracking-tight">
                {product.name}
              </h1>
            </div>
          </div>
        </section>

        {/* Product Detail */}
        <div className="bg-white py-12 lg:py-20 relative">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-start">
              
              {/* Left Column — Images (Sticky) */}
              <div className="w-full lg:w-[45%] xl:w-[50%] lg:sticky lg:top-28 z-10 flex flex-col gap-4">
                {/* Main Image */}
                <div className="bg-[#EFECF3] rounded-3xl overflow-hidden border border-[#EAE4F2] relative group">
                  <div className="aspect-square w-full">
                    <img
                      src={images[selectedImage] ? getImageUrl(images[selectedImage]) : `https://placehold.co/800x800/F5F8F9/5A8B9C?text=${encodeURIComponent(product.name)}`}
                      alt={product.name}
                      className="w-full h-full object-cover transition-colors duration-700"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://placehold.co/800x800/F5F8F9/5A8B9C?text=${encodeURIComponent(product.name)}`;
                      }}
                    />
                  </div>
                  {/* Badges Overlay */}
                  <div className="absolute top-5 left-5 flex flex-col items-start gap-2">
                    {isDisplayOnSale && (
                      <span className="bg-[#917EAD] text-white px-3.5 py-1.5 rounded-full text-xs font-extrabold shadow-sm tracking-wide">
                        -{Math.round(((displayPrice - displaySalePrice!) / displayPrice) * 100)}%
                      </span>
                    )}
                    {!isInStock && (
                      <span className="bg-white/95 backdrop-blur-sm border border-[#EAE4F2] text-[#837398] px-3.5 py-1.5 rounded-full text-xs font-extrabold shadow-sm tracking-wide">
                        Sold Out
                      </span>
                    )}
                  </div>
                </div>
                
                {/* Thumbnails */}
                {images.length > 1 && (
                  <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
                    {images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 transition-all duration-300 ${
                          selectedImage === index ? 'border-[#917EAD] ring-4 ring-[#917EAD]/10' : 'border-[#EAE4F2] hover:border-[#CDC4D9]'
                        } bg-[#EFECF3]`}
                      >
                        <img
                          src={getImageUrl(image)}
                          alt={`${product.name} ${index + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://placehold.co/150x150/F5F8F9/5A8B9C?text=${index + 1}`;
                          }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column — Details & Tabs */}
              <div className="w-full lg:w-[55%] xl:w-[50%] flex flex-col gap-6 sm:gap-8 lg:gap-10">
                
                {/* 1. Core Info */}
                <div className="flex flex-col gap-3 sm:gap-4 lg:gap-5">
                  {/* Category & Rating Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
                    {product.category && (
                      <span className="text-[#837398] text-xs sm:text-sm font-bold bg-[#EFECF3] px-3 py-1 sm:px-4 sm:py-1.5 rounded-full">
                        {product.category.name}
                      </span>
                    )}
                    {(product.average_rating || product.rating || product.total_reviews || product.reviews_count) ? (
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => {
                            const rating = averageRating || product.average_rating || product.rating || 0;
                            return (
                              <Star key={i} className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${i < Math.floor(Number(rating)) ? 'text-[#F5B84B] fill-[#F5B84B]' : 'text-[#EAE4F2]'}`} />
                            );
                          })}
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-[#837398] ml-1">
                          {Number(averageRating || product.average_rating || product.rating || 0).toFixed(1)} 
                          <span className="font-medium text-[#A99CB8] ml-1">({totalReviews || product.total_reviews || product.reviews_count || 0})</span>
                        </span>
                      </div>
                    ) : null}
                  </div>

                  {/* Title */}
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-[40px] font-extrabold text-[#342A45] leading-[1.1] tracking-tight">
                    {product.name}
                  </h1>

                  {/* Price Row */}
                  <div className="flex flex-wrap items-end gap-2 sm:gap-3 mt-2">
                    <span className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#917EAD] leading-none">
                      {formatCurrency((isDisplayOnSale ? displaySalePrice : displayPrice) as any, storeSettings as any, currencies as any)}
                    </span>
                    {isDisplayOnSale && (
                      <span className="text-lg sm:text-xl font-bold text-[#A99CB8] line-through mb-0.5 sm:mb-1">
                        {formatCurrency(displayPrice as any, storeSettings as any, currencies as any)}
                      </span>
                    )}
                  </div>
                </div>

                {/* 2. Options & Variants */}
                {hasVariants && (
                  <div className="flex flex-col gap-4 sm:gap-5 lg:gap-6">
                    {(() => {
                      const productVariants = (() => {
                        if (!product.variants) return [];
                        if (Array.isArray(product.variants)) return product.variants;
                        try { return JSON.parse(product.variants); } catch { return []; }
                      })();
                      
                      return productVariants.map((variant) => (
                        <div key={variant.name} className="flex flex-col gap-2 sm:gap-3">
                          <label className="text-xs sm:text-sm font-bold text-[#342A45]">
                            {variant.name}
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {variant.values.map((value) => (
                              <button
                                key={value}
                                onClick={() => handleVariantChange(variant.name, value)}
                                className={`px-3 py-2 sm:px-4 sm:py-2.5 lg:px-5 lg:py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-300 border-2 ${
                                  selectedVariants[variant.name] === value
                                    ? 'border-[#917EAD] bg-[#917EAD] text-white shadow-md'
                                    : 'border-[#EAE4F2] bg-white text-[#837398] hover:border-[#CDC4D9] hover:bg-[#EFECF3]'
                                }`}
                              >
                                {value}
                              </button>
                            ))}
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                )}

                {/* 3. Actions (Quantity + Cart + Wishlist) */}
                <div className="flex flex-col gap-4 bg-[#EFECF3] p-4 sm:p-5 lg:p-6 rounded-2xl sm:rounded-3xl border border-[#EAE4F2]">
                  {/* Stock Status */}
                  <div className="flex items-center justify-between pb-3 border-b border-[#EAE4F2]">
                    <span className="text-sm font-bold text-[#342A45]">Availability</span>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${isInStock ? 'bg-emerald-400' : 'bg-red-400'}`}></span>
                      <span className="text-sm font-bold text-[#837398]">
                        {isInStock ? `In Stock (${displayStock ?? product.stock})` : 'Out of Stock'}
                      </span>
                    </div>
                  </div>

                  {/* Quantity + Add to Cart + Wishlist Row */}
                  <div className="flex items-stretch gap-2 sm:gap-3">
                    {/* Quantity Selector */}
                    <div className="flex items-center bg-white border-2 border-[#EAE4F2] rounded-xl sm:rounded-2xl p-1 w-28 sm:w-32 flex-shrink-0">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-8 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg text-[#837398] hover:bg-[#EFECF3] hover:text-[#917EAD] transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20 12H4"/></svg>
                      </button>
                      <span className="text-base sm:text-lg font-bold text-[#342A45] flex-1 text-center">{quantity}</span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-8 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg text-[#837398] hover:bg-[#EFECF3] hover:text-[#917EAD] transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"/></svg>
                      </button>
                    </div>

                    {/* Add to Cart Button - Icon only on mobile, text + icon on desktop */}
                    <CatalogPurchase><button
                      onClick={handleAddToCart}
                      disabled={cartLoading || !isInStock || !allVariantsSelected}
                      className="flex-1 h-11 sm:h-12 bg-[#917EAD] text-white rounded-xl sm:rounded-2xl font-bold text-sm sm:text-base hover:bg-[#7A6894] transition-all duration-300 shadow-md hover:shadow-lg disabled:bg-[#A99CB8] disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-2"
                      aria-label={cartLoading ? 'Adding to cart' : 'Add to cart'}
                    >
                      <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                      <span className="hidden sm:inline">
                        {cartLoading ? 'Adding...' : 'Add to Cart'}
                      </span>
                    </button></CatalogPurchase>

                    {/* Wishlist Button - Icon Only */}
                    <button
                      onClick={async () => await toggleWishlist(product.id)}
                      disabled={wishlistLoading}
                      className={`w-11 h-11 sm:w-12 sm:h-12 flex-shrink-0 flex items-center justify-center rounded-xl sm:rounded-2xl transition-all duration-300 border-2 ${
                        isProductInWishlist
                          ? 'bg-[#917EAD] text-white border-[#917EAD] shadow-md'
                          : 'bg-white text-[#917EAD] border-[#EAE4F2] hover:border-[#917EAD] hover:bg-[#EFECF3]'
                      } ${wishlistLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                      aria-label={isProductInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
                    >
                      <Heart className={`w-5 h-5 ${isProductInWishlist ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* 4. Details Tabs (Moved inside Right Column) */}
                <div className="flex flex-col border border-[#EAE4F2] rounded-3xl overflow-hidden mt-2">
                  {/* Tabs Header */}
                  <div className="flex overflow-x-auto custom-scrollbar border-b border-[#EAE4F2] bg-[#EFECF3]">
                    <button
                      onClick={() => setActiveTab('description')}
                      className={`flex-shrink-0 px-6 py-4 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${
                        activeTab === 'description' ? 'border-[#917EAD] text-[#917EAD] bg-white' : 'border-transparent text-[#837398] hover:text-[#917EAD]'
                      }`}
                    >
                      Description
                    </button>
                    {product.specifications && (
                      <button
                        onClick={() => setActiveTab('specifications')}
                        className={`flex-shrink-0 px-6 py-4 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${
                          activeTab === 'specifications' ? 'border-[#917EAD] text-[#917EAD] bg-white' : 'border-transparent text-[#837398] hover:text-[#917EAD]'
                        }`}
                      >
                        Specifications
                      </button>
                    )}
                    {product.details && (
                      <button
                        onClick={() => setActiveTab('details')}
                        className={`flex-shrink-0 px-6 py-4 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${
                          activeTab === 'details' ? 'border-[#917EAD] text-[#917EAD] bg-white' : 'border-transparent text-[#837398] hover:text-[#917EAD]'
                        }`}
                      >
                        Details
                      </button>
                    )}
                    {hasCustomFields && (
                      <button
                        onClick={() => setActiveTab('advanced')}
                        className={`flex-shrink-0 px-6 py-4 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${
                          activeTab === 'advanced' ? 'border-[#917EAD] text-[#917EAD] bg-white' : 'border-transparent text-[#837398] hover:text-[#917EAD]'
                        }`}
                      >
                        Advanced
                      </button>
                    )}
                    <button
                      onClick={() => setActiveTab('reviews')}
                      className={`flex-shrink-0 px-6 py-4 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${
                        activeTab === 'reviews' ? 'border-[#917EAD] text-[#917EAD] bg-white' : 'border-transparent text-[#837398] hover:text-[#917EAD]'
                      }`}
                    >
                      Reviews ({totalReviews || 0})
                    </button>
                  </div>

                  {/* Tabs Content */}
                  <div className="p-6 sm:p-8 bg-white h-[500px] lg:h-[600px] flex flex-col relative">
                    {activeTab === 'description' && (
                      <div 
                        className="prose prose-sm sm:prose-base max-w-none text-[#837398] leading-relaxed overflow-y-auto custom-scrollbar pr-2"
                        dangerouslySetInnerHTML={{ __html: product.description || 'No description available.' }}
                      />
                    )}

                    {activeTab === 'specifications' && product.specifications && (
                      <div 
                        className="prose prose-sm sm:prose-base max-w-none text-[#837398] leading-relaxed overflow-y-auto custom-scrollbar pr-2"
                        dangerouslySetInnerHTML={{ __html: product.specifications }}
                      />
                    )}

                    {activeTab === 'details' && product.details && (
                      <div 
                        className="prose prose-sm sm:prose-base max-w-none text-[#837398] leading-relaxed overflow-y-auto custom-scrollbar pr-2"
                        dangerouslySetInnerHTML={{ __html: product.details }}
                      />
                    )}

                    {activeTab === 'advanced' && hasCustomFields && (
                      <div className="flex flex-col gap-3 overflow-y-auto custom-scrollbar pr-2">
                        {customFields.map((field, index) => (
                          <div key={index} className="flex flex-col sm:flex-row gap-1 sm:gap-4 p-4 bg-[#EFECF3] rounded-2xl border border-[#EAE4F2] flex-shrink-0">
                            <span className="text-sm font-bold text-[#342A45] sm:w-1/3 shrink-0">
                              {field.name || field.label || `Field ${index + 1}`}
                            </span>
                            <span className="text-sm text-[#837398]">
                              {typeof field.value === 'object' ? JSON.stringify(field.value) : (field.value || 'N/A')}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeTab === 'reviews' && (
                      <div className="flex flex-col gap-6 h-full overflow-hidden">
                        {/* Review Header (Fixed) */}
                        <div className="flex-shrink-0 flex flex-col sm:flex-row items-center justify-between gap-4 p-6 bg-[#EFECF3] rounded-2xl border border-[#EAE4F2]">
                          <div className="flex items-center gap-4">
                            <div className="text-4xl font-black text-[#917EAD]">
                              {Number(averageRating || product.average_rating || product.rating || 0).toFixed(1)}
                            </div>
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => {
                                  const rating = averageRating || product.average_rating || product.rating || 0;
                                  return <Star key={i} className={`w-4 h-4 ${i < Math.floor(Number(rating)) ? 'text-[#F5B84B] fill-[#F5B84B]' : 'text-[#EAE4F2]'}`} />;
                                })}
                              </div>
                              <span className="text-xs font-bold text-[#837398]">Based on {totalReviews || 0} reviews</span>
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
                            className="bg-white border-2 border-[#917EAD] text-[#917EAD] px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-[#917EAD] hover:text-white transition-colors duration-300 w-full sm:w-auto"
                          >
                            Write a Review
                          </button>
                        </div>

                        {/* Review List (Scrollable) */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
                          {productReviews && productReviews.length > 0 ? (
                            <div className="flex flex-col gap-4 pb-2">
                              {productReviews.map((review) => (
                                <div key={review.id} className="flex flex-col gap-3 p-5 border border-[#EAE4F2] rounded-2xl">
                                  <div className="flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 bg-[#917EAD]/10 text-[#917EAD] rounded-full flex items-center justify-center font-bold text-lg">
                                        {review.customer_name?.charAt(0)?.toUpperCase() || 'U'}
                                      </div>
                                      <div className="flex flex-col">
                                        <span className="text-sm font-bold text-[#342A45]">{review.customer_name || 'Anonymous'}</span>
                                        <span className="text-xs font-medium text-[#A99CB8]">{review.created_at}</span>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-0.5">
                                      {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'text-[#F5B84B] fill-[#F5B84B]' : 'text-[#EAE4F2]'}`} />
                                      ))}
                                    </div>
                                  </div>
                                  
                                  {review.title && <h4 className="text-sm font-bold text-[#342A45] mt-1">{review.title}</h4>}
                                  <p className="text-sm text-[#837398] leading-relaxed">{review.content}</p>

                                  {review.store_response && (
                                    <div className="mt-3 bg-[#EFECF3] p-4 rounded-xl border-l-4 border-[#917EAD]">
                                      <span className="block text-xs font-bold text-[#917EAD] mb-1">Store Response:</span>
                                      <p className="text-sm text-[#837398] leading-relaxed">{review.store_response}</p>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="flex flex-col items-center justify-center py-10 text-center h-full">
                              <div className="w-16 h-16 bg-[#EFECF3] rounded-full flex items-center justify-center mb-4 text-[#A99CB8]">
                                <Star className="w-8 h-8" />
                              </div>
                              <h3 className="text-lg font-bold text-[#342A45] mb-1">No Reviews Yet</h3>
                              <p className="text-sm text-[#837398]">Be the first to review this product.</p>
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

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="py-20 lg:py-28 bg-white">
            <div className="container mx-auto px-4 sm:px-6 lg:px-12">
              {/* CENTERED HEADER SECTION */}
              <div className="text-center mb-16 max-w-3xl mx-auto">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#342A45] leading-[1.1] tracking-tight mb-5">
                  You Might Also Love
                </h2>
                <p className="text-base sm:text-lg text-[#837398] font-medium leading-relaxed">
                  More amazing products for your little ones
                </p>
              </div>

              {/* Products Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {relatedProducts.slice(0, 4).map((relatedProduct) => (
                  <BabyKidsProductCard
                    key={relatedProduct.id}
                    product={relatedProduct}
                    storeSettings={storeSettings}
                    currencies={currencies}
                  />
                ))}
              </div>

              {/* View All Button - Below Grid */}
              <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href={generateStoreUrl('store.products', store)}
                  className="inline-flex items-center justify-center w-full sm:w-auto bg-[#917EAD] hover:bg-[#7A6894] text-white px-8 py-4 rounded-2xl font-semibold text-sm transition-all duration-300"
                >
                  <span>View All Products</span>
                  <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            </div>
          </section>
        )}
        
        {/* Review Modal */}
        {showReviewModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                <div className="absolute inset-0 bg-[#342A45]/50 backdrop-blur-sm" onClick={() => setShowReviewModal(false)}></div>
              </div>
              <div className="inline-block align-bottom bg-white rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-[#EAE4F2]">
                <div className="flex items-center justify-between bg-[#917EAD] px-6 py-4 rounded-t-3xl">
                  <h3 className="text-xl font-extrabold text-white">Write a Review</h3>
                  <button onClick={() => setShowReviewModal(false)} className="text-white/80 hover:text-white transition-colors duration-300">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="bg-white px-6 pt-6 pb-4 sm:p-8 sm:pb-6">
                  <div className="sm:flex sm:items-start">
                    <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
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
                            toast.success('Thank you for your review!');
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
                              const updatedReviews = [newReview, ...prev];
                              const totalRating = updatedReviews.reduce((sum, review) => sum + review.rating, 0);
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
                            toast.error(data.message || 'Error submitting review');
                          }
                        } catch (error) {
                          console.error('Error submitting review:', error);
                          toast.error('An unexpected error occurred. Please try again.');
                        } finally {
                          setIsSubmittingReview(false);
                        }
                      }}>
                        <div>
                          <label className="block text-sm font-bold text-[#342A45] mb-2">Rating</label>
                          <div className="flex space-x-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button type="button" key={star} onClick={() => setReviewRating(star)} className="focus:outline-none">
                                <Star className={`h-8 w-8 ${star <= reviewRating ? 'text-[#F5B84B] fill-[#F5B84B]' : 'text-[#EAE4F2]'}`} />
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label htmlFor="review-title" className="block text-sm font-bold text-[#342A45] mb-2">Title</label>
                          <input type="text" id="review-title" className="w-full px-4 py-3 border-2 border-[#EAE4F2] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#917EAD] focus:border-transparent transition-all bg-[#EFECF3] hover:bg-white" placeholder="Give your review a title" value={reviewTitle} onChange={(e) => setReviewTitle(e.target.value)} required />
                        </div>
                        <div>
                          <label htmlFor="review-content" className="block text-sm font-bold text-[#342A45] mb-2">Review</label>
                          <textarea id="review-content" rows={4} className="w-full px-4 py-3 border-2 border-[#EAE4F2] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#917EAD] focus:border-transparent transition-all bg-[#EFECF3] hover:bg-white resize-none" placeholder="Write your review here" value={reviewContent} onChange={(e) => setReviewContent(e.target.value)} required></textarea>
                        </div>
                        <div className="flex flex-col sm:flex-row-reverse sm:gap-3 mt-6">
                          <button type="submit" disabled={isSubmittingReview} className="w-full inline-flex justify-center rounded-2xl px-6 py-3 !bg-[#917EAD] text-sm font-bold !text-white hover:!bg-[#7A6894] sm:w-auto transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed">
                            {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                          </button>
                          <button type="button" className="mt-3 w-full inline-flex justify-center rounded-2xl border-2 border-[#EAE4F2] px-6 py-3 !bg-white text-sm font-bold !text-[#917EAD] hover:border-[#917EAD] hover:!bg-[#EFECF3] sm:mt-0 sm:w-auto transition-colors duration-300" onClick={() => setShowReviewModal(false)}>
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
        </div>
      </StoreLayout>
  );
}

export default function BabyKidsProductDetail(props: BabyKidsProductDetailProps) {
  return (
    <>
      <Head title={`${props.product.name} - ${props.store.name}`} />
      <CartProvider storeId={props.store.id} isLoggedIn={props.isLoggedIn}>
        <WishlistProvider>
          <BabyKidsProductDetailContent {...props} />
        </WishlistProvider>
      </CartProvider>
    </>
  );
}