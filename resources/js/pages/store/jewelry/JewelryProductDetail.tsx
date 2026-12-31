import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { JewelryProductCard } from '@/components/store/jewelry';
import { Heart, Star, Minus, Plus, Check, Info, X } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { useWishlist } from '@/contexts/WishlistContext';
import AddToCartButton from '@/components/store/AddToCartButton';
import { formatCurrency } from '@/utils/currency-formatter';
import { toast } from '@/components/custom-toast';

interface ProductVariant {
  name: string;
  values: string[];
}

interface JewelryProductDetailProps {
  product: any;
  relatedProducts: any[];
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

function JewelryProductDetailContent({
  product,
  relatedProducts = [],
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: JewelryProductDetailProps) {

  function ProductInner() {
    const { props } = usePage() as any;
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];

    const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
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

    const isProductInWishlist = isInWishlist(product.id);
    const hasDiscount = product.sale_price && parseFloat(product.sale_price) < parseFloat(product.price);
    const discountPercentage = hasDiscount ? Math.round(((parseFloat(product.price) - parseFloat(product.sale_price)) / parseFloat(product.price)) * 100) : 0;
    const isInStock = product.stock > 0 && product.is_active;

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
        images.push(`https://placehold.co/700x875/EAE0CB/0D3830?text=${encodeURIComponent(product.name)}`);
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
    const isActuallyInStock = (displayStock !== undefined ? displayStock : product.stock) > 0 && product.is_active;
    const isDisplayOnSale = displaySalePrice !== null && displaySalePrice !== undefined && displaySalePrice > 0 && displaySalePrice < displayPrice;
    const currentDiscountPercentage = isDisplayOnSale ? Math.round(((displayPrice - (displaySalePrice || 0)) / displayPrice) * 100) : 0;

    const handleWishlistToggle = async () => {
      await toggleWishlist(product.id);
    };

    return (
      <>
        {/* Breadcrumb */}
        <div className="border-b border-[#0D3830]/10 bg-[#EAE0CB] py-4">
          <div className="container mx-auto px-4 lg:px-12">
            <nav className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#0D3830]/60">
              <Link href={generateStoreUrl('store.home', store)} className="font-semibold transition-colors hover:text-[#0D3830]">Home</Link>
              <span className="h-px w-5 bg-[#0D3830]/25" />
              <Link href={generateStoreUrl('store.products', store)} className="font-semibold transition-colors hover:text-[#0D3830]">Products</Link>
              {product.category?.name && (
                <>
                  <span className="h-px w-5 bg-[#0D3830]/25" />
                  <Link href={`${generateStoreUrl('store.products', store)}?category=${product.category.id}`} className="font-semibold transition-colors hover:text-[#0D3830]">
                    {product.category.name}
                  </Link>
                </>
              )}
              <span className="h-px w-5 bg-[#0D3830]/25" />
              <span className="max-w-[320px] truncate font-semibold text-[#0D3830]">{product.name}</span>
            </nav>
          </div>
        </div>

        {/* Page Header */}
        <section className="border-b border-[#0D3830]/10 bg-[#0D3830] py-10 lg:py-14">
          <div className="container mx-auto px-4 lg:px-12">
            <div className="mx-auto max-w-5xl text-center">
              {product.category?.name && (
                <p className="mb-4 text-sm font-light text-[#EAE0CB]/75">{product.category.name}</p>
              )}
              <h1 className="font-serif text-4xl leading-tight text-[#EAE0CB] md:text-5xl">
                {product.name}
              </h1>
            </div>
          </div>
        </section>

        {/* Product Details */}
        <div className="bg-white py-16 lg:py-24">
          <div className="container mx-auto px-4 lg:px-12">
            <div className="grid grid-cols-1 gap-12 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] xl:gap-16">
              {/* Product Images */}
              <div className="xl:sticky xl:top-28 xl:self-start">
                <div className="grid gap-4 lg:grid-cols-[78px_minmax(0,1fr)]">
                  {productImages.length > 1 && (
                    <div className="order-2 grid grid-cols-4 gap-2 lg:order-1 lg:flex lg:flex-col">
                      {productImages.map((image, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedImage(index)}
                          className={`aspect-square overflow-hidden border transition-colors ${selectedImage === index ? 'border-[#0D3830]' : 'border-[#0D3830]/15 hover:border-[#0D3830]/50'}`}
                        >
                          <img
                            src={getImageUrl(image)}
                            alt={`${product.name} ${index + 1}`}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="order-1 border border-[#0D3830]/15 bg-stone-50 lg:order-2">
                    <div className="relative aspect-[4/5] overflow-hidden">
                      <img
                        src={getImageUrl(productImages[selectedImage])}
                        alt={product.name}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://placehold.co/700x875/EAE0CB/0D3830?text=${encodeURIComponent(product.name)}`;
                        }}
                      />
                      {isDisplayOnSale && (
                        <div className="absolute left-4 top-4 bg-[#0D3830] px-3 py-1 text-sm font-medium text-[#EAE0CB]">
                          -{currentDiscountPercentage}%
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Product Info */}
              <div>
                <div className="border border-[#0D3830]/15 bg-white p-6 md:p-8 lg:p-10">
                  {product.category?.name && (
                    <div className="mb-6 inline-flex items-center border border-[#0D3830] bg-[#0D3830] px-3 py-1 text-sm font-medium text-[#EAE0CB]">
                      {product.category.name}
                    </div>
                  )}

                  <h2 className="mb-6 font-serif text-4xl leading-tight text-[#0D3830]">
                    {product.name}
                  </h2>

                  {/* Rating */}
                  {(product.total_reviews > 0 || product.reviews_count > 0 || (product.reviews && product.reviews.length > 0)) && (
                    <div className="flex items-center space-x-2 mb-6">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => {
                          const rating = averageRating || 0;
                          return (
                            <Star
                              key={i}
                              className={`w-5 h-5 ${i < Math.floor(Number(rating)) ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-stone-200'}`}
                            />
                          );
                        })}
                      </div>
                      <span className="font-light text-stone-500">({Number(averageRating || 0).toFixed(1)}) • {totalReviews || 0} Reviews</span>
                    </div>
                  )}

                  {/* Price */}
                  <div className="flex items-center space-x-4 mb-8">
                    {isDisplayOnSale ? (
                      <>
                        <span className="text-3xl font-semibold text-[#0D3830]">{formatCurrency(displaySalePrice || 0, storeSettings as any, currencies as any)}</span>
                        <span className="text-xl text-stone-400 line-through">{formatCurrency(displayPrice, storeSettings as any, currencies as any)}</span>
                      </>
                    ) : (
                      <span className="text-3xl font-semibold text-[#0D3830]">{formatCurrency(displayPrice, storeSettings as any, currencies as any)}</span>
                    )}
                  </div>

                  {/* Description */}
                  <div className="prose prose-stone max-w-none mb-8">
                    <p className="font-light text-stone-500 leading-relaxed">
                      {product.description?.replace(/<[^>]*>/g, '').substring(0, 200)}
                      {product.description && product.description.replace(/<[^>]*>/g, '').length > 200 ? '...' : ''}
                    </p>
                  </div>

                  {/* Stock Status */}
                  <div className="flex items-center mb-6">
                    {isActuallyInStock ? (
                      <div className="flex items-center text-[#0D3830]">
                        <Check className="h-4 w-4 mr-2" />
                        <span className="font-light text-sm">In Stock ({displayStock} available)</span>
                      </div>
                    ) : (
                      <div className="flex items-center text-red-600">
                        <Info className="h-4 w-4 mr-2" />
                        <span className="font-light text-sm">Out of Stock</span>
                      </div>
                    )}
                  </div>

                  {/* Variants */}
                  {hasVariants && productVariants && (
                    <div className="space-y-6 mb-8">
                      {productVariants.map((variant: ProductVariant) => (
                        <div key={variant.name}>
                          <h3 className="mb-4 text-sm font-medium text-[#0D3830]">{variant.name}</h3>
                          <div className="flex flex-wrap gap-3">
                            {variant.values.map((value) => (
                              <button
                                key={value}
                                onClick={() => handleVariantChange(variant.name, value)}
                                className={`border px-4 py-2 text-sm font-medium transition-colors ${selectedVariants[variant.name] === value
                                  ? 'border-[#0D3830] bg-[#0D3830] text-[#EAE0CB]'
                                  : 'border-[#0D3830]/15 text-[#0D3830] hover:border-[#0D3830] hover:bg-[#0D3830] hover:text-[#EAE0CB]'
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
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center gap-4">
                      <label className="text-sm font-medium text-[#0D3830]">Quantity</label>
                      <div className="flex h-12 items-center border border-[#0D3830]/20 bg-white">
                        <button
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="flex h-full w-12 items-center justify-center text-[#0D3830] transition-colors hover:bg-[#0D3830] hover:text-[#EAE0CB]"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="flex h-full min-w-12 items-center justify-center border-x border-[#0D3830]/12 px-4 font-medium text-[#0D3830]">{quantity}</span>
                        <button
                          onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                          className="flex h-full w-12 items-center justify-center text-[#0D3830] transition-colors hover:bg-[#0D3830] hover:text-[#EAE0CB]"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <AddToCartButton
                        product={{
                          ...product,
                          price: displayPrice,
                          sale_price: displaySalePrice,
                          stock: displayStock,
                          variants: hasVariants ? (allVariantsSelected ? selectedVariants : productVariants) : null
                        }}
                        store={store}
                        className={`flex-1 py-4 font-medium transition-colors disabled:opacity-50 ${!isActuallyInStock || (hasVariants && !allVariantsSelected)
                          ? 'cursor-not-allowed bg-stone-200 text-stone-500'
                          : 'border border-[#0D3830] bg-[#0D3830] text-[#EAE0CB] hover:bg-[#EAE0CB] hover:text-[#0D3830]'
                          }`}
                        isShowOption={false}
                        quantity={quantity}
                      />

                      <button
                        onClick={handleWishlistToggle}
                        disabled={wishlistLoading}
                        className={`border px-6 py-4 transition-colors ${isProductInWishlist
                          ? 'border-[#0D3830] bg-[#0D3830] text-[#EAE0CB] hover:bg-[#EAE0CB] hover:text-[#0D3830]'
                          : 'border-[#0D3830]/30 text-[#0D3830] hover:border-[#0D3830] hover:bg-[#0D3830] hover:text-[#EAE0CB]'
                          }`}
                      >
                        <Heart className={`w-5 h-5 ${isProductInWishlist ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                </div>


              </div>
            </div>

            {/* Product Tabs */}
            <div className="mt-16 grid border border-[#0D3830]/15 bg-white lg:grid-cols-[260px_minmax(0,1fr)]">
              <div className="border-b border-[#0D3830]/12 bg-stone-50 p-5 lg:border-b-0 lg:border-r">
                <div className="flex flex-wrap gap-2 lg:flex-col">
                  {[
                    { id: 'description', label: 'Description', show: true },
                    { id: 'specifications', label: 'Specifications', show: Boolean(product.specifications) },
                    { id: 'details', label: 'Details', show: Boolean(product.details || hasCustomFields) },
                    { id: 'reviews', label: `Reviews (${totalReviews || product.reviews_count || productReviews?.length || 0})`, show: true },
                  ].filter((tab) => tab.show).map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`border px-4 py-3 text-left text-sm font-medium transition-colors ${activeTab === tab.id
                        ? 'border-[#0D3830] bg-[#0D3830] text-[#EAE0CB]'
                        : 'border-[#0D3830]/10 bg-white text-[#0D3830] hover:border-[#0D3830] hover:bg-[#EAE0CB]'
                        }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6 md:p-10">
                {activeTab === 'description' && (
                  <div>
                    <h3 className="mb-5 font-serif text-3xl text-[#0D3830]">Description</h3>
                    <div className="prose prose-stone max-w-none font-light max-h-[28rem] overflow-y-auto pr-2 prose-headings:font-serif prose-headings:text-[#0D3830] prose-a:text-[#0D3830]" dangerouslySetInnerHTML={{ __html: product.description || '' }} />
                  </div>
                )}

                {activeTab === 'specifications' && product.specifications && (
                  <div>
                    <h3 className="mb-5 font-serif text-3xl text-[#0D3830]">Specifications</h3>
                    <div className="prose prose-stone max-w-none font-light max-h-[28rem] overflow-y-auto pr-2 prose-headings:font-serif prose-headings:text-[#0D3830] prose-a:text-[#0D3830]" dangerouslySetInnerHTML={{ __html: product.specifications }} />
                  </div>
                )}

                {activeTab === 'details' && (product.details || hasCustomFields) && (
                  <div className="space-y-6 max-h-[28rem] overflow-y-auto pr-2">
                    <div>
                      <h3 className="mb-2 font-serif text-3xl text-[#0D3830]">Details</h3>
                      <p className="mb-6 text-stone-600">Additional product information and jewelry attributes</p>
                    </div>
                    {product.details && (
                      <div className="prose prose-stone max-w-none font-light prose-headings:font-serif prose-headings:text-[#0D3830] prose-a:text-[#0D3830]" dangerouslySetInnerHTML={{ __html: product.details }} />
                    )}
                    {hasCustomFields && (
                      <div className="overflow-hidden border border-[#0D3830]/15 bg-stone-50">
                        <div className="divide-y divide-[#0D3830]/10">
                          {customFields.map((field: any, index: number) => (
                            <div key={index} className="px-6 py-4 transition-colors hover:bg-[#EAE0CB]/45">
                              <div className="flex flex-col sm:flex-row sm:items-center">
                                <dt className="mb-1 text-sm font-medium text-[#0D3830] sm:mb-0 sm:w-1/3">
                                  {field.name || field.label || `Field ${index + 1}`}
                                </dt>
                                <dd className="text-sm text-stone-700 sm:w-2/3">
                                  {typeof field.value === 'object' ? JSON.stringify(field.value) : (field.value || 'N/A')}
                                </dd>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div>
                    <div>
                      <div className="mb-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center">
                          <div className="flex mr-4">
                            {[1, 2, 3, 4, 5].map((star) => {
                              const rating = averageRating || 0;
                              return (
                                <Star
                                  key={star}
                                  className={`h-5 w-5 ${star <= Math.floor(Number(rating)) ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-stone-200'}`}
                                />
                              );
                            })}
                          </div>
                          <span className="text-sm font-light">Based on {totalReviews || 0} reviews</span>
                        </div>

                        <button
                          onClick={() => {
                            if (!isLoggedIn) {
                              window.location.href = generateStoreUrl('store.login', store);
                              return;
                            }
                            setShowReviewModal(true);
                          }}
                          className="border border-[#0D3830] bg-[#0D3830] px-6 py-3 font-medium text-[#EAE0CB] transition-colors hover:bg-[#EAE0CB] hover:text-[#0D3830]"
                        >
                          Write a Review
                        </button>
                      </div>

                      <div className="space-y-6 max-h-[28rem] overflow-y-auto pr-2">
                        {productReviews && productReviews.length > 0 ? (
                          productReviews.map((review: any) => (
                            <div key={review.id} className="border-b border-[#0D3830]/12 pb-6">
                              <div className="flex items-center mb-2">
                                <div className="flex">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      className={`h-4 w-4 ${star <= review.rating ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-stone-200'}`}
                                    />
                                  ))}
                                </div>
                                <span className="ml-2 text-sm font-light">{review.customer_name}</span>
                                <span className="ml-auto text-sm font-light text-stone-500">{review.created_at}</span>
                              </div>
                              <h4 className="font-medium mb-2">{review.title}</h4>
                              <p className="font-light text-stone-500">{review.content}</p>
                              {review.store_response && (
                                <div className="mt-3 border-l-4 border-[#0D3830] bg-[#EAE0CB]/45 p-3">
                                  <div className="flex items-center mb-1">
                                    <span className="text-sm font-medium text-[#0D3830]">Store Response:</span>
                                  </div>
                                  <p className="text-sm text-stone-700">{review.store_response}</p>
                                </div>
                              )}
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-8">
                            <p className="font-light text-stone-500">No reviews yet. Be the first to review this product!</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="border-t border-[#0D3830]/10 bg-white py-16 lg:py-20">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="mx-auto mb-12 max-w-3xl text-center">
                <h2 className="font-serif text-4xl text-[#0D3830] lg:text-5xl">
                  Related Pieces
                </h2>
                <p className="mx-auto mt-4 max-w-2xl text-stone-600">
                  Discover more exquisite pieces from our luxury collection
                </p>
              </div>

              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
                {relatedProducts.slice(0, 4).map((product) => (
                  <JewelryProductCard
                    key={product.id}
                    product={{
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      sale_price: product.sale_price,
                      cover_image: product.cover_image,
                      slug: product.slug || '',
                      variants: product.variants,
                      stock: product.stock,
                      is_active: product.is_active,
                      category: product.category
                    }}
                    storeSettings={storeSettings}
                    currencies={currencies}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Review Modal */}
        {showReviewModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={() => setShowReviewModal(false)}></div>
              </div>

              <div className="inline-block align-bottom overflow-hidden border border-[#0D3830]/15 bg-white text-left shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                <div className="relative bg-white px-6 pt-6 pb-4 sm:p-8 sm:pb-6">
                  <button
                    type="button"
                    onClick={() => setShowReviewModal(false)}
                    className="absolute right-4 top-4 text-stone-400 hover:text-[#0D3830] transition-colors p-1"
                  >
                    <X className="h-5 w-5" />
                  </button>
                  <div className="sm:flex sm:items-start">
                    <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                      <h3 className="mb-6 font-serif text-2xl text-[#0D3830]">Write a Review</h3>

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

                            setProductReviews((prev: any) => {
                              const updatedReviews = [newReview, ...prev];
                              const totalRating = updatedReviews.reduce((sum, review) => sum + review.rating, 0);
                              const newAverage = totalRating / updatedReviews.length;
                              setAverageRating(newAverage);
                              return updatedReviews;
                            });
                            setTotalReviews((prev: any) => prev + 1);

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
                          <label className="block text-sm font-medium text-stone-700 mb-1">Your Rating *</label>
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                className="p-1 focus:outline-none"
                                onClick={() => setReviewRating(star)}
                              >
                                <Star
                                  className={`h-6 w-6 ${star <= reviewRating ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-stone-200 hover:fill-[#D4AF37] hover:text-[#D4AF37]'}`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label htmlFor="review-title" className="block text-sm font-medium text-stone-700 mb-1">Review Title *</label>
                          <input
                            type="text"
                            id="review-title"
                            className="w-full border border-[#0D3830]/20 bg-white px-4 py-3 shadow-sm outline-none transition-colors focus:border-[#0D3830]"
                            placeholder="Give your review a title"
                            value={reviewTitle}
                            onChange={(e) => setReviewTitle(e.target.value)}
                            required
                          />
                        </div>

                        <div>
                          <label htmlFor="review-content" className="block text-sm font-medium text-stone-700 mb-1">Your Review *</label>
                          <textarea
                            id="review-content"
                            rows={4}
                            className="w-full border border-[#0D3830]/20 bg-white px-4 py-3 shadow-sm outline-none transition-colors focus:border-[#0D3830]"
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
                            className="inline-flex w-full justify-center border border-[#0D3830] !bg-[#0D3830] px-6 py-3 text-base font-light !text-[#EAE0CB] transition-colors hover:!bg-[#EAE0CB] hover:!text-[#0D3830] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                          >
                            {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                          </button>
                          <button
                            type="button"
                            className="mt-3 inline-flex w-full justify-center border border-[#0D3830]/20 bg-white px-6 py-3 text-base font-light text-[#0D3830] transition-colors hover:border-[#0D3830] hover:bg-[#EAE0CB] sm:mt-0 sm:w-auto"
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

  return (
    <StoreLayout
      storeName={store.name}
      logo={store.logo}
      storeId={store.id}
      cartCount={cartCount}
      wishlistCount={wishlistCount}
      isLoggedIn={isLoggedIn}
      customPages={customPages.length > 0 ? customPages : undefined}
      storeContent={storeContent}
      theme={store.theme}
    >
      <ProductInner />
    </StoreLayout>
  );
}

export default function JewelryProductDetail(props: JewelryProductDetailProps) {
  return (
    <>
      <Head title={`${props.product.name} - ${props.store.name}`} />
      <JewelryProductDetailContent {...props} />
    </>
  );
}
