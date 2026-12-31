import CatalogPurchase from '@/components/store/CatalogPurchase';
import { toast } from '@/components/custom-toast';
import { FashionImageGallery, FashionRelatedProducts } from '@/components/store/fashion';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import StoreLayout from '@/layouts/StoreLayout';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, usePage } from '@inertiajs/react';
import { Check, ChevronRight, Heart, Info, Minus, Plus, ShoppingCart, Star, X } from 'lucide-react';
import React, { useState } from 'react';

interface ProductVariant {
    name: string;
    values: string[];
}

interface VariantOption {
    name?: string;
    variant?: string;
    price?: string | number;
    sale_price?: string | number | null;
    stock?: string | number;
    quantity?: string | number;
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

interface CustomField {
    name: string;
    value: unknown;
}

interface StoreData {
    id?: number;
    name?: string;
    logo?: string | null;
    theme?: string;
    [key: string]: unknown;
}

interface StoreSettingsData {
    defaultCurrency?: string;
    decimalFormat?: string;
    decimalSeparator?: string;
    thousandsSeparator?: string;
    currencySymbolPosition?: string;
    currencySymbolSpace?: boolean | string;
    floatNumber?: boolean | string;
}

interface CurrencyData {
    code: string;
    symbol: string;
    name?: string;
}

interface PageData {
    storeSettings?: StoreSettingsData;
    currencies?: CurrencyData[];
    auth?: {
        user?: {
            name?: string;
        };
    };
}

interface ReviewApiResponse {
    success?: boolean;
    message?: string;
    review?: {
        customer_name?: string;
    };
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
    variants?: ProductVariant[] | string;
    variant_options?: VariantOption[] | string;
    custom_fields?: Record<string, unknown> | CustomField[] | string;
    reviews?: ProductReview[];
    average_rating?: number;
    total_reviews?: number;
}

interface FashionProductDetailProps {
    product: Product;
    store: StoreData;
    storeContent?: Record<string, unknown>;
    relatedProducts?: Product[];
    customPages?: Array<Record<string, unknown>>;
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
}

// Inner component — rendered INSIDE StoreLayout (CartProvider is available here)
function FashionProductDetailBody({ product, store, relatedProducts = [], isLoggedIn = false }: FashionProductDetailProps) {
    const { props } = usePage<PageData>();
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];

    const { addToCart } = useCart();
    const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();

    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);
    const [activeTab, setActiveTab] = useState('description');
    const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
    const [reviewRating, setReviewRating] = useState(0);
    const [reviewTitle, setReviewTitle] = useState('');
    const [reviewContent, setReviewContent] = useState('');
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [isAddingToCart, setIsAddingToCart] = useState(false);
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);
    const [productReviews, setProductReviews] = useState<ProductReview[]>(product.reviews || []);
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

    // Parse images from comma-separated string and ensure all images are included
    const productImages = (() => {
        let images: string[] = [];

        // Parse additional images first if they exist (comma-separated)
        if (product.images) {
            const imageUrls = product.images
                .split(',')
                .map((url: string) => url.trim())
                .filter((url: string) => url && url !== '');
            images.push(...imageUrls);
        }

        // Add cover image if it exists and not already included
        if (product.cover_image && !images.includes(product.cover_image)) {
            images.unshift(product.cover_image); // Add cover image at the beginning
        }

        // Remove any empty or invalid URLs
        images = images.filter((url) => url && url.trim() !== '');

        // Fallback to placeholder if no images
        if (images.length === 0) {
            images.push(`https://placehold.co/600x800/f5f5f5/666666?text=${encodeURIComponent(product.name)}`);
        }

        return images;
    })();

    // Parse variants safely
    const productVariants: ProductVariant[] = (() => {
        if (!product.variants) return [];
        if (Array.isArray(product.variants)) return product.variants;
        try {
            return JSON.parse(product.variants) as ProductVariant[];
        } catch {
            return [];
        }
    })();

    const hasVariants = productVariants && productVariants.length > 0;

    const handleVariantChange = (variantName: string, value: string) => {
        setSelectedVariants((prev) => ({
            ...prev,
            [variantName]: value,
        }));
    };

    const getVariantPrices = () => {
        if (!hasVariants) {
            return {
                price: parseFloat(String(product.price)),
                sale_price: product.sale_price ? parseFloat(String(product.sale_price)) : null,
                stock: product.stock,
            };
        }

        const variantOptions: VariantOption[] = (() => {
            if (!product.variant_options) return [];
            if (Array.isArray(product.variant_options)) return product.variant_options;
            try {
                return JSON.parse(product.variant_options) as VariantOption[];
            } catch {
                return [];
            }
        })();

        const allSelected = productVariants.every(
            (variant) =>
                selectedVariants[variant.name] !== undefined && selectedVariants[variant.name] !== null && selectedVariants[variant.name] !== '',
        );

        if (!allSelected) {
            return {
                price: parseFloat(String(product.price)),
                sale_price: product.sale_price ? parseFloat(String(product.sale_price)) : null,
                stock: product.stock,
                incomplete: true,
            };
        }

        const comboParts = productVariants.map((variant) => selectedVariants[variant.name]);
        const comboName = comboParts.join(' - ');

        const matchingOption = variantOptions.find(
            (opt) =>
                opt.name?.toLowerCase() === comboName.toLowerCase() ||
                opt.name?.toLowerCase() === comboParts.join('-').toLowerCase() ||
                opt.variant?.toLowerCase() === comboName.toLowerCase(),
        );

        if (matchingOption) {
            const vPrice = parseFloat(String(matchingOption.price));
            const vSalePrice = matchingOption.sale_price ? parseFloat(String(matchingOption.sale_price)) : null;

            return {
                price: vPrice > 0 ? vPrice : parseFloat(String(product.price)),
                sale_price: vSalePrice && vSalePrice > 0 ? vSalePrice : null,
                stock:
                    matchingOption.stock !== undefined
                        ? parseInt(String(matchingOption.stock))
                        : matchingOption.quantity !== undefined
                          ? parseInt(String(matchingOption.quantity))
                          : product.stock,
            };
        }

        return {
            price: parseFloat(String(product.price)),
            sale_price: product.sale_price ? parseFloat(String(product.sale_price)) : null,
            stock: product.stock,
        };
    };

    const { price: displayPrice, sale_price: displaySalePrice, stock: displayStock } = getVariantPrices();
    const isInStock = (displayStock !== undefined ? displayStock : product.stock) > 0 && product.is_active;
    const isDisplayOnSale = displaySalePrice !== null && displaySalePrice !== undefined && displaySalePrice > 0 && displaySalePrice < displayPrice;

    const handleAddToCart = async () => {
        if (!isInStock || !allVariantsSelected) return;

        setIsAddingToCart(true);
        try {
            await addToCart(product, selectedVariants, quantity);
            // toast.success('Added to cart!');
        } catch (error) {
            console.error('Failed to add to cart:', error);
            // toast.error('Failed to add to cart');
        } finally {
            setIsAddingToCart(false);
        }
    };

    // Parse custom fields safely
    const customFields: CustomField[] = (() => {
        if (!product.custom_fields) return [];
        if (Array.isArray(product.custom_fields)) return product.custom_fields;
        if (typeof product.custom_fields === 'object') {
            return Object.entries(product.custom_fields).map(([key, value]) => ({
                name: key,
                value: value,
            }));
        }
        try {
            const parsed = JSON.parse(product.custom_fields) as Record<string, unknown> | CustomField[];
            if (Array.isArray(parsed)) return parsed;
            if (typeof parsed === 'object') {
                return Object.entries(parsed).map(([key, value]) => ({
                    name: key,
                    value: value,
                }));
            }
            return [];
        } catch {
            return [];
        }
    })();

    const hasCustomFields = customFields && customFields.length > 0;
    const isProductInWishlist = isInWishlist(product.id);

    // Check if all required variants are selected
    const allVariantsSelected =
        !hasVariants ||
        (productVariants &&
            productVariants.length > 0 &&
            productVariants.every(
                (variant) =>
                    selectedVariants[variant.name] !== undefined && selectedVariants[variant.name] !== null && selectedVariants[variant.name] !== '',
            ));

    return (
        <>
            <div className="min-h-screen bg-[#FCFAF8]">
                <div className="border-b border-[#F1E8EB]">
                    <div className="container mx-auto px-4 py-5 sm:px-6 lg:px-8">
                        <nav className="flex min-w-0 flex-wrap items-center text-sm font-light">
                            <a href={generateStoreUrl('store.home', store)} className="shrink-0 text-gray-400 transition-colors hover:text-[#9A3B52]">
                                Home
                            </a>
                            <ChevronRight className="mx-3 h-3.5 w-3.5 text-[#D8C6CD]" />
                            <a href={generateStoreUrl('store.products', store)} className="shrink-0 text-gray-400 transition-colors hover:text-[#9A3B52]">
                                Products
                            </a>
                            {product.category && (
                                <>
                                    <ChevronRight className="mx-3 h-3.5 w-3.5 text-[#D8C6CD]" />
                                    <a
                                        href={generateStoreUrl('store.products', store) + '?category=' + product.category.id}
                                        className="shrink-0 text-gray-400 transition-colors hover:text-[#9A3B52]"
                                    >
                                        {product.category.name}
                                    </a>
                                </>
                            )}
                            <ChevronRight className="mx-3 h-3.5 w-3.5 text-[#D8C6CD]" />
                            <span className="min-w-0 truncate text-[#4A2A33]">{product.name}</span>
                        </nav>
                    </div>
                </div>

                <section className="py-12 lg:py-16">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(380px,0.95fr)] xl:gap-14">
                            <div className="lg:sticky lg:top-28 lg:self-start">
                                <div className="relative rounded-[2.5rem] border border-[#F1E8EB] bg-white p-3 shadow-xl shadow-rose-900/5">
                                    <FashionImageGallery
                                        images={productImages.map((img) => getImageUrl(img))}
                                        selectedImage={selectedImage}
                                        onImageSelect={setSelectedImage}
                                    />
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-sm sm:p-8">
                                    <div className="mb-6 flex flex-wrap items-center gap-3">
                                        {product.category && (
                                            <a
                                                href={generateStoreUrl('store.products', store) + '?category=' + product.category.id}
                                                className="rounded-full bg-[#FCFAF8] px-4 py-1.5 text-xs font-medium text-[#9A3B52] transition-colors hover:bg-[#F4EAEF]"
                                            >
                                                {product.category.name}
                                            </a>
                                        )}
                                        {hasVariants && (
                                            <span className="rounded-full border border-[#E8DDE1] px-4 py-1.5 text-xs font-medium text-[#4A2A33]">
                                                Options
                                            </span>
                                        )}
                                        {product.sku && (
                                            <span className="rounded-full bg-[#FCFAF8] px-4 py-1.5 text-xs font-medium text-gray-500">
                                                SKU {product.sku}
                                            </span>
                                        )}
                                    </div>

                                    <h1 className="mb-5 text-4xl leading-tight font-light tracking-tight text-[#4A2A33] lg:text-5xl">
                                        {product.name}
                                    </h1>

                                    {totalReviews > 0 && (
                                        <div className="mb-6 flex items-center">
                                            <div className="flex">
                                                {[1, 2, 3, 4, 5].map((star: number) => {
                                                    const rating = averageRating || 0;
                                                    return (
                                                        <Star
                                                            key={star}
                                                            className={`h-4 w-4 ${star <= Math.floor(Number(rating)) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`}
                                                        />
                                                    );
                                                })}
                                            </div>
                                            <span className="ml-3 text-sm font-light text-gray-500">
                                                ({Number(averageRating || 0).toFixed(1)}) - {totalReviews || 0} Reviews
                                            </span>
                                        </div>
                                    )}

                                    <div className="mb-6 flex flex-wrap items-center gap-4">
                                        {isDisplayOnSale ? (
                                            <>
                                                <span className="text-3xl font-semibold text-[#9A3B52]">
                                                    {formatCurrency(displaySalePrice || 0, storeSettings, currencies)}
                                                </span>
                                                <span className="text-xl font-light text-gray-400 line-through">
                                                    {formatCurrency(displayPrice, storeSettings, currencies)}
                                                </span>
                                                <span className="rounded-full bg-[#9A3B52] px-4 py-1.5 text-xs font-medium text-white shadow-md shadow-rose-900/20">
                                                    {displayPrice > 0 && Math.round(((displayPrice - (displaySalePrice || 0)) / displayPrice) * 100)}%
                                                    OFF
                                                </span>
                                            </>
                                        ) : (
                                            <span className="text-3xl font-semibold text-[#4A2A33]">
                                                {formatCurrency(displayPrice, storeSettings, currencies)}
                                            </span>
                                        )}
                                    </div>

                                    <p className="text-sm leading-relaxed font-light text-gray-500">
                                        {product.description?.replace(/<[^>]*>/g, '').substring(0, 220)}
                                        {product.description && product.description.replace(/<[^>]*>/g, '').length > 220 ? '...' : ''}
                                    </p>

                                    {hasVariants && productVariants && (
                                        <div className="mt-8 border-t border-[#F1E8EB] pt-7">
                                            <div className="mb-5 flex items-center justify-between">
                                                <h2 className="text-sm font-medium text-[#4A2A33]">Choose Options</h2>
                                                {!allVariantsSelected && (
                                                    <span className="text-xs font-light text-[#9A3B52]">Selection required</span>
                                                )}
                                            </div>
                                            <div className="space-y-5">
                                                {productVariants.map((variant) => (
                                                    <div key={variant.name}>
                                                        <h3 className="mb-3 text-xs font-medium text-gray-500">{variant.name}</h3>
                                                        <div className="flex flex-wrap gap-3">
                                                            {variant.values.map((value: string) => (
                                                                <button
                                                                    key={value}
                                                                    onClick={() => handleVariantChange(variant.name, value)}
                                                                    className={`rounded-full border px-5 py-2.5 text-sm font-medium transition-colors ${
                                                                        selectedVariants[variant.name] === value
                                                                            ? 'border-[#9A3B52] bg-[#9A3B52] text-white'
                                                                            : 'border-[#E8DDE1] bg-white text-[#4A2A33] hover:border-[#9A3B52] hover:text-[#9A3B52]'
                                                                    }`}
                                                                >
                                                                    {value}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className="mt-8 border-t border-[#F1E8EB] pt-7">
                                        <div className="mb-5 flex items-center justify-between gap-4">
                                            <div>
                                                <h3 className="mb-1 text-sm font-medium text-[#4A2A33]">Quantity</h3>
                                                {isInStock ? (
                                                    <div className="flex items-center text-sm font-light text-gray-500">
                                                        <Check className="mr-2 h-4 w-4 text-[#9A3B52]" />
                                                        In stock ({displayStock} available)
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center text-sm font-light text-[#9A3B52]">
                                                        <Info className="mr-2 h-4 w-4" />
                                                        Out of Stock
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex w-fit items-center rounded-full border border-[#E8DDE1] bg-[#FCFAF8] p-1">
                                                <button
                                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                                    className="flex h-10 w-10 items-center justify-center rounded-full text-[#4A2A33] transition-colors hover:bg-white disabled:opacity-40"
                                                    disabled={quantity <= 1}
                                                >
                                                    <Minus className="h-4 w-4" />
                                                </button>
                                                <div className="flex h-10 w-12 items-center justify-center text-sm font-medium text-[#4A2A33]">
                                                    {quantity}
                                                </div>
                                                <button
                                                    onClick={() => setQuantity(quantity + 1)}
                                                    className="flex h-10 w-10 items-center justify-center rounded-full text-[#4A2A33] transition-colors hover:bg-white disabled:opacity-40"
                                                    disabled={displayStock !== null && quantity >= displayStock}
                                                >
                                                    <Plus className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-3">
                                            <CatalogPurchase><button
                                                onClick={handleAddToCart}
                                                disabled={isAddingToCart || !isInStock || (hasVariants && !allVariantsSelected)}
                                                className={`flex min-w-[220px] flex-1 items-center justify-center gap-2 rounded-full px-8 py-4 text-sm font-medium transition-colors ${
                                                    !isInStock || (hasVariants && !allVariantsSelected)
                                                        ? 'cursor-not-allowed bg-gray-100 text-gray-400'
                                                        : 'bg-[#9A3B52] text-white hover:bg-[#7D2E41]'
                                                } ${isAddingToCart ? 'opacity-70' : ''}`}
                                            >
                                                {isAddingToCart ? (
                                                    'Adding...'
                                                ) : (
                                                    <>
                                                        <ShoppingCart className="h-4 w-4" />
                                                        {!isInStock
                                                            ? 'Out of Stock'
                                                            : hasVariants && !allVariantsSelected
                                                              ? 'Select Options'
                                                              : 'Add to Cart'}
                                                    </>
                                                )}
                                            </button></CatalogPurchase>
                                            <button
                                                onClick={async () => await toggleWishlist(product.id)}
                                                disabled={wishlistLoading}
                                                className={`flex h-12 w-12 items-center justify-center rounded-full border transition-colors disabled:opacity-50 ${
                                                    isProductInWishlist
                                                        ? 'border-[#9A3B52] bg-[#9A3B52] text-white'
                                                        : 'border-[#E8DDE1] bg-white text-[#4A2A33] hover:border-[#9A3B52] hover:bg-[#9A3B52] hover:text-white'
                                                }`}
                                                aria-label={isProductInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                                            >
                                                <Heart className={`h-5 w-5 ${isProductInWishlist ? 'fill-current' : ''}`} />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-sm">
                                    <div className="flex flex-wrap gap-2 border-b border-[#F1E8EB] pb-4">
                                        <button
                                            onClick={() => setActiveTab('description')}
                                            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                                                activeTab === 'description'
                                                    ? 'bg-[#9A3B52] text-white'
                                                    : 'bg-[#FCFAF8] text-gray-500 hover:text-[#9A3B52]'
                                            }`}
                                        >
                                            Description
                                        </button>
                                        {product.specifications && (
                                            <button
                                                onClick={() => setActiveTab('specifications')}
                                                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                                                    activeTab === 'specifications'
                                                        ? 'bg-[#9A3B52] text-white'
                                                        : 'bg-[#FCFAF8] text-gray-500 hover:text-[#9A3B52]'
                                                }`}
                                            >
                                                Specifications
                                            </button>
                                        )}
                                        {product.details && (
                                            <button
                                                onClick={() => setActiveTab('details')}
                                                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                                                    activeTab === 'details'
                                                        ? 'bg-[#9A3B52] text-white'
                                                        : 'bg-[#FCFAF8] text-gray-500 hover:text-[#9A3B52]'
                                                }`}
                                            >
                                                Additional Details
                                            </button>
                                        )}
                                        {hasCustomFields && (
                                            <button
                                                onClick={() => setActiveTab('advanced')}
                                                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                                                    activeTab === 'advanced'
                                                        ? 'bg-[#9A3B52] text-white'
                                                        : 'bg-[#FCFAF8] text-gray-500 hover:text-[#9A3B52]'
                                                }`}
                                            >
                                                Advanced
                                            </button>
                                        )}
                                        <button
                                            onClick={() => setActiveTab('reviews')}
                                            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                                                activeTab === 'reviews'
                                                    ? 'bg-[#9A3B52] text-white'
                                                    : 'bg-[#FCFAF8] text-gray-500 hover:text-[#9A3B52]'
                                            }`}
                                        >
                                            Reviews ({totalReviews})
                                        </button>
                                    </div>

                                    <div className="pt-6">
                                        {activeTab === 'description' && (
                                            <div
                                                className="prose max-h-80 max-w-none overflow-y-auto font-light text-gray-600"
                                                dangerouslySetInnerHTML={{ __html: product.description || '' }}
                                            />
                                        )}

                                        {activeTab === 'specifications' && product.specifications && (
                                            <div
                                                className="prose max-h-80 max-w-none overflow-y-auto font-light text-gray-600"
                                                dangerouslySetInnerHTML={{ __html: product.specifications }}
                                            />
                                        )}

                                        {activeTab === 'details' && product.details && (
                                            <div
                                                className="prose max-h-80 max-w-none overflow-y-auto font-light text-gray-600"
                                                dangerouslySetInnerHTML={{ __html: product.details }}
                                            />
                                        )}

                                        {activeTab === 'advanced' && (
                                            <div className="max-h-80 space-y-4 overflow-y-auto">
                                                {customFields.map((field, index) => (
                                                    <div key={index} className="flex justify-between border-b border-[#F1E8EB] py-3">
                                                        <span className="font-light text-[#4A2A33]">{field.name}:</span>
                                                        <span className="font-light text-gray-600">{field.value}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {activeTab === 'reviews' && (
                                            <div>
                                                <div className="mb-8">
                                                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                                        <div className="flex items-center">
                                                            <div className="mr-4 flex">
                                                                {[1, 2, 3, 4, 5].map((star) => {
                                                                    const rating = averageRating || 0;
                                                                    return (
                                                                        <Star
                                                                            key={star}
                                                                            className={`h-5 w-5 ${star <= Math.floor(Number(rating)) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                                                                        />
                                                                    );
                                                                })}
                                                            </div>
                                                            <span className="text-sm font-light text-gray-500">Based on {totalReviews} reviews</span>
                                                        </div>

                                                        <button
                                                            onClick={() => {
                                                                if (!isLoggedIn) {
                                                                    window.location.href = generateStoreUrl('store.login', store);
                                                                    return;
                                                                }
                                                                setShowReviewModal(true);
                                                            }}
                                                            className="rounded-full bg-[#9A3B52] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#7D2E41]"
                                                        >
                                                            Write a Review
                                                        </button>
                                                    </div>

                                                    <div className="max-h-80 space-y-6 overflow-y-auto">
                                                        {productReviews && productReviews.length > 0 ? (
                                                            productReviews.map((review) => (
                                                                <div key={review.id} className="rounded-2xl border border-[#F1E8EB] bg-[#FCFAF8] p-5">
                                                                    <div className="mb-2 flex items-center">
                                                                        <div className="flex">
                                                                            {[1, 2, 3, 4, 5].map((star) => (
                                                                                <Star
                                                                                    key={star}
                                                                                    className={`h-4 w-4 ${star <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                                                                                />
                                                                            ))}
                                                                        </div>
                                                                        <span className="ml-2 text-sm font-light">{review.customer_name}</span>
                                                                        <span className="ml-auto text-sm font-light text-gray-500">
                                                                            {review.created_at}
                                                                        </span>
                                                                    </div>
                                                                    <h4 className="mb-2 font-medium text-[#4A2A33]">{review.title}</h4>
                                                                    <p className="font-light text-gray-600">{review.content}</p>
                                                                    {review.store_response && (
                                                                        <div className="mt-3 rounded-2xl border border-[#F1E8EB] bg-white p-4">
                                                                            <div className="mb-1 flex items-center">
                                                                                <span className="text-sm font-medium text-[#9A3B52]">
                                                                                    Store Response:
                                                                                </span>
                                                                            </div>
                                                                            <p className="text-sm font-light text-gray-700">
                                                                                {review.store_response}
                                                                            </p>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            ))
                                                        ) : (
                                                            <div className="py-8 text-center">
                                                                <p className="font-light text-gray-500">
                                                                    No reviews yet. Be the first to review this product!
                                                                </p>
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
                    </div>
                </section>

                {/* Related Products */}
                {relatedProducts.length > 0 && (
                    <FashionRelatedProducts
                        products={relatedProducts}
                        title="You May Also Like"
                        subtitle="Discover similar styles that complement your taste"
                        storeSettings={storeSettings}
                        currencies={currencies}
                    />
                )}
            </div>

            {/* Fashion Review Modal */}
            {showReviewModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex min-h-screen items-center justify-center px-4 py-8 text-center">
                        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                            <div className="absolute inset-0 bg-[#4A2A33]/50" onClick={() => setShowReviewModal(false)}></div>
                        </div>

                        <div className="relative inline-block w-full max-w-lg transform overflow-hidden rounded-[2rem] bg-white text-left align-middle shadow-2xl transition-all">
                            <div className="bg-white px-8 pt-8 pb-6">
                                <button
                                    type="button"
                                    onClick={() => setShowReviewModal(false)}
                                    className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#E8DDE1] bg-white text-[#4A2A33] transition-colors hover:border-[#9A3B52] hover:bg-[#9A3B52] hover:text-white"
                                    aria-label="Close review modal"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                                <div className="w-full">
                                    <h3 className="mb-8 text-center text-2xl font-light tracking-tight text-[#4A2A33]">Write a Review</h3>

                                    <form
                                        className="space-y-4"
                                        onSubmit={async (e) => {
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
                                                        'X-CSRF-TOKEN':
                                                            document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                                                    },
                                                    body: JSON.stringify({
                                                        product_id: product.id,
                                                        rating: reviewRating,
                                                        title: reviewTitle,
                                                        content: reviewContent,
                                                    }),
                                                });

                                                const data = (await response.json()) as ReviewApiResponse;

                                                if (data.success) {
                                                    toast.success('Thank you for your review! Your review has been submitted successfully.');

                                                    // Add new review to state
                                                    const newReview = {
                                                        id: Date.now(),
                                                        rating: reviewRating,
                                                        title: reviewTitle,
                                                        content: reviewContent,
                                                        customer_name: data.review?.customer_name || props.auth?.user?.name || 'Anonymous',
                                                        created_at: 'Just now',
                                                        store_response: undefined,
                                                    };

                                                    setProductReviews((prev) => {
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
                                        }}
                                    >
                                        <div>
                                            <label className="mb-3 block text-xs font-medium text-gray-500">Your Rating *</label>
                                            <div className="mb-2 flex justify-center">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        className="p-2 transition-colors focus:outline-none"
                                                        onClick={() => setReviewRating(star)}
                                                    >
                                                        <Star
                                                            className={`h-6 w-6 ${star <= reviewRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 hover:text-[#9A3B52]'}`}
                                                        />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <label htmlFor="review-title" className="mb-3 block text-xs font-medium text-gray-500">
                                                Review Title *
                                            </label>
                                            <input
                                                type="text"
                                                id="review-title"
                                                className="w-full rounded-full border border-[#E8DDE1] bg-[#FCFAF8] px-5 py-3 font-light transition-colors focus:border-[#9A3B52] focus:outline-none"
                                                placeholder="Give your review a title"
                                                value={reviewTitle}
                                                onChange={(e) => setReviewTitle(e.target.value)}
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="review-content" className="mb-3 block text-xs font-medium text-gray-500">
                                                Your Review *
                                            </label>
                                            <textarea
                                                id="review-content"
                                                rows={4}
                                                className="w-full resize-none rounded-[1.25rem] border border-[#E8DDE1] bg-[#FCFAF8] px-5 py-4 leading-relaxed font-light transition-colors focus:border-[#9A3B52] focus:outline-none"
                                                placeholder="Write your review here"
                                                value={reviewContent}
                                                onChange={(e) => setReviewContent(e.target.value)}
                                                required
                                            ></textarea>
                                        </div>

                                        <div className="mt-8 flex gap-4">
                                            <button
                                                type="button"
                                                className="flex-1 rounded-full border border-[#E8DDE1] py-3 text-xs font-medium text-[#4A2A33] transition-colors hover:border-[#9A3B52] hover:text-[#9A3B52]"
                                                onClick={() => setShowReviewModal(false)}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={isSubmittingReview}
                                                className="flex-1 rounded-full !bg-[#9A3B52] py-3 text-xs font-medium !text-white transition-colors hover:!bg-[#7D2E41] disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

// Outer wrapper — mounts StoreLayout (CartProvider) then renders Body inside it
function FashionProductDetail(props: FashionProductDetailProps) {
    const { product, store, storeContent, customPages, cartCount, wishlistCount, isLoggedIn } = props;
    return (
        <>
            <Head title={`${product.name} - ${store.name}`} />
            <StoreLayout
                storeName={store.name}
                logo={store.logo}
                cartCount={cartCount || 0}
                wishlistCount={wishlistCount || 0}
                isLoggedIn={isLoggedIn || false}
                customPages={customPages || []}
                storeContent={storeContent}
                storeId={store.id}
                theme={store.theme}
            >
                <FashionProductDetailBody {...props} />
            </StoreLayout>
        </>
    );
}

export default FashionProductDetail;
