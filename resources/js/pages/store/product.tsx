import CatalogPurchase from '@/components/store/CatalogPurchase';
import EnzoProductDetail from './enzo/EnzoProductDetail';
import ProductVideo from '@/components/store/ProductVideo';
import { getStoreWhatsApp } from './heritage/store-whatsapp';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import storeTheme from '@/config/store-theme';

import { Star, ShoppingCart, Heart, ChevronRight, Minus, Plus, Check, Info, Tag, RotateCcw, X } from 'lucide-react';
import ProductSlider from '@/components/store/ProductSlider';
import ImageGallery from '@/components/store/ImageGallery';
import { getImageUrl } from '@/utils/image-helper';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import AddToCartButton from '@/components/store/AddToCartButton';
import { formatCurrency } from '@/utils/currency-formatter';
import { toast } from '@/components/custom-toast';

interface ProductVariant {
  name: string;
  values: string[];
}

interface ProductImage {
  id: string;
  url: string;
}

interface ProductProps {
  product: {
    id: number;
    name: string;
    sku: string;
    description: string;
    specifications?: string;
    details?: string;
    price: number;
    sale_price?: number | null;
    stock: number;
    cover_image: string;
    images?: string;
    video_url?: string | null;
    category?: { id: number; name: string };
    is_active: boolean;
    variants?: ProductVariant[];
    variant_options?: any[];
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
  };
  relatedProducts?: any[];
  store?: any;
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

function DefaultProductDetailBody({
  product,
  relatedProducts = [],
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
  props
}: ProductProps & { props: any }) {
  const heritage = (store.theme || props?.theme) === "heritage";
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist, loading: wishlistLoading } = useWishlist();
  const [quantity, setQuantity] = useState(1);
  const [chosenVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const bobbyHeritage = heritage && store.slug === 'bobby-suthars-store';
  const guidance = storeContent?.product_guidance;
  const { phone, href: whatsapp } = getStoreWhatsApp(storeContent || {});
  const [chartRegion, setChartRegion] = useState<'India' | 'International'>('India');
  const [purchaseTab, setPurchaseTab] = useState('Description');
  const [activeTab, setActiveTab] = useState(bobbyHeritage ? 'reviews' : 'description');
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [productReviews, setProductReviews] = useState(product.reviews || []);
  const [totalReviews, setTotalReviews] = useState(product.total_reviews || 0);
  const [averageRating, setAverageRating] = useState(product.average_rating || 0);

  const theme = store?.theme || 'default';
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];
  const storeSlug = props.store?.slug || props.theme || 'home-accessories';

  const productImages: ProductImage[] = (() => {
    let images: ProductImage[] = [];
    if (product.cover_image) {
      images.push({ id: '0', url: product.cover_image });
    }
    if (product.images) {
      const imageUrls = product.images.split(',').map(url => url.trim()).filter(url => url);
      imageUrls.forEach((url, index) => {
        if (url !== product.cover_image) {
          images.push({ id: (index + 1).toString(), url });
        }
      });
    }
    if (images.length === 0) {
      images.push({ id: '1', url: `https://placehold.co/600x600?text=${encodeURIComponent(product.name)}` });
    }
    return images;
  })();

  const isOnSale = product.sale_price && parseFloat(product.sale_price as any) < parseFloat(product.price as any);

  const productVariants = (() => {
    if (!product.variants) return [];
    if (Array.isArray(product.variants)) return product.variants;
    try {
      return JSON.parse(product.variants);
    } catch (error) {
      return [];
    }
  })();

  const selectedVariants = bobbyHeritage
    ? Object.fromEntries(productVariants.flatMap((variant: { name: string; values?: string[] }) => {
        const values = Array.isArray(variant.values) ? variant.values : [];
        const choice = chosenVariants[variant.name];
        const value = values.includes(choice) ? choice : values.length === 1 ? values[0] : undefined;
        return value ? [[variant.name, value]] : [];
      }))
    : chosenVariants;
  const missingOption = productVariants.find(variant => !selectedVariants[variant.name])?.name;
  const hasVariants = productVariants && productVariants.length > 0;

  const allVariantsSelected = !hasVariants ||
    (productVariants && productVariants.length > 0 && productVariants.every((variant: any) =>
      selectedVariants[variant.name] !== undefined &&
      selectedVariants[variant.name] !== null &&
      selectedVariants[variant.name] !== ''
    ));

  const handleQuantityChange = (value: number) => {
    if (value < 1) return;
    if (product.stock && value > product.stock) return;
    setQuantity(value);
  };

  const handleVariantChange = (variantName: string, value: string) => {
    setSelectedVariants(prev => ({
      ...prev,
      [variantName]: value
    }));
  };

  const handleAddToCart = async (buyNow = false) => {
    if (!isInStock || !allVariantsSelected) return;

    setIsAddingToCart(true);
    try {
      const added = await addToCart(product, selectedVariants, quantity);
      if (added && buyNow) {
        const customDomain = store.enable_custom_domain || store.enable_custom_subdomain;
        window.location.assign(generateStoreUrl(customDomain ? 'store.checkout.custom' : 'store.checkout', store));
      }
    } catch (error) {
      console.error('Failed to add to cart:', error);
    } finally {
      setIsAddingToCart(false);
    }
  };

  const getVariantPrices = () => {
    if (!hasVariants) {
      return {
        price: parseFloat(product.price as any),
        sale_price: product.sale_price ? parseFloat(product.sale_price as any) : null,
        stock: product.stock
      };
    }

    const variantOptions = (() => {
      if (!product.variant_options) return [];
      if (Array.isArray(product.variant_options)) return product.variant_options;
      try { return JSON.parse(product.variant_options as any); } catch { return []; }
    })();

    if (!allVariantsSelected) {
      return {
        price: parseFloat(product.price as any),
        sale_price: product.sale_price ? parseFloat(product.sale_price as any) : null,
        stock: product.stock,
        incomplete: true
      };
    }

    const comboParts = productVariants.map((v: any) => selectedVariants[v.name]);
    const comboName = comboParts.join(' - ');
    const comboDashName = comboParts.join('-');

    const matchingOption = variantOptions.find((opt: any) =>
      opt.name?.toLowerCase() === comboName.toLowerCase() ||
      opt.name?.toLowerCase() === comboDashName.toLowerCase() ||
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
      price: parseFloat(product.price as any),
      sale_price: product.sale_price ? parseFloat(product.sale_price as any) : null,
      stock: product.stock
    };
  };

  const { price: displayPrice, sale_price: displaySalePrice, stock: displayStock } = getVariantPrices();
  const isInStock = (displayStock !== undefined ? displayStock : product.stock) > 0 && product.is_active;
  const isDisplayOnSale = displaySalePrice !== null && displaySalePrice !== undefined && displaySalePrice > 0 && displaySalePrice < displayPrice;

  const handleAddToWishlist = () => {
    // Wishlist implementation
  };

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

  const colorVariant = productVariants.find(variant => /^colou?r$/i.test(variant.name?.trim()));
  const displayColor = !colorVariant && customFields.find(field => /^colou?r$/i.test(field.name?.trim()))?.value;
  const productColorHex = (color: string) => {
    const fieldName = 'swatch: ' + color.trim().toLowerCase();
    const value = customFields.find(field => field.name?.trim().toLowerCase() === fieldName)?.value;
    return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value.trim()) ? value.trim() : undefined;
  };

  const chartField = (name: string) => customFields.find(field => field.name === name)?.value;
  const chartData = chartField(`Size chart: ${chartRegion}`);
  const chartRows: string[][] = typeof chartData === 'string'
    ? chartData.trim().split(/\r?\n|;/).map(row => row.split('|').map(cell => cell.trim())).filter(row => row.some(Boolean))
    : [];
  const chartLabels = chartRegion === 'India'
    ? ['Bust (in / cm)', 'Waist (in / cm)', 'Hip (in / cm)']
    : ['UK', 'US', 'Italy', 'France', 'Australia', 'Japan'];
  const hasCustomFields = customFields && customFields.length > 0;

  const getProductImageUrl = (path: string): string => {
    if (!path) return `https://placehold.co/600x600?text=${encodeURIComponent(product.name)}`;
    if (path.startsWith('http')) return path;
    return getImageUrl(path);
  };

  return (
    <>
      <Head title={`${product.name} - ${store.name || 'Store'}`} />

      {/* Breadcrumb */}
      <div className={heritage ? "sr-only" : "bg-gray-50 border-b border-gray-100 py-4"}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-wrap items-center text-[10px] font-bold uppercase tracking-widest">
            <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 hover:text-gray-900 transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3 mx-2 text-gray-300" />
            <Link href={generateStoreUrl('store.products', store)} className="shrink-0 text-gray-400 hover:text-gray-900 transition-colors">Products</Link>
            {product.category && (
              <>
                <ChevronRight className="h-3 w-3 mx-2 text-gray-300" />
                <Link href={`${generateStoreUrl('store.products', store)}?category=${product.category.id}`} className="shrink-0 text-gray-400 hover:text-gray-900 transition-colors">{product.category.name}</Link>
              </>
            )}
            <ChevronRight className="h-3 w-3 mx-2 text-gray-300" />
            <span className="min-w-0 truncate text-gray-900">{product.name}</span>
          </div>
        </div>
      </div>

      {/* Product Detail Section */}
      <section className={heritage ? "bg-[#f8f6ed]" : "bg-white"}>
        <div className={heritage ? "mx-auto max-w-[1356px] px-4 py-6 sm:px-8 lg:py-8" : "container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16"}>
          <div className={heritage ? "mx-auto grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.86fr)_minmax(0,1fr)] lg:gap-[clamp(36px,5vw,80px)]" : "grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16"}>
            {/* Product Images */}
            <div className="lg:sticky lg:top-24 lg:self-start">
              <div className={heritage ? "" : "border border-gray-200 bg-gray-50"}>
                <ImageGallery portrait={heritage} images={productImages.map(img => getProductImageUrl(img.url))}
                  thumbnails={store.slug === 'bobby-suthars-store' ? productImages.map(img => getImageUrl(img.url, 'card')) : undefined}
                  video={store.slug === 'bobby-suthars-store' && product.video_url ? { src: product.video_url, poster: product.cover_image, name: product.name } : undefined}
                />
                {product.video_url && store.slug !== 'bobby-suthars-store' && <details className="mt-4"><summary className="cursor-pointer py-3 text-sm">Watch product video</summary><ProductVideo key={product.video_url} src={product.video_url} poster={product.cover_image} name={product.name} /></details>}
              </div>
              {bobbyHeritage && (
                <div className="mt-8 border-t border-stone-300 lg:mt-16">
                  {[
                    { title: 'FAQs', icon: Info, text: guidance?.faq_text },
                    { title: 'Price Match Promise', icon: Tag, text: guidance?.price_match_text },
                    { title: 'Returns & Exchange Policy', icon: RotateCcw, text: guidance?.returns_text },
                  ].filter(section => typeof section.text === 'string' && section.text.trim()).map(({ title, icon: Icon, text }) => (
                    <details key={title} className="group border-b border-stone-300">
                      <summary className="flex cursor-pointer list-none items-center gap-3 py-5 text-xs uppercase tracking-wide [&::-webkit-details-marker]:hidden">
                        <Icon aria-hidden="true" className="size-4 shrink-0" />
                        <span className="flex-1">{title}</span>
                        <Plus aria-hidden="true" className="size-4 group-open:hidden" />
                        <Minus aria-hidden="true" className="hidden size-4 group-open:block" />
                      </summary>
                      <div className="space-y-4 pb-6 text-sm leading-relaxed text-stone-800">
                        {title === 'FAQs' ? text.trim().split(/\n\s*\n/).map((entry: string, index: number) => {
                          const [question, ...answer] = entry.split(/\r?\n/);
                          return <div key={index}><p className="font-semibold">{question}</p><p className="mt-1 whitespace-pre-line">{answer.join('\n')}</p></div>;
                        }) : <p className="whitespace-pre-line">{text}</p>}
                        {title === 'Returns & Exchange Policy' && (
                          <Link href="/bobby-suthars-store/page/returns-and-exchanges" className="underline underline-offset-4">View Returns &amp; Exchanges</Link>
                        )}
                        {title === 'FAQs' && whatsapp && <a href={whatsapp} className="underline underline-offset-4">Ask Bobby Suthar on WhatsApp</a>}
                      </div>
                    </details>
                  ))}
                </div>
              )}

            </div>

            {/* Product Info */}
            <div>
              {product.category && (
                <Link
                  href={generateStoreUrl('store.products', store, { category: product.category.id })}
                  className="inline-block text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-gray-900 transition-colors mb-4"
                >
                  {product.category.name}
                </Link>
              )}

              <h1 className={heritage ? "mb-4 text-lg font-medium tracking-wide text-gray-900" : "text-2xl md:text-3xl font-bold text-gray-900 tracking-tight mb-4"}>{product.name}</h1>

              {totalReviews > 0 && (
                <div className="flex items-center mb-5">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${star <= Math.floor(Number(averageRating)) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-500 ml-2">
                    {Number(averageRating).toFixed(1)} ({totalReviews} {totalReviews === 1 ? 'review' : 'reviews'})
                  </span>
                </div>
              )}

              <div className={heritage ? "mb-5" : "mb-6 pb-6 border-b border-gray-100"}>
                {isDisplayOnSale ? (
                  <div className="flex items-center flex-wrap gap-3">
                    <span className="text-3xl font-bold text-gray-900">{formatCurrency(displaySalePrice || 0, storeSettings, currencies)}</span>
                    <span className="text-gray-400 text-lg line-through">{formatCurrency(displayPrice, storeSettings, currencies)}</span>
                    <span className="bg-gray-900 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1">
                      {displayPrice > 0 && Math.round(((displayPrice - (displaySalePrice || 0)) / displayPrice) * 100)}% Off
                    </span>
                  </div>
                ) : (
                  <span className={heritage ? "text-sm tracking-wide text-stone-700" : "text-3xl font-bold text-gray-900"}>{formatCurrency(displayPrice, storeSettings, currencies)}</span>
                )}
              </div>

              <div className="mb-6">
                <p className="text-gray-600 text-sm leading-relaxed">
                  {product.description?.replace(/<[^>]*>/g, '').substring(0, 280)}
                  {product.description && product.description.replace(/<[^>]*>/g, '').length > 280 ? '...' : ''}
                </p>
              </div>

              <div className="mb-6 flex items-center">
                {isInStock ? (
                  <div className="flex items-center text-[10px] font-bold uppercase tracking-widest text-gray-900">
                    <Check className="h-4 w-4 mr-2" />
                    <span>In Stock ({product.stock} available)</span>
                  </div>
                ) : (
                  <div className="flex items-center text-[10px] font-bold uppercase tracking-widest text-gray-500">
                    <Info className="h-4 w-4 mr-2" />
                    <span>Out of Stock</span>
                  </div>
                )}
              </div>

              {product.sku && (
                <div className="mb-6 text-sm text-gray-500">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">SKU:</span> {product.sku}
                </div>
              )}

              {heritage && displayColor && (
                <div className="mb-5 text-[13px]">
                  {productColorHex(displayColor) ? (
                    <span role="img" tabIndex={0} aria-label={displayColor}
                      className="group relative block size-7 rounded-full border border-stone-900 ring-1 ring-stone-900"
                      style={{ backgroundColor: productColorHex(displayColor) }}>
                      <span aria-hidden="true" className="pointer-events-none invisible absolute bottom-full left-0 z-10 mb-2 whitespace-nowrap rounded bg-stone-900 px-2 py-1 text-xs text-white group-hover:visible group-focus:visible">
                        {displayColor}
                      </span>
                    </span>
                  ) : (
                    <span className="inline-block border border-stone-900 px-3.5 py-2.5">{displayColor}</span>
                  )}
                </div>
              )}

              {bobbyHeritage && product.sku === 'BS-CHAMPAGNE-SHARARA' && (
                <div className="mb-3 flex items-center justify-between text-[13px]">
                  <span>Size</span>
                  <Dialog>
                    <DialogTrigger asChild>
                      <button type="button" className="border-b border-current pb-0.5">Size chart</button>
                    </DialogTrigger>
                    <DialogContent className="max-h-[calc(100dvh-1rem)] max-w-[640px] grid-cols-[minmax(0,1fr)] gap-0 overflow-x-hidden overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-lg border-0 bg-[#f8f6ed] p-0 text-stone-900">
                      <DialogTitle className="border-b border-stone-200 py-3.5 text-center text-sm font-medium uppercase tracking-[.12em]">Size chart</DialogTitle>
                      <DialogDescription className="sr-only">Bobby Suthar sizing and international equivalents</DialogDescription>
                      <div className="min-w-0 px-3 pb-4 pt-3 sm:px-6">
                        <div className="grid grid-cols-2 gap-1 rounded-md bg-[#ede8dc] p-1" aria-label="Sizing region">
                          {(['India', 'International'] as const).map(region => (
                            <button key={region} type="button" aria-pressed={chartRegion === region}
                              onClick={() => setChartRegion(region)}
                              className="rounded px-2 py-2 text-xs font-medium uppercase tracking-wide text-stone-700 aria-pressed:bg-white aria-pressed:text-stone-950 aria-pressed:shadow-sm">
                              {region}
                            </button>
                          ))}
                        </div>
                        <div className="mt-4">
                          <table className="w-full table-fixed border-collapse text-center text-[11px] leading-4 tabular-nums sm:text-xs">
                            <caption className="sr-only">{chartRegion === 'India' ? 'Body measurements' : 'International size equivalents'}</caption>
                            <thead className="bg-[#ede8dc]"><tr>
                              <th scope="col" className="px-0.5 py-2">Size</th>
                              {(chartRows.length > 1 ? chartRows.slice(1).map(row => row[0]) : chartLabels).map(label => (
                                <th key={label} scope="col" className="break-words px-0.5 py-2 font-medium">{label}</th>
                              ))}
                            </tr></thead>
                            <tbody>{(chartRows[0]?.slice(1) || []).map((size, i) => (
                              <tr key={size} className="border-b border-stone-200/80 even:bg-white/55">
                                <th scope="row" className="px-0.5 py-1 font-semibold">{size}</th>
                                {chartRows.slice(1).map(row => <td key={row[0]} className="break-words px-0.5 py-1 text-stone-700">{row[i + 1] || '—'}</td>)}
                              </tr>
                            ))}</tbody>
                          </table>
                        </div>
                        <div className="mt-3 space-y-1 text-center text-xs leading-5 text-stone-600">
                          <p>{chartRegion === 'India' ? 'Measurements shown are body measurements.' : 'International sizes are approximate equivalents.'}</p>
                          {chartRows.length < 2 && <p>Size information is awaiting confirmation.</p>}
                          <Link href="/bobby-suthars-store/page/appointments" className="underline underline-offset-4">Contact Bobby Suthar for sizing help</Link>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              )}
              {bobbyHeritage && product.sku === 'BS-CHAMPAGNE-SHARARA' &&
                !productVariants.some(variant => variant.name?.trim().toLowerCase() === 'size' && variant.values?.length) && (
                  <button type="button" disabled className="mb-6 min-h-[42px] border border-stone-300 px-3.5 text-[13px] text-stone-600">
                    Size to be confirmed
                  </button>
                )}

              {hasVariants && productVariants && (
                <div className="mb-6 space-y-5">
                  {productVariants.map((variant: any) => (
                    <div key={variant.name}>
                      {heritage && variant === colorVariant && Array.isArray(variant.values) && (
                        <div className="mb-3 flex flex-wrap gap-2">
                          {variant.values.filter((value: string) => productColorHex(value)).map((value: string) => (
                            <button key={value} type="button" aria-label={value} title={value}
                              aria-pressed={selectedVariants[variant.name] === value}
                              onClick={() => handleVariantChange(variant.name, value)}
                              className="size-7 rounded-full border border-stone-400 aria-pressed:border-stone-900 aria-pressed:ring-1 aria-pressed:ring-stone-900"
                              style={{ backgroundColor: productColorHex(value) }} />
                          ))}
                        </div>
                      )}
                      <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">{variant.name}</h3>
                      <div className="flex flex-wrap gap-2">
                        {variant.values && Array.isArray(variant.values) && variant.values.map((value: any) => (
                          <button
                            key={value}
                            onClick={() => handleVariantChange(variant.name, value)}
                            className={`border transition-colors ${heritage ? "min-h-[42px] px-3.5 text-[13px]" : "px-4 py-2.5 text-sm"} ${selectedVariants[variant.name] === value
                              ? (heritage ? 'border-stone-900 text-stone-900' : 'border-gray-900 bg-gray-900 text-white')
                              : 'border-gray-200 text-gray-700 hover:border-gray-900'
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

              {!props.catalogMode && !(bobbyHeritage && product.sku === "BS-CHAMPAGNE-SHARARA" && product.stock === 1) && (
              <div className="mb-6">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Quantity</h3>
                <div className="inline-flex items-stretch border border-gray-200">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(quantity - 1)}
                    className="px-4 py-3 bg-white hover:bg-gray-50 transition-colors disabled:opacity-40 flex items-center justify-center border-r border-gray-200"
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4 text-gray-700" />
                  </button>
                  <span className="w-12 flex items-center justify-center text-sm font-semibold text-gray-900 bg-white select-none">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(quantity + 1)}
                    className="px-4 py-3 bg-white hover:bg-gray-50 transition-colors disabled:opacity-40 flex items-center justify-center border-l border-gray-200"
                    disabled={product.stock !== null && quantity >= product.stock}
                  >
                    <Plus className="h-4 w-4 text-gray-700" />
                  </button>
                </div>
              </div>
              )}

              <div className={heritage ? "grid grid-cols-2 gap-2.5 mb-4" : "flex flex-wrap gap-3 mb-8"}>
                <CatalogPurchase><button
                  onClick={() => handleAddToCart()}
                  disabled={isAddingToCart || !isInStock || (hasVariants && !allVariantsSelected)}
                  className={`flex-1 ${heritage ? "min-w-0 rounded py-3" : "min-w-[200px] py-4"} text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors ${!isInStock || (hasVariants && !allVariantsSelected)
                    ? 'bg-gray-100 cursor-not-allowed text-gray-400'
                    : heritage ? '!bg-[#cfb354] hover:!bg-[#bea044] !text-[#171611]' : '!bg-gray-900 hover:!bg-black text-white'
                    } ${isAddingToCart ? 'opacity-70' : ''}`}
                >
                  {isAddingToCart ? (
                    'Adding...'
                  ) : (
                    <>
                      {!heritage && <ShoppingCart className="h-5 w-5" />}
                      {!isInStock ? 'Out of Stock' : (hasVariants && !allVariantsSelected ? (bobbyHeritage && missingOption ? `Select ${missingOption}` : 'Select Options') : 'Add to Cart')}
                    </>
                  )}
                </button></CatalogPurchase>

                {heritage && !props.catalogMode && (
                  <CatalogPurchase><button
                    type="button"
                    onClick={() => handleAddToCart(true)}
                    disabled={isAddingToCart || !isInStock || !allVariantsSelected}
                    className="min-w-0 rounded bg-[#cfb354] px-2 py-3 text-xs font-bold uppercase tracking-widest text-[#171611] hover:bg-[#bea044] disabled:opacity-50"
                  >
                    Buy It Now
                  </button></CatalogPurchase>
                )}
                {!heritage && <button
                  onClick={() => toggleWishlist(product.id)}
                  disabled={wishlistLoading}
                  className="p-4 border border-gray-200 hover:border-gray-900 hover:bg-gray-900 hover:text-white transition-colors text-gray-600 disabled:opacity-50"
                  aria-label={isInWishlist(product.id) ? "Remove from wishlist" : "Add to wishlist"}
                >
                  <Heart className={`h-4 w-4 ${isInWishlist(product.id) ? 'fill-current' : ''}`} />
                </button>}
              </div>
              {bobbyHeritage && (
                <a href={whatsapp || '/bobby-suthars-store/page/appointments'}
                  className="mb-5 flex items-center justify-center gap-3 rounded border border-[#cfb354] px-4 py-3 text-center text-xs font-medium uppercase tracking-wide">
                  {whatsapp && <img src="/images/bobby-whatsapp-logo.png" alt="" width={28} height={28} className="size-7 shrink-0 object-contain" />}
                  {whatsapp ? 'Chat on WhatsApp for sizing or delivery' : 'Get in touch for sizing or delivery'}
                </a>
              )}
              {bobbyHeritage && (
                <div className="mt-6">
                  <div className="grid grid-cols-3 border-b border-stone-300">
                    {['Description', 'Customization', 'Shipping'].map(tab => (
                      <button
                        key={tab}
                        type="button"
                        aria-pressed={purchaseTab === tab}
                        onClick={() => setPurchaseTab(tab)}
                        className={`border-b px-1 py-3 text-[11px] uppercase tracking-wide ${purchaseTab === tab ? 'border-stone-900 text-stone-900' : 'border-transparent text-stone-600'}`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-3 py-5 text-sm leading-relaxed">
                    {purchaseTab === 'Description' && (
                      <>
                        <div dangerouslySetInnerHTML={{ __html: product.description || '' }} />
                        {product.specifications && <div dangerouslySetInnerHTML={{ __html: product.specifications }} />}
                      </>
                    )}
                    {purchaseTab === 'Customization' && (
                      <>
                        {guidance?.customization_text && <p className="whitespace-pre-line">{guidance.customization_text}</p>}
                        {whatsapp ? <a href={whatsapp} className="font-semibold underline underline-offset-4">WhatsApp Bobby Suthar at {phone}</a> :
                          <Link href="/bobby-suthars-store/page/appointments" className="underline underline-offset-4">Contact Bobby Suthar</Link>}
                      </>
                    )}
                    {purchaseTab === 'Shipping' && (
                      <>
                        {guidance?.shipping_text && <p className="whitespace-pre-line">{guidance.shipping_text}</p>}
                        <Link href="/bobby-suthars-store/page/shipping-and-delivery" className="underline underline-offset-4">View shipping and delivery information</Link>
                      </>
                    )}
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </section>

      {/* Tabs Section */}
      {!bobbyHeritage && (
      <section className="bg-gray-50 border-t border-gray-100">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="bg-white border border-gray-200">
            <div className="flex border-b border-gray-200 overflow-x-auto">
              {['description', 'specifications', 'details', 'advanced', 'reviews'].map((tab) => {
                if (bobbyHeritage && (tab === 'description' || tab === 'specifications')) return null;
                if (tab === 'specifications' && !product.specifications) return null;
                if (tab === 'details' && !product.details) return null;
                if (tab === 'advanced' && (bobbyHeritage || !hasCustomFields)) return null;
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-5 px-6 text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-colors ${activeTab === tab
                      ? 'bg-gray-900 text-white border-b-2 border-gray-900'
                      : 'bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-900 border-b border-gray-200 md:border-b-0'
                      }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <div className="p-6 md:p-8">
              {activeTab === 'description' && (
                <div className="prose max-w-none overflow-y-auto pr-1 max-h-[400px]" dangerouslySetInnerHTML={{ __html: product.description || '' }} />
              )}
              {activeTab === 'specifications' && (
                <div className="prose max-w-none overflow-y-auto pr-1 max-h-[400px]" dangerouslySetInnerHTML={{ __html: product.specifications || '' }} />
              )}
              {activeTab === 'details' && (
                <div className="prose max-w-none overflow-y-auto pr-1 max-h-[400px]" dangerouslySetInnerHTML={{ __html: product.details || '' }} />
              )}
              {activeTab === 'advanced' && (
                <div className="space-y-0 overflow-y-auto pr-1 max-h-[400px]">
                  {customFields.map((field: any, i: number) => (
                    <div key={i} className="flex border-b border-gray-100 py-4">
                      <span className="font-medium w-1/3 text-sm text-gray-900">{field.name}</span>
                      <span className="text-gray-600 text-sm">{field.value}</span>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === 'reviews' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Customer Reviews</h3>
                      {totalReviews > 0 && (
                        <div className="flex items-center">
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star key={s} className={`h-4 w-4 ${s <= Math.floor(Number(averageRating)) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                            ))}
                          </div>
                          <span className="text-sm text-gray-500 ml-2">Based on {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}</span>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => isLoggedIn ? setShowReviewModal(true) : window.location.href = generateStoreUrl('store.login', store)}
                      className="px-5 py-2.5 border border-gray-900 text-xs font-bold uppercase tracking-widest text-gray-900 bg-white hover:bg-gray-900 hover:text-white transition-colors"
                    >
                      Write a Review
                    </button>
                  </div>

                  {productReviews.length > 0 ? (
                    <div className="space-y-6 overflow-y-auto pr-1 max-h-[350px]">
                      {productReviews.map((r: any) => {
                        const formatReviewDate = (dateStr: string) => {
                          if (!dateStr) return '';
                          const cleaned = dateStr.includes('T') ? dateStr : dateStr.replace(' ', 'T');
                          const d = new Date(cleaned);
                          // Hide clearly bogus dates (before 2010 or invalid)
                          if (isNaN(d.getTime()) || d.getFullYear() < 2010) return '';
                          return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
                        };
                        return (
                          <div key={r.id} className="border-b border-gray-100 pb-6">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center">
                                {[1, 2, 3, 4, 5].map(s => <Star key={s} className={`h-3.5 w-3.5 ${s <= r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />)}
                                <span className="ml-3 text-sm font-medium text-gray-900">{r.customer_name}</span>
                              </div>
                              {formatReviewDate(r.created_at) && (
                                <span className="text-xs text-gray-400">{formatReviewDate(r.created_at)}</span>
                              )}
                            </div>
                            <p className="text-sm font-semibold text-gray-900 mb-1">{r.title}</p>
                            <p className="text-sm text-gray-600 leading-relaxed">{r.content}</p>
                            {r.store_response && (
                              <div className="mt-3 bg-gray-50 border border-gray-100 p-4">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-1">Store Response</span>
                                <p className="text-sm text-gray-600">{r.store_response}</p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-gray-500 text-sm">No reviews yet. Be the first to review this product.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Related Products */}
      {bobbyHeritage && relatedProducts.length > 0 && (
        <section className="bg-[#f8f6ed] px-4 py-12 sm:px-8 lg:py-16" aria-labelledby="similar-styles-title">
          <h2 id="similar-styles-title" className="mb-8 text-center text-lg font-medium uppercase tracking-[.12em]">
            Discover Similar Styles
          </h2>
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-10">
            {relatedProducts.slice(0, 4).map(style => (
              <Link key={style.id} href={generateStoreUrl(
                store.enable_custom_domain || store.enable_custom_subdomain ? 'store.product.custom' : 'store.product',
                store, { id: style.id },
              )} className="text-center">
                <div className="aspect-[2/3] overflow-hidden bg-stone-100">
                  {style.cover_image && <img src={getProductImageUrl(style.cover_image)} alt="" loading="lazy" className="size-full object-cover" />}
                </div>
                <p className="mt-2 text-sm">{style.name}</p>
                <p className="mt-1 text-xs tracking-wide text-stone-700">
                  {formatCurrency(Number(style.sale_price) > 0 && Number(style.sale_price) < Number(style.price) ? style.sale_price : style.price, storeSettings, currencies)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
      {!bobbyHeritage && relatedProducts.length > 0 && (
        <ProductSlider
          title="Related Products"
          products={relatedProducts}
          viewAllLink={generateStoreUrl('store.products', store)}
          storeSettings={storeSettings}
          currencies={currencies}
        />
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/50" onClick={(e) => { if (e.target === e.currentTarget) setShowReviewModal(false); }}>
          <div className="relative w-full max-w-lg bg-white border border-gray-200 p-8 shadow-2xl">
            <button
              onClick={() => setShowReviewModal(false)}
              className="absolute top-6 right-6 text-gray-400 hover:text-gray-900 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
            
            <h3 className="text-xl font-bold text-gray-900 mb-6 uppercase tracking-widest">Write a Review</h3>
            
            <form onSubmit={async (e) => {
              e.preventDefault();
              if (reviewRating === 0) return toast.error('Please select a rating');
              setIsSubmittingReview(true);
              try {
                const res = await fetch(route('api.reviews.store'), {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '' },
                  body: JSON.stringify({ product_id: product.id, rating: reviewRating, title: reviewTitle, content: reviewContent })
                });
                const data = await res.json();
                if (data.success) {
                  toast.success('Review submitted successfully!');
                  
                  // Optimistic update
                  const newReview = {
                    id: Date.now(),
                    rating: reviewRating,
                    title: reviewTitle,
                    content: reviewContent,
                    customer_name: data.review?.customer_name || 'Customer',
                    created_at: 'Just now'
                  };
                  setProductReviews((prev: any) => [newReview, ...prev]);
                  setTotalReviews((prev: number) => prev + 1);
                  
                  setShowReviewModal(false);
                  setReviewRating(0);
                  setReviewTitle('');
                  setReviewContent('');
                } else toast.error(data.message);
              } catch { toast.error('Error submitting review'); } finally { setIsSubmittingReview(false); }
            }} className="space-y-6">
              
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Your Rating *</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(s => (
                    <button key={s} type="button" onClick={() => setReviewRating(s)} className="focus:outline-none">
                      <Star className={`h-6 w-6 ${s <= reviewRating ? 'fill-gray-900 text-gray-900' : 'text-gray-200 hover:text-gray-400'}`} />
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Review Title *</label>
                <input
                  value={reviewTitle}
                  onChange={e => setReviewTitle(e.target.value)}
                  placeholder="Give your review a title"
                  required
                  className="w-full border border-gray-200 p-4 text-sm focus:border-gray-900 focus:ring-0 focus:outline-none transition-colors"
                />
              </div>
              
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Your Review *</label>
                <textarea
                  value={reviewContent}
                  onChange={e => setReviewContent(e.target.value)}
                  placeholder="Write your review here"
                  required
                  rows={4}
                  className="w-full border border-gray-200 p-4 text-sm focus:border-gray-900 focus:ring-0 focus:outline-none transition-colors resize-none"
                />
              </div>
              
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="px-6 py-4 border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 hover:text-gray-900 text-[10px] font-bold uppercase tracking-widest transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="px-6 py-4 !bg-gray-900 hover:!bg-black text-white text-[10px] font-bold uppercase tracking-widest transition-colors disabled:opacity-50"
                >
                  {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function DefaultProductDetailContent(props: any) {
  return (
    <StoreLayout
      storeName={props.store.name || storeTheme.store.name}
      logo={props.store.logo || storeTheme.store.logo}
      cartCount={props.cartCount}
      wishlistCount={props.wishlistCount}
      isLoggedIn={props.isLoggedIn}
      customPages={props.customPages}
      storeContent={props.storeContent}
      storeId={props.store.id || 1}
      theme={props.store.theme || props.theme}
    >
      {props.store?.theme === 'enzo' ? <><Head title={props.product.name} /><EnzoProductDetail {...props} /></> : <DefaultProductDetailBody {...props} />}
    </StoreLayout>
  );
}

export default function ProductDetail(props: ProductProps & { theme?: string }) {
  const page = usePage();
  const { store, theme = 'default' } = props;
  const actualTheme = store?.theme || theme;

  const [ThemeProductDetailPage, setThemeProductDetailPage] = React.useState<React.ComponentType<any> | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const loadThemeProductDetailPage = async () => {
      if (actualTheme === 'default' || actualTheme === 'home-accessories') {
        setThemeProductDetailPage(null);
        setIsLoading(false);
        return;
      }

      try {
        let module;
        switch (actualTheme) {
          case 'beauty-cosmetics': module = await import('@/pages/store/beauty-cosmetics/BeautyProductDetail'); break;
          case 'fashion': module = await import('@/pages/store/fashion/FashionProductDetail'); break;
          case 'electronics': module = await import('@/pages/store/electronics/ElectronicsProductDetail'); break;
          case 'jewelry': module = await import('@/pages/store/jewelry/JewelryProductDetail'); break;
          case 'watches': module = await import('@/pages/store/watches/WatchesProductDetail'); break;
          case 'furniture-interior': module = await import('@/pages/store/furniture-interior/FurnitureProductDetail'); break;
          case 'cars-automotive': module = await import('@/pages/store/cars-automotive/CarsProductDetail'); break;
          case 'baby-kids': module = await import('@/pages/store/baby-kids/BabyKidsProductDetail'); break;
          case 'perfume-fragrances': module = await import('@/pages/store/perfume-fragrances/PerfumeProductDetail'); break;
          default: setThemeProductDetailPage(null); setIsLoading(false); return;
        }
        setThemeProductDetailPage(() => module.default);
      } catch {
        setThemeProductDetailPage(null);
      } finally {
        setIsLoading(false);
      }
    };
    loadThemeProductDetailPage();
  }, [actualTheme]);

  if (isLoading) return null;
  if (ThemeProductDetailPage) return <ThemeProductDetailPage {...props} />;

  return <DefaultProductDetailContent {...props} props={page.props} />;
}
