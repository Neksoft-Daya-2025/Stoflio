import React, { useState, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Heart, ShoppingCart, Minus, Plus, Star, X } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/currency-formatter';
import { toast } from '@/components/custom-toast';
import FurnitureProductCard from '@/components/store/furniture-interior/FurnitureProductCard';
import AddToCartButton from '@/components/store/AddToCartButton';

interface FurnitureProductDetailProps {
  product: any;
  store: any;
  storeContent?: any;
  storeSettings?: any;
  currencies?: any[];
  customPages?: any[];
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  relatedProducts?: any[];
}

function FurnitureProductDetailContent({
  product,
  store,
  storeContent,
  storeSettings,
  currencies,
  customPages = [],
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  relatedProducts = []
}: FurnitureProductDetailProps) {
  const { props } = usePage();
  const finalStoreSettings = (storeSettings || props.storeSettings || {}) as any;
  const finalCurrencies = (currencies || props.currencies || []) as any[];

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('specifications');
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

  const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();
  const { addToCart, loading: cartLoading } = useCart();

  const isProductInWishlist = isInWishlist(product.id);
  const isOutOfStock = !product.is_active || product.stock <= 0;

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

  // Parse images from comma-separated string
  const productImages = (() => {
    let images: string[] = [];

    if (product.images) {
      const imageUrls = product.images.split(',').map((url: string) => url.trim()).filter((url: string) => url && url !== '');
      images.push(...imageUrls);
    }

    if (product.cover_image && !images.includes(product.cover_image)) {
      images.unshift(product.cover_image);
    }

    images = images.filter(url => url && url.trim() !== '');

    if (images.length === 0) {
      images.push(`https://placehold.co/600x600/fef3c7/d97706?text=${encodeURIComponent(product.name)}`);
    }

    return images;
  })();

  const hasDiscount = product.sale_price && parseFloat(String(product.sale_price)) > 0 && parseFloat(String(product.sale_price)) < parseFloat(String(product.price));
  const discountPercentage = hasDiscount ? Math.round(((parseFloat(String(product.price)) - parseFloat(String(product.sale_price))) / parseFloat(String(product.price))) * 100) : 0;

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

    const matchingOption = variantOptions.find((opt: any) => {
      const optName = opt.variant_name || opt.variant || opt.name || '';
      return optName.toLowerCase() === comboName.toLowerCase() ||
        optName.toLowerCase() === comboParts.join('-').toLowerCase();
    });

    if (matchingOption) {
      const vPrice = parseFloat(String(matchingOption.price || matchingOption.variant_price || 0));
      const vSalePrice = (matchingOption.sale_price || matchingOption.variant_sale_price) ? parseFloat(String(matchingOption.sale_price || matchingOption.variant_sale_price)) : null;

      return {
        price: vPrice > 0 ? vPrice : parseFloat(String(product.price as any)),
        sale_price: (vSalePrice && vSalePrice > 0) ? vSalePrice : null,
        stock: matchingOption.stock !== undefined ? parseInt(String(matchingOption.stock)) : (matchingOption.quantity !== undefined ? parseInt(String(matchingOption.quantity)) : product.stock)
      };
    }

    return {
      price: parseFloat(String(product.price)),
      sale_price: product.sale_price ? parseFloat(String(product.sale_price)) : null,
      stock: product.stock
    };
  };

  const { price: displayPrice, sale_price: displaySalePrice, stock: displayStock, incomplete } = getVariantPrices();
  const isInStock = (displayStock !== undefined ? displayStock : product.stock) > 0 && product.is_active;
  const isDisplayOnSale = displaySalePrice !== null && displaySalePrice !== undefined && displaySalePrice > 0 && displaySalePrice < displayPrice;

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
    (productVariants && productVariants.every((variant: any) => selectedVariants[variant.name]));

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    if (hasVariants && !allVariantsSelected) {
      // toast.error('Please select all options');
      return;
    }
    await addToCart(product, hasVariants ? selectedVariants : {}, quantity);
  };

  const handleWishlistToggle = async () => {
    await toggleWishlist(product.id);
  };

  // Set default tab to description
  useEffect(() => {
    setActiveTab('description');
  }, [product]);

  return (
    <>
      {/* Breadcrumb Navigation */}
      <section className="border-b border-[#2C2A28]/5 bg-[#F5F2EC]/50 py-4">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <nav className="flex min-w-0 items-center text-sm font-light">
            <Link href={generateStoreUrl('store.home', store)} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors shrink-0">
              Home
            </Link>
            <span className="mx-3 text-[#2C2A28]/30 font-light shrink-0">/</span>
            <Link href={generateStoreUrl('store.products', store)} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors shrink-0">
              Products
            </Link>
            <span className="mx-3 text-[#2C2A28]/30 font-light shrink-0">/</span>
            {product.category && (
              <>
                <Link href={generateStoreUrl('store.products', store) + '?category=' + product.category?.id} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors shrink-0">
                  {product.category?.name}
                </Link>
                <span className="mx-3 text-[#2C2A28]/30 font-light shrink-0">/</span>
              </>
            )}
            <span className="text-[#2C2A28] font-light min-w-0 truncate">
              {product.name}
            </span>
          </nav>
        </div>
      </section>

      {/* Banner Section */}
      <section className="bg-[#2C2A28] py-10 sm:py-12 lg:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 text-center">
          <h1 className="break-words font-serif text-2xl text-[#F5F2EC] max-w-4xl mx-auto sm:text-3xl lg:text-5xl">
            {product.name}
          </h1>
        </div>
      </section>

      <div className="bg-white py-10 sm:py-12 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="grid min-w-0 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-10 lg:gap-24">
            <div className="min-w-0 max-w-full space-y-6">
              <div className="flex min-w-0 max-w-full flex-col md:flex-row gap-5 items-start">
                {productImages.length > 1 && (
                  <div className="flex md:flex-col gap-3 order-2 md:order-1 overflow-x-auto md:overflow-visible w-full md:w-20 max-w-full">
                    {productImages.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`w-20 aspect-square rounded-xl overflow-hidden border-2 transition-all duration-300 flex-shrink-0 ${
                          selectedImage === index
                            ? 'border-[#2C2A28] opacity-100'
                            : 'border-[#E8E4DE] opacity-60 hover:opacity-100 hover:border-[#9A7E64]'
                        }`}
                      >
                        <img src={getImageUrl(image)} alt={`${product.name} ${index + 1}`} className="w-full h-full max-w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
                <div className="relative w-full max-w-full aspect-square rounded-[2rem] overflow-hidden bg-[#F5F2EC] order-1 md:order-2 group">
                  <img
                    src={getImageUrl(productImages[selectedImage]) || `https://placehold.co/800x1000/F5F2EC/9A7E64?text=${encodeURIComponent(product.name)}`}
                    alt={product.name}
                    className="w-full h-full max-w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {isDisplayOnSale && (
                    <div className="absolute top-5 left-5 bg-[#9A7E64] text-white px-4 py-1.5 text-xs font-medium rounded-full shadow-md tracking-wide">
                      {discountPercentage}% OFF
                    </div>
                  )}
                  {hasVariants && (
                    <div className="absolute top-15 left-5 bg-white backdrop-blur-sm text-[#2C2A28] px-3 py-1.5 text-sm font-medium rounded-full ">
                      Variants
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex min-w-0 flex-col">
              <div className="mb-8">
                {product.category && (
                  <span className="text-sm text-[#9A7E64] my-3 block font-medium">
                    {product.category.name}
                  </span>
                )}
                <h2 className="break-words text-2xl sm:text-3xl lg:text-5xl font-serif text-[#2C2A28] mb-6 sm:mb-8 leading-tight">
                  {product.name}
                </h2>

                {(product.average_rating || product.rating || product.total_reviews || product.reviews_count) && (
                  <div className="flex items-center gap-3 mb-8">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => {
                        const rating = averageRating || product.average_rating || product.rating || 0;
                        return (
                          <Star key={i} className={`w-4 h-4 ${i < Math.floor(Number(rating)) ? 'text-[#9A7E64] fill-[#9A7E64]' : 'text-[#E8E4DE]'}`} />
                        );
                      })}
                    </div>
                    <span className="text-[#2C2A28]/60 font-light text-sm">({Number(averageRating || product.average_rating || product.rating || 0).toFixed(1)}) {totalReviews || product.reviews_count || productReviews?.length || 0} Reviews</span>
                  </div>
                )}

                <div className="flex flex-wrap items-baseline gap-3 sm:gap-4 mt-2">
                  {isDisplayOnSale ? (
                    <>
                      <span className="text-3xl font-serif text-[#2C2A28]">
                        {formatCurrency(parseFloat(String(displaySalePrice || 0)) as any, finalStoreSettings as any, finalCurrencies as any)}
                      </span>
                      <span className="text-xl text-[#2C2A28]/40 line-through font-light">
                        {formatCurrency(parseFloat(String(displayPrice)) as any, finalStoreSettings as any, finalCurrencies as any)}
                      </span>
                    </>
                  ) : (
                    <span className="text-3xl font-serif text-[#2C2A28]">
                      {formatCurrency(parseFloat(String(displayPrice)) as any, finalStoreSettings as any, finalCurrencies as any)}
                    </span>
                  )}
                </div>
              </div>

              <div className="mb-10">
                <p className="text-base sm:text-lg font-light text-[#2C2A28]/75 leading-relaxed break-words">
                  {product.description?.replace(/<[^>]*>/g, '').substring(0, 220)}
                  {product.description && product.description.replace(/<[^>]*>/g, '').length > 220 ? '...' : ''}
                </p>
              </div>

              {hasVariants && (
                <div className="mb-8 space-y-6">
                  {productVariants.map((variant: any) => (
                    <div key={variant.name}>
                      <h4 className="text-sm font-medium text-[#2C2A28] mb-3">{variant.name}</h4>
                      <div className="flex flex-wrap gap-3">
                        {variant.values.map((value: string) => (
                          <button
                            key={value}
                            onClick={() => handleVariantChange(variant.name, value)}
                            className={`px-6 py-2.5 rounded-full text-sm font-light transition-all duration-300 border ${
                              selectedVariants[variant.name] === value
                                ? 'border-[#9A7E64] bg-[#9A7E64] text-white shadow-md'
                                : 'border-[#E8E4DE] text-[#2C2A28] hover:border-[#9A7E64] hover:bg-[#F5F2EC]'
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

              <div className="mt-10">
                <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
                  <div className="flex items-center justify-between border border-[#E8E4DE] rounded-full bg-white h-13 px-2 w-full sm:w-40 flex-shrink-0">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#F5F2EC] text-[#2C2A28] transition-colors disabled:opacity-50"
                      disabled={quantity <= 1}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-medium text-[#2C2A28] w-8 text-center">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#F5F2EC] text-[#2C2A28] transition-colors disabled:opacity-50"
                      disabled={displayStock !== undefined && quantity >= displayStock}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex min-w-0 flex-1 gap-3">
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
                      className="min-w-0 flex-1 bg-[#2C2A28] text-white h-13 py-3.5 rounded-full font-light tracking-wide hover:bg-[#9A7E64] transition-colors duration-300 flex items-center justify-center gap-3 shadow-md"
                      disabled={!allVariantsSelected || displayStock <= 0}
                      isShowOption={false}
                    />
                    <button
                      onClick={handleWishlistToggle}
                      disabled={wishlistLoading}
                      className={`w-13 h-13 p-3.5 rounded-full flex-shrink-0 flex items-center justify-center transition-colors duration-300 border ${
                        isProductInWishlist
                          ? 'border-[#9A7E64] bg-[#9A7E64] text-white'
                          : 'border-[#E8E4DE] bg-white text-[#2C2A28] hover:border-[#9A7E64] hover:bg-[#F5F2EC]'
                      } ${wishlistLoading ? 'cursor-not-allowed opacity-50' : ''}`}
                    >
                      <Heart className={`w-5 h-5 ${isProductInWishlist ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>
                {displayStock !== undefined && displayStock > 0 && displayStock < 10 && (
                  <p className="text-[#9A7E64] text-sm font-light mt-3 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9A7E64] inline-block animate-pulse"></span>
                    Only {displayStock} pieces left
                  </p>
                )}
                {displayStock !== undefined && displayStock <= 0 && (
                  <p className="text-red-500 text-sm font-light mt-3">Currently out of stock</p>
                )}
              </div>
            </div>
          </div>

          {/* Product Tabs */}
          <div className="mt-16 border-t border-[#2C2A28]/5 pt-16">
            {/* Tab Bar - centered */}
            <div className="flex flex-wrap justify-center gap-2 mb-10">
              {['description', ...(product.specifications ? ['specifications'] : []), ...(product.details ? ['details'] : []), ...(hasCustomFields ? ['advanced'] : []), 'reviews'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 sm:px-6 sm:py-2.5 rounded-full text-xs sm:text-sm font-light tracking-wide transition-colors duration-300 ${
                    activeTab === tab
                      ? '!bg-[#2C2A28] text-white'
                      : 'bg-[#F5F2EC] text-[#2C2A28]/60 hover:text-[#2C2A28] hover:bg-[#E8E4DE]'
                  }`}
                >
                  {tab === 'reviews'
                    ? `Reviews (${totalReviews || product.reviews_count || productReviews?.length || 0})`
                    : tab === 'advanced'
                    ? 'Additional Info'
                    : tab === 'details'
                    ? 'Product Details'
                    : tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* Tab Content - no card wrapper */}
            <div className="max-w-4xl mx-auto">

              {activeTab === 'description' && (
                <div
                  className="prose prose-slate max-w-none text-[#2C2A28]/80 font-light leading-relaxed prose-headings:font-serif prose-headings:text-[#2C2A28] prose-p:text-[#2C2A28]/75 prose-li:text-[#2C2A28]/75 max-h-[500px] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-[#E8E4DE] scrollbar-track-transparent hover:scrollbar-thumb-[#9A7E64]"
                  dangerouslySetInnerHTML={{ __html: product.description || 'Beautifully crafted furniture piece that brings warmth and elegance to your living space.' }}
                />
              )}

              {activeTab === 'specifications' && product.specifications && (
                <div
                  className="prose prose-slate max-w-none text-[#2C2A28]/80 font-light leading-relaxed prose-headings:font-serif prose-headings:text-[#2C2A28] max-h-[500px] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-[#E8E4DE] scrollbar-track-transparent hover:scrollbar-thumb-[#9A7E64]"
                  dangerouslySetInnerHTML={{ __html: product.specifications }}
                />
              )}

              {activeTab === 'details' && product.details && (
                <div
                  className="prose prose-slate max-w-none text-[#2C2A28]/80 font-light leading-relaxed prose-headings:font-serif prose-headings:text-[#2C2A28] max-h-[500px] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-[#E8E4DE] scrollbar-track-transparent hover:scrollbar-thumb-[#9A7E64]"
                  dangerouslySetInnerHTML={{ __html: product.details }}
                />
              )}

              {activeTab === 'advanced' && hasCustomFields && (
                <div className="divide-y divide-[#2C2A28]/8 max-h-[500px] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-[#E8E4DE] scrollbar-track-transparent hover:scrollbar-thumb-[#9A7E64]">
                  {customFields.map((field: any, index: number) => (
                    <div key={index} className="py-4 flex flex-col sm:flex-row gap-2 sm:gap-8 hover:bg-[#F5F2EC]/50 px-3 -mx-3 rounded-xl transition-colors">
                      <dt className="text-xs tracking-widest uppercase font-medium text-[#2C2A28]/50 sm:w-1/3 shrink-0 pt-1">
                        {field.name || field.label || `Field ${index + 1}`}
                      </dt>
                      <dd className="text-base font-light text-[#2C2A28] sm:w-2/3">
                        {typeof field.value === 'object' ? JSON.stringify(field.value) : (field.value || 'N/A')}
                      </dd>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div>
                  {/* Rating Summary + Write Review */}
                  <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-10 bg-[#F5F2EC]/60 px-5 py-5 sm:px-8 sm:py-6 rounded-[2rem]">
                    <div className="flex items-center gap-5">
                      <div className="text-5xl font-serif text-[#2C2A28]">{Number(averageRating || 0).toFixed(1)}</div>
                      <div>
                        <div className="flex gap-1 mb-1">
                          {[1,2,3,4,5].map(s => <Star key={s} className={`w-4 h-4 ${s <= Math.floor(Number(averageRating||0)) ? 'text-[#9A7E64] fill-[#9A7E64]' : 'text-[#E8E4DE]'}`} />)}
                        </div>
                        <p className="text-sm text-[#2C2A28]/50 font-light">{totalReviews || 0} Reviews</p>
                      </div>
                    </div>
                    <button
                      onClick={() => { if (!isLoggedIn) { window.location.href = generateStoreUrl('store.login', store); return; } setShowReviewModal(true); }}
                      className="px-8 py-3 !bg-[#2C2A28] text-white rounded-full font-light tracking-wide hover:!bg-[#9A7E64] transition-colors duration-500 w-full md:w-auto text-center text-sm"
                    >
                      Write a Review
                    </button>
                  </div>

                  {/* Reviews List */}
                  <div className="space-y-6 max-h-[500px] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-[#E8E4DE] scrollbar-track-transparent hover:scrollbar-thumb-[#9A7E64]">
                    {productReviews && productReviews.length > 0 ? productReviews.map((review: any) => (
                      <div key={review.id} className="pb-7 border-b border-[#2C2A28]/8 last:border-0">
                        <div className="flex items-start gap-4 mb-3">
                          <div className="w-11 h-11 bg-[#F5F2EC] rounded-full flex items-center justify-center shrink-0">
                            <span className="text-[#9A7E64] font-serif text-lg">{review.customer_name.charAt(0)}</span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-medium text-[#2C2A28]">{review.customer_name}</h4>
                              <span className="text-xs text-[#2C2A28]/40 font-light">{review.created_at}</span>
                            </div>
                            <div className="flex gap-0.5 mb-2">
                              {[...Array(5)].map((_,i) => <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'text-[#9A7E64] fill-[#9A7E64]' : 'text-[#E8E4DE]'}`} />)}
                            </div>
                            <h5 className="font-medium text-[#2C2A28] mb-1">{review.title}</h5>
                            <p className="text-[#2C2A28]/70 font-light leading-relaxed">{review.content}</p>
                            {review.store_response && (
                              <div className="mt-3 pl-4 border-l-2 border-[#9A7E64] bg-[#F5F2EC]/60 p-3 rounded-r-xl">
                                <span className="block text-xs tracking-widest uppercase text-[#9A7E64] mb-1 font-medium">Store Response</span>
                                <p className="text-sm font-light text-[#2C2A28]/70 italic">{review.store_response}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )) : (
                      <div className="text-center py-12">
                        <p className="text-[#2C2A28]/40 font-light">No reviews yet. Be the first to share your thoughts!</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="bg-[#F5F2EC]/50 py-20 border-t border-[#2C2A28]/5">
          <div className="container mx-auto px-6 lg:px-12">
            <div className="text-center mb-16">
              <h2 className="text-2xl sm:text-3xl lg:text-5xl font-serif text-[#2C2A28] mb-4">You Might Also Love</h2>
              <p className="text-[#2C2A28]/60 font-light text-base sm:text-lg">Discover more beautiful pieces for your home</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedProducts.slice(0, 4).map((relatedProduct) => (
                <FurnitureProductCard
                  key={relatedProduct.id}
                  product={{
                    id: relatedProduct.id,
                    name: relatedProduct.name,
                    price: relatedProduct.price,
                    sale_price: relatedProduct.sale_price,
                    cover_image: relatedProduct.cover_image,
                    image: relatedProduct.image,
                    slug: relatedProduct.slug || '',
                    href: generateStoreUrl('store.product', store, { id: relatedProduct.id }),
                    variants: relatedProduct.variants,
                    stock: relatedProduct.stock,
                    is_active: relatedProduct.is_active,
                    category: relatedProduct.category
                  }}
                  storeSettings={finalStoreSettings}
                  currencies={finalCurrencies}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8">
          <div className="absolute inset-0 bg-[#2C2A28]/50 backdrop-blur-sm" onClick={() => setShowReviewModal(false)}></div>

          <div className="relative w-full max-w-lg bg-[#F5F2EC] rounded-[2rem] shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="bg-[#2C2A28] px-8 py-6 relative">
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="absolute right-5 top-5 text-white/40 hover:text-white transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
              <h3 className="font-serif text-2xl text-[#F5F2EC]">Write a Review</h3>
              <p className="text-[#9A7E64] font-light text-sm mt-1">Share your thoughts on {product.name}</p>
            </div>

            {/* Modal Body */}
            <div className="px-8 py-8">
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
                  <label className="block text-sm font-medium text-[#2C2A28] mb-2">Your Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className="p-1 focus:outline-none"
                        onClick={() => setReviewRating(star)}
                      >
                        <Star
                          className={`h-7 w-7 transition-colors ${star <= reviewRating ? 'text-[#9A7E64] fill-[#9A7E64]' : 'text-[#E8E4DE] hover:text-[#9A7E64]'}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Review Title */}
                <div>
                  <label htmlFor="furniture-review-title" className="block text-sm font-medium text-[#2C2A28] mb-2">Review Title</label>
                  <input
                    type="text"
                    id="furniture-review-title"
                    className="w-full px-5 py-3 border border-[#E8E4DE] rounded-full bg-white text-[#2C2A28] font-light placeholder:text-[#2C2A28]/30 focus:outline-none focus:border-[#9A7E64] transition-colors"
                    placeholder="Give your review a title"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    required
                  />
                </div>

                {/* Review Content */}
                <div>
                  <label htmlFor="furniture-review-content" className="block text-sm font-medium text-[#2C2A28] mb-2">Your Review</label>
                  <textarea
                    id="furniture-review-content"
                    rows={4}
                    className="w-full px-5 py-3 border border-[#E8E4DE] rounded-2xl bg-white text-[#2C2A28] font-light placeholder:text-[#2C2A28]/30 focus:outline-none focus:border-[#9A7E64] transition-colors resize-none"
                    placeholder="Share your experience with this piece..."
                    value={reviewContent}
                    onChange={(e) => setReviewContent(e.target.value)}
                    required
                  ></textarea>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end pt-2">
                  <button
                    type="button"
                    className="px-7 py-3 rounded-full border border-[#E8E4DE] bg-white text-[#2C2A28] font-light text-sm hover:border-[#9A7E64] hover:text-[#9A7E64] transition-colors duration-300"
                    onClick={() => setShowReviewModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="px-7 py-3 rounded-full !bg-[#2C2A28] !text-white font-light text-sm hover:!bg-[#9A7E64] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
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

export default function FurnitureProductDetail(props: FurnitureProductDetailProps) {
  return (
    <>
      <Head title={`${props.product.name} - ${props.store.name}`} />
      <StoreLayout
        storeName={props.store.name}
        logo={props.store.logo}
        cartCount={props.cartCount}
        wishlistCount={props.wishlistCount}
        isLoggedIn={props.isLoggedIn}
        customPages={props.customPages && props.customPages.length > 0 ? props.customPages : undefined}
        storeContent={props.storeContent}
        storeId={props.store.id}
        theme={props.store.theme || 'furniture-interior'}
      >
        <FurnitureProductDetailContent {...props} />
      </StoreLayout>
    </>
  );
}