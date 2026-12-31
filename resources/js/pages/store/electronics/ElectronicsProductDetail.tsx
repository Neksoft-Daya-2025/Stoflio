import { toast } from '@/components/custom-toast';
import AddToCartButton from '@/components/store/AddToCartButton';
import { ElectronicsProductCard } from '@/components/store/electronics';
import { useWishlist } from '@/contexts/WishlistContext';
import StoreLayout from '@/layouts/StoreLayout';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, usePage } from '@inertiajs/react';
import { Check, ChevronLeft, ChevronRight, Heart, Info, Minus, Plus, Star, X, Zap } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';

interface StoreData {
    id: number;
    name?: string;
    logo?: string;
    theme?: string;
    slug?: string;
}

interface CurrencySettings {
    defaultCurrency?: string;
    decimalFormat?: string;
    decimalSeparator?: string;
    thousandsSeparator?: string;
    currencySymbolPosition?: string;
    currencySymbolSpace?: boolean | string;
    floatNumber?: boolean | string;
}

interface Currency {
    code: string;
    symbol: string;
}

interface PageData {
    storeSettings?: CurrencySettings;
    currencies?: Currency[];
    auth?: {
        user?: {
            name?: string;
        };
    };
}

interface ProductVariant {
    name: string;
    values: string[];
}

interface VariantOption {
    id?: number;
    name: string;
    price?: number | string;
    sale_price?: number | string | null;
    stock?: number | string;
}

interface ProductReview {
    id: number;
    rating: number;
    title: string;
    content: string;
    customer_name: string;
    created_at: string;
    store_response?: string;
}

interface ProductData {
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
    variants?: ProductVariant[] | string | null;
    custom_fields?: Record<string, unknown> | string | null;
    variant_options?: VariantOption[] | string | null;
    reviews?: ProductReview[];
    average_rating?: number;
    total_reviews?: number;
    reviews_count?: number;
    rating?: number;
}

interface CustomPage {
    id: number;
    name: string;
    href: string;
}

interface ElectronicsProductDetailProps {
    product: ProductData;
    store: StoreData;
    storeContent?: Record<string, unknown>;
    relatedProducts?: ProductData[];
    customPages?: CustomPage[];
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
}

function stripHtml(content?: string) {
    return (content || '').replace(/<[^>]*>/g, '').trim();
}

function parseVariants(variants?: ProductVariant[] | string | null): ProductVariant[] {
    if (!variants) return [];
    if (Array.isArray(variants)) return variants;
    try {
        const parsed = JSON.parse(variants);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function parseVariantOptions(options?: VariantOption[] | string | null): VariantOption[] {
    if (!options) return [];
    if (Array.isArray(options)) return options;
    try {
        const parsed = JSON.parse(options);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function parseCustomFields(fields?: Record<string, unknown> | string | null) {
    if (!fields) return [];
    const source = typeof fields === 'string' ? JSON.parse(fields) : fields;
    if (!source || typeof source !== 'object' || Array.isArray(source)) return [];
    return Object.entries(source).map(([name, value]) => ({ name, value }));
}

function ProductWishlistButton({ productId }: { productId: number }) {
    const { toggleWishlist, isInWishlist, loading } = useWishlist();
    const isProductInWishlist = isInWishlist(productId);

    return (
        <button
            onClick={() => toggleWishlist(productId)}
            disabled={loading}
            className="group/wishlist flex h-14 w-full items-center justify-center rounded border border-slate-200 bg-white text-[var(--primary)] transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white disabled:opacity-50 sm:w-14"
            aria-label={isProductInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
            <Heart
                className={`h-5 w-5 ${
                    isProductInWishlist ? 'fill-[var(--primary)] group-hover/wishlist:fill-white' : 'fill-white group-hover/wishlist:fill-[var(--primary)]'
                }`}
            />
        </button>
    );
}

export default function ElectronicsProductDetail({
    product,
    store,
    storeContent,
    relatedProducts = [],
    customPages = [],
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
}: ElectronicsProductDetailProps) {
    const primaryColor = (storeContent?.theme_colors as any)?.primary || '#3A86FF';
    const { props } = usePage<PageData>();
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];

    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);
    const [activeTab, setActiveTab] = useState<'description' | 'specifications' | 'details' | 'advanced' | 'reviews'>('description');
    const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
    const [reviewRating, setReviewRating] = useState(0);
    const [reviewTitle, setReviewTitle] = useState('');
    const [reviewContent, setReviewContent] = useState('');
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);
    const [productReviews, setProductReviews] = useState<ProductReview[]>(product.reviews || []);
    const [totalReviews, setTotalReviews] = useState(product.total_reviews || product.reviews_count || product.reviews?.length || 0);
    const [averageRating, setAverageRating] = useState(product.average_rating || product.rating || 0);

    useEffect(() => {
        document.body.style.overflow = showReviewModal ? 'hidden' : 'unset';
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [showReviewModal]);

    const productImages = (() => {
        const images = product.images
            ? product.images
                  .split(',')
                  .map((image) => image.trim())
                  .filter(Boolean)
            : [];
        if (product.cover_image && !images.includes(product.cover_image)) images.unshift(product.cover_image);
        return images.length > 0 ? images : [`https://placehold.co/720x720/f8fafc/2563eb?text=${encodeURIComponent(product.name)}`];
    })();

    const productVariants = parseVariants(product.variants);
    const variantOptions = parseVariantOptions(product.variant_options);
    const hasVariants = productVariants.length > 0;
    const allVariantsSelected = !hasVariants || productVariants.every((variant) => selectedVariants[variant.name]);
    const customFields = (() => {
        try {
            return parseCustomFields(product.custom_fields);
        } catch {
            return [];
        }
    })();

    const selectedVariantPrices = (() => {
        if (!hasVariants || !allVariantsSelected) {
            return {
                price: Number(product.price),
                salePrice: product.sale_price ? Number(product.sale_price) : null,
                stock: product.stock,
            };
        }

        const combinationName = productVariants.map((variant) => selectedVariants[variant.name]).join(' - ');
        const selectedOption = variantOptions.find((option) => option.name === combinationName);

        return {
            price: Number(selectedOption?.price || product.price),
            salePrice: selectedOption?.sale_price ? Number(selectedOption.sale_price) : product.sale_price ? Number(product.sale_price) : null,
            stock: selectedOption?.stock !== undefined ? Number(selectedOption.stock) : product.stock,
        };
    })();

    const displayPrice = selectedVariantPrices.price;
    const displaySalePrice = selectedVariantPrices.salePrice;
    const displayStock = selectedVariantPrices.stock;
    const isOnSale = !!(displaySalePrice && displaySalePrice < displayPrice);
    const discountPercentage = isOnSale ? Math.round(((displayPrice - displaySalePrice) / displayPrice) * 100) : 0;
    const isInStock = displayStock > 0 && product.is_active;
    const shortDescription = stripHtml(product.description);

    const handleVariantChange = (variantName: string, value: string) => {
        setSelectedVariants((current) => ({
            ...current,
            [variantName]: value,
        }));
    };

    const showGalleryControls = productImages.length > 1;
    const showPreviousImage = () => {
        setSelectedImage((current) => (current === 0 ? productImages.length - 1 : current - 1));
    };
    const showNextImage = () => {
        setSelectedImage((current) => (current === productImages.length - 1 ? 0 : current + 1));
    };

    const handleReviewSubmit = async (event: FormEvent<HTMLFormElement>) => {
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
                    content: reviewContent,
                }),
            });

            const data: { success?: boolean; message?: string } = await response.json();

            if (data.success) {
                const newReview: ProductReview = {
                    id: Date.now(),
                    rating: reviewRating,
                    title: reviewTitle,
                    content: reviewContent,
                    customer_name: props.auth?.user?.name || 'Customer',
                    created_at: new Date().toLocaleDateString(),
                };

                setProductReviews((currentReviews) => {
                    const updatedReviews = [newReview, ...currentReviews];
                    const nextAverage = updatedReviews.reduce((sum, review) => sum + review.rating, 0) / updatedReviews.length;
                    setAverageRating(nextAverage);
                    return updatedReviews;
                });
                setTotalReviews((currentTotal) => currentTotal + 1);
                setReviewRating(0);
                setReviewTitle('');
                setReviewContent('');
                setShowReviewModal(false);
                toast.success('Thank you for your review!', {
                    description: 'Your review has been submitted successfully.',
                });
                return;
            }

            toast.error(data.message || 'Failed to submit review');
        } catch {
            toast.error('Failed to submit review. Please try again.');
        } finally {
            setIsSubmittingReview(false);
        }
    };

    return (
        <div style={{ 
            '--primary': primaryColor,
            '--primary-light': `${primaryColor}1a`
        } as React.CSSProperties}>
            <Head title={`${product.name} - ${store.name || 'Store'}`} />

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
                <div className="min-h-screen bg-white">
                    <div className="border-b border-slate-200 bg-slate-50 py-4">
                        <div className="container mx-auto px-4">
                            <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
                                <Link href={generateStoreUrl('store.home', store)} className="shrink-0 font-medium text-slate-500 transition-colors hover:text-[var(--primary)]">Home</Link>
                                <span className="text-slate-300">/</span>
                                <Link href={generateStoreUrl('store.products', store)} className="shrink-0 font-medium text-slate-500 transition-colors hover:text-[var(--primary)]">Products</Link>
                                {product.category && (
                                    <>
                                        <span className="text-slate-300">/</span>
                                        <Link href={`${generateStoreUrl('store.products', store)}?category=${product.category.id}`} className="shrink-0 font-medium text-slate-500 transition-colors hover:text-[var(--primary)]">{product.category.name}</Link>
                                    </>
                                )}
                                <span className="text-slate-300">/</span>
                                <span className="min-w-0 truncate font-semibold text-slate-900">{product.name}</span>
                            </div>
                        </div>
                    </div>

                    <section className="border-b border-slate-100 bg-slate-50 py-10 md:py-12">
                        <div className="container mx-auto px-4">
                            <div className="max-w-3xl">
                                <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">{product.name}</h1>
                                <p className="mt-3 text-sm leading-6 text-slate-500 md:text-base">
                                    Review details, compare options, and choose the configuration that fits your setup.
                                </p>
                            </div>
                        </div>
                    </section>

                    <section className="py-12 lg:py-16">
                        <div className="container mx-auto px-4">
                            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[560px_1fr] xl:grid-cols-[820px_1fr]">
                                <div className="w-full">
                                    <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                                        <div className="relative flex h-[300px] items-center justify-center p-6 sm:h-[380px] lg:h-[420px] xl:h-[520px]">
                                            <img
                                                src={getImageUrl(productImages[selectedImage])}
                                                alt={product.name}
                                                className="h-full w-full object-contain transition-transform duration-500"
                                                onError={(event) => {
                                                    (event.target as HTMLImageElement).src =
                                                        `https://placehold.co/720x720/f8fafc/2563eb?text=${encodeURIComponent(product.name)}`;
                                                }}
                                            />
                                            {isOnSale && (
                                                <span className="absolute top-5 left-5 inline-flex items-center rounded bg-[var(--primary)] px-3 py-1.5 text-xs font-bold text-white">
                                                    <Zap className="mr-1 h-3 w-3" />
                                                    {discountPercentage}% off
                                                </span>
                                            )}
                                            {showGalleryControls && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={showPreviousImage}
                                                        className="absolute top-1/2 left-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded border border-slate-200 bg-white/95 text-slate-700 shadow-sm transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
                                                        aria-label="Previous product image"
                                                    >
                                                        <ChevronLeft className="h-5 w-5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={showNextImage}
                                                        className="absolute top-1/2 right-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded border border-slate-200 bg-white/95 text-slate-700 shadow-sm transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
                                                        aria-label="Next product image"
                                                    >
                                                        <ChevronRight className="h-5 w-5" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {productImages.length > 1 && (
                                        <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
                                            {productImages.map((image, index) => (
                                                <button
                                                    key={`${image}-${index}`}
                                                    onClick={() => setSelectedImage(index)}
                                                    className={`flex h-14 items-center justify-center overflow-hidden rounded border bg-slate-50 p-1.5 transition-all sm:h-16 ${
                                                        selectedImage === index
                                                            ? 'border-[var(--primary)] shadow-lg shadow-slate-200'
                                                            : 'border-slate-200 hover:border-[var(--primary)]'
                                                    }`}
                                                >
                                                    <img
                                                        src={getImageUrl(image)}
                                                        alt={`${product.name} ${index + 1}`}
                                                        className="h-full w-full object-contain"
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="h-fit rounded-lg border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/70 lg:sticky lg:top-28">
                                    <div className="border-b border-slate-100 pb-5">
                                        {product.category && <p className="mb-3 text-sm font-semibold text-[var(--primary)]">{product.category.name}</p>}
                                        <h2 className="text-3xl leading-tight font-bold text-slate-900">{product.name}</h2>

                                        {(totalReviews > 0 || productReviews.length > 0) && (
                                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                                <div className="flex">
                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                        <Star
                                                            key={star}
                                                            className={`h-4 w-4 ${star <= Math.floor(averageRating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                                                        />
                                                    ))}
                                                </div>
                                                <span className="text-sm font-medium text-slate-500">
                                                    {Number(averageRating || 0).toFixed(1)} from {totalReviews || 0} reviews
                                                </span>
                                            </div>
                                        )}

                                        <div className="mt-5 flex flex-wrap items-baseline gap-3">
                                            {isOnSale ? (
                                                <>
                                                    <span className="text-4xl font-extrabold text-[var(--primary)]">
                                                        {formatCurrency(displaySalePrice || 0, storeSettings, currencies)}
                                                    </span>
                                                    <span className="text-xl text-slate-400 line-through">
                                                        {formatCurrency(displayPrice, storeSettings, currencies)}
                                                    </span>
                                                </>
                                            ) : (
                                                <span className="text-4xl font-extrabold text-slate-900">
                                                    {formatCurrency(displayPrice, storeSettings, currencies)}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {shortDescription && (
                                        <p className="mt-5 text-sm leading-6 text-slate-500">
                                            {shortDescription.slice(0, 220)}
                                            {shortDescription.length > 220 ? '...' : ''}
                                        </p>
                                    )}

                                    <div className="mt-5 flex items-center">
                                        {isInStock ? (
                                            <div className="inline-flex items-center rounded bg-[var(--primary-light)] px-3 py-2 text-sm font-semibold text-[var(--primary)]">
                                                <Check className="mr-2 h-4 w-4" />
                                                In stock ({displayStock} available)
                                            </div>
                                        ) : (
                                            <div className="inline-flex items-center rounded bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-600">
                                                <Info className="mr-2 h-4 w-4" />
                                                Out of Stock
                                            </div>
                                        )}
                                    </div>

                                    {hasVariants && (
                                        <div className="mt-6 space-y-5">
                                            {productVariants.map((variant) => (
                                                <div key={variant.name}>
                                                    <h3 className="mb-3 text-sm font-bold text-slate-900">{variant.name}</h3>
                                                    <div className="flex flex-wrap gap-2">
                                                        {variant.values.map((value) => (
                                                            <button
                                                                key={value}
                                                                onClick={() => handleVariantChange(variant.name, value)}
                                                                className={`rounded border px-4 py-2.5 text-sm font-semibold transition-colors ${
                                                                    selectedVariants[variant.name] === value
                                                                        ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                                                                        : 'border-slate-200 bg-white text-slate-700 hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)]'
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

                                    <div className="mt-6">
                                        <h3 className="mb-3 text-sm font-bold text-slate-900">Quantity</h3>
                                        <div className="flex w-fit items-center rounded border border-slate-200 bg-slate-50 p-1">
                                            <button
                                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                                className="flex h-11 w-11 items-center justify-center rounded text-slate-600 transition-colors hover:bg-white hover:text-[var(--primary)] disabled:opacity-40"
                                                disabled={quantity <= 1}
                                                aria-label="Decrease quantity"
                                            >
                                                <Minus className="h-4 w-4" />
                                            </button>
                                            <span className="min-w-12 text-center text-sm font-bold text-slate-900">{quantity}</span>
                                            <button
                                                onClick={() => setQuantity(quantity + 1)}
                                                className="flex h-11 w-11 items-center justify-center rounded text-slate-600 transition-colors hover:bg-white hover:text-[var(--primary)] disabled:opacity-40"
                                                disabled={quantity >= displayStock}
                                                aria-label="Increase quantity"
                                            >
                                                <Plus className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                                        <AddToCartButton
                                            product={{
                                                ...product,
                                                sale_price: product.sale_price ?? undefined,
                                                variants: hasVariants ? (allVariantsSelected ? selectedVariants : productVariants) : null,
                                            }}
                                            quantity={quantity}
                                            store={store}
                                            className="flex-1 rounded bg-[var(--primary)] px-6 py-4 text-base font-semibold text-white shadow-lg transition-all hover:opacity-90"
                                            isShowOption={false}
                                        />
                                        <ProductWishlistButton productId={product.id} />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-12 rounded-lg border border-slate-200 bg-white">
                                <div className="flex flex-wrap border-b border-slate-100">
                                    {[
                                        ['description', 'Description'],
                                        ...(product.specifications ? ([['specifications', 'Specifications']] as const) : []),
                                        ...(product.details ? ([['details', 'Details']] as const) : []),
                                        ...(customFields.length > 0 ? ([['advanced', 'Advanced']] as const) : []),
                                        ['reviews', `Reviews (${totalReviews || productReviews.length || 0})`],
                                    ].map(([key, label]) => (
                                        <button
                                            key={key}
                                            onClick={() => setActiveTab(key as typeof activeTab)}
                                            className={`px-5 py-4 text-sm font-semibold transition-colors ${
                                                activeTab === key
                                                    ? 'border-b-2 border-[var(--primary)] text-[var(--primary)]'
                                                    : 'text-slate-500 hover:bg-[var(--primary-light)] hover:text-[var(--primary)]'
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>

                                <div className="p-6">
                                    {activeTab === 'description' && (
                                        <div
                                            className="prose max-h-[360px] max-w-none overflow-y-auto pr-3 text-slate-600"
                                            dangerouslySetInnerHTML={{ __html: product.description || '' }}
                                        />
                                    )}

                                    {activeTab === 'specifications' && product.specifications && (
                                        <div
                                            className="prose max-h-[360px] max-w-none overflow-y-auto pr-3 text-slate-600"
                                            dangerouslySetInnerHTML={{ __html: product.specifications }}
                                        />
                                    )}

                                    {activeTab === 'details' && product.details && (
                                        <div
                                            className="prose max-h-[360px] max-w-none overflow-y-auto pr-3 text-slate-600"
                                            dangerouslySetInnerHTML={{ __html: product.details }}
                                        />
                                    )}

                                    {activeTab === 'advanced' && customFields.length > 0 && (
                                        <div className="max-h-[360px] overflow-y-auto pr-3">
                                            <div className="overflow-hidden rounded border border-slate-200">
                                                {customFields.map((field) => (
                                                    <div
                                                        key={field.name}
                                                        className="grid gap-2 border-b border-slate-100 px-4 py-3 last:border-b-0 sm:grid-cols-[220px_1fr]"
                                                    >
                                                        <dt className="text-sm font-semibold text-[var(--primary)]">{field.name}</dt>
                                                        <dd className="text-sm text-slate-600">
                                                            {typeof field.value === 'object'
                                                                ? JSON.stringify(field.value)
                                                                : String(field.value || 'N/A')}
                                                        </dd>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'reviews' && (
                                        <div>
                                            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex">
                                                        {[1, 2, 3, 4, 5].map((star) => (
                                                            <Star
                                                                key={star}
                                                                className={`h-5 w-5 ${star <= Math.floor(averageRating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                                                            />
                                                        ))}
                                                    </div>
                                                    <span className="text-sm font-semibold text-slate-600">Based on {totalReviews || 0} reviews</span>
                                                </div>
                                                <button
                                                    onClick={() => {
                                                        if (!isLoggedIn) {
                                                            window.location.href = generateStoreUrl('store.login', store);
                                                            return;
                                                        }
                                                        setShowReviewModal(true);
                                                    }}
                                                    className="rounded bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90"
                                                >
                                                    Write a Review
                                                </button>
                                            </div>

                                            <div className="max-h-[360px] space-y-4 overflow-y-auto pr-3">
                                                {productReviews.length > 0 ? (
                                                    productReviews.map((review) => (
                                                        <article key={review.id} className="rounded border border-slate-200 bg-slate-50 p-5">
                                                            <div className="mb-3 flex items-start justify-between gap-4">
                                                                <div className="flex flex-wrap items-center gap-3">
                                                                    <div className="flex">
                                                                        {[1, 2, 3, 4, 5].map((star) => (
                                                                            <Star
                                                                                key={star}
                                                                                className={`h-4 w-4 ${star <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                                                                            />
                                                                        ))}
                                                                    </div>
                                                                    <span className="font-semibold text-slate-900">{review.customer_name}</span>
                                                                </div>
                                                                <span className="shrink-0 text-right text-sm text-slate-400">
                                                                    {review.created_at}
                                                                </span>
                                                            </div>
                                                            <h4 className="mb-2 font-bold text-slate-900">{review.title}</h4>
                                                            <p className="text-sm leading-6 text-slate-600">{review.content}</p>
                                                            {review.store_response && (
                                                                <div className="mt-4 rounded border-l-4 border-[var(--primary)] bg-white p-4">
                                                                    <p className="mb-1 text-sm font-bold text-slate-900">Store Response</p>
                                                                    <p className="text-sm text-slate-600">{review.store_response}</p>
                                                                </div>
                                                            )}
                                                        </article>
                                                    ))
                                                ) : (
                                                    <div className="rounded border border-slate-200 bg-slate-50 px-6 py-12 text-center">
                                                        <p className="text-slate-500">No reviews yet. Be the first to review this product.</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>

                    {relatedProducts.length > 0 && (
                        <section className="border-t border-slate-200 bg-white py-14 lg:py-16">
                            <div className="container mx-auto px-4">
                                <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                                    <div className="max-w-2xl">
                                        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Related Products</h2>
                                        <p className="mt-3 text-sm leading-6 text-slate-500">
                                            Explore more electronics selected from the same store collection.
                                        </p>
                                    </div>
                                    <Link
                                        href={generateStoreUrl('store.products', store)}
                                        className="inline-flex items-center justify-center rounded bg-[var(--primary)] px-7 py-3.5 text-sm font-semibold whitespace-nowrap text-white shadow-lg transition-all hover:opacity-90"
                                    >
                                        View All Products
                                    </Link>
                                </div>

                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                    {relatedProducts.slice(0, 4).map((relatedProduct) => (
                                        <ElectronicsProductCard
                                            key={relatedProduct.id}
                                            product={{
                                                id: relatedProduct.id,
                                                name: relatedProduct.name,
                                                price: relatedProduct.price,
                                                sale_price: relatedProduct.sale_price,
                                                cover_image: relatedProduct.cover_image || '',
                                                category: relatedProduct.category,
                                                stock: relatedProduct.stock,
                                                is_active: relatedProduct.is_active,
                                                variants: relatedProduct.variants,
                                                average_rating: relatedProduct.average_rating,
                                                total_reviews: relatedProduct.total_reviews,
                                                reviews_count: relatedProduct.reviews_count,
                                            }}
                                            storeSettings={storeSettings}
                                            currencies={currencies}
                                        />
                                    ))}
                                </div>
                            </div>
                        </section>
                    )}
                </div>
            </StoreLayout>

            {showReviewModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex min-h-screen items-center justify-center px-4 py-8">
                        <button
                            type="button"
                            className="fixed inset-0 bg-slate-900/60"
                            aria-label="Close review modal"
                            onClick={() => setShowReviewModal(false)}
                        ></button>

                        <div className="relative w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-2xl">
                            <button
                                type="button"
                                onClick={() => setShowReviewModal(false)}
                                className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded border border-slate-200 text-slate-500 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
                                aria-label="Close modal"
                            >
                                <X className="h-4 w-4" />
                            </button>

                            <h3 className="mb-6 text-2xl font-bold text-slate-900">Write a Review</h3>
                            <form className="space-y-5" onSubmit={handleReviewSubmit}>
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Your Rating *</label>
                                    <div className="flex">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button key={star} type="button" className="p-1" onClick={() => setReviewRating(star)}>
                                                <Star
                                                    className={`h-6 w-6 ${
                                                        star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 hover:text-amber-400'
                                                    }`}
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="review-title" className="mb-2 block text-sm font-semibold text-slate-700">
                                        Review Title *
                                    </label>
                                    <input
                                        id="review-title"
                                        type="text"
                                        className="w-full rounded border border-slate-200 bg-white px-4 py-3 text-sm focus:border-[var(--primary)] focus:ring-2 focus:outline-none"
                                        placeholder="Give your review a title"
                                        value={reviewTitle}
                                        onChange={(event) => setReviewTitle(event.target.value)}
                                        required
                                    />
                                </div>

                                <div>
                                    <label htmlFor="review-content" className="mb-2 block text-sm font-semibold text-slate-700">
                                        Your Review *
                                    </label>
                                    <textarea
                                        id="review-content"
                                        rows={4}
                                        className="w-full rounded border border-slate-200 bg-white px-4 py-3 text-sm focus:border-[var(--primary)] focus:ring-2 focus:outline-none"
                                        placeholder="Write your review here"
                                        value={reviewContent}
                                        onChange={(event) => setReviewContent(event.target.value)}
                                        required
                                    ></textarea>
                                </div>

                                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        className="rounded border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)]"
                                        onClick={() => setShowReviewModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmittingReview}
                                        className="rounded bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
