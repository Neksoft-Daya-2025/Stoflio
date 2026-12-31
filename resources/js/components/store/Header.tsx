import storeTheme from '@/config/store-theme';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Link, usePage } from '@inertiajs/react';
import { Heart, Menu as MenuIcon, ShoppingCart, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useStoreContent } from '@/contexts/StoreContentContext';

interface StoreHeaderData {
    id?: number;
    name?: string;
    slug?: string;
    theme?: string;
    custom_pages?: Array<{
        id: number;
        name: string;
        href: string;
    }>;
}

interface HeaderContent {
    show_welcome?: boolean;
    show_phone?: boolean;
    welcome_text?: string;
    phone_text?: string;
}

interface HeaderPageProps {
    store?: StoreHeaderData;
}

interface HeaderProps {
    storeName?: string;
    logo?: string;
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
    userName?: string;
    customPages?: Array<{
        id: number;
        name: string;
        href: string;
    }>;
    content?: HeaderContent;
    theme?: string;
}

function Header({
    storeName = storeTheme.store.name,
    logo = storeTheme.store.logo,
    isLoggedIn = false,
    userName = '',
    customPages = [],
    content,
    theme = 'default',
}: HeaderProps) {
    const { props } = usePage<HeaderPageProps>();
    const store = props.store;
    const { storeContent } = useStoreContent();

    // Get custom pages from store data if not provided via props
    const storeCustomPages = props.store?.custom_pages || [];
    const { count } = useCart();
    const { count: wishlistCountFromContext } = useWishlist();
    const [liveCartCount, setLiveCartCount] = useState(count);
    const [liveWishlistCount, setLiveWishlistCount] = useState(wishlistCountFromContext);
    const finalCartCount = liveCartCount;
    const finalWishlistCount = liveWishlistCount;

    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

    useEffect(() => {
        setLiveCartCount(count);
    }, [count]);

    useEffect(() => {
        setLiveWishlistCount(wishlistCountFromContext);
    }, [wishlistCountFromContext]);

    useEffect(() => {
        const handleCartCount = (event: Event) => {
            const detail = (event as CustomEvent<{ storeId?: number; count?: number }>).detail;
            if (!detail || typeof detail.count !== 'number') return;
            if (detail.storeId && store?.id && detail.storeId !== store.id) return;
            setLiveCartCount(detail.count);
        };

        const handleWishlistCount = (event: Event) => {
            const detail = (event as CustomEvent<{ storeId?: number; count?: number }>).detail;
            if (!detail || typeof detail.count !== 'number') return;
            if (detail.storeId && store?.id && detail.storeId !== store.id) return;
            setLiveWishlistCount(detail.count);
        };

        window.addEventListener('store-cart-count-updated', handleCartCount);
        window.addEventListener('store-wishlist-count-updated', handleWishlistCount);

        return () => {
            window.removeEventListener('store-cart-count-updated', handleCartCount);
            window.removeEventListener('store-wishlist-count-updated', handleWishlistCount);
        };
    }, [store?.id]);

    // Use custom pages from props or store data
    const menuItems = customPages && customPages.length > 0 ? customPages : storeCustomPages && storeCustomPages.length > 0 ? storeCustomPages : [];
    const actualTheme = theme && theme !== 'default' ? theme : store?.theme || theme;

    const getThemeFallbackColor = () => {
        switch (actualTheme) {
            case 'jewelry': return '#0D3830';
            case 'fashion': return '#9A3B52';
            case 'electronics': return '#2563EB';
            case 'beauty-cosmetics': return '#EF7B8E';
            case 'watches': return '#0F172A';
            case 'furniture-interior': return '#9A7E64';
            case 'cars-automotive': return '#DC2626';
            case 'baby-kids': return '#917EAD';
            case 'perfume-fragrances': return '#B5603E';
            default: return '#111827';
        }
    };

    const primaryColor = storeContent?.theme_colors?.primary || getThemeFallbackColor();

    const getThemeClasses = () => {
        switch (actualTheme) {
            case 'jewelry':
                return {
                    text: 'text-[#0D3830]',
                    hover: 'hover:text-[var(--primary)]',
                    badge: 'bg-[var(--primary)] text-[#EAE0CB]',
                    font: 'font-serif',
                };
            case 'fashion':
                return {
                    text: 'text-[#4A2A33]',
                    hover: 'hover:text-[var(--primary)]',
                    badge: 'bg-[var(--primary)] text-white',
                    font: 'font-sans',
                };
            case 'electronics':
                return {
                    text: 'text-slate-800',
                    hover: 'hover:text-[var(--primary)]',
                    badge: 'bg-[var(--primary)] text-white',
                    font: 'font-sans',
                };
            case 'beauty-cosmetics':
                return {
                    text: 'text-rose-950',
                    hover: 'hover:text-[var(--primary)]',
                    badge: 'bg-[var(--primary)] text-white',
                    font: 'font-serif',
                };
            case 'watches':
                return {
                    text: 'text-slate-900',
                    hover: 'hover:text-[var(--primary)]',
                    badge: 'bg-[var(--primary)] text-white',
                    font: 'font-serif',
                };
            case 'furniture-interior':
                return {
                    text: 'text-[#2C2A28]',
                    hover: 'hover:text-[var(--primary)]',
                    badge: 'bg-[var(--primary)] text-[#F5F2EC]',
                    font: 'font-serif',
                };
            case 'cars-automotive':
                return {
                    text: 'text-zinc-900',
                    hover: 'hover:text-[var(--primary)]',
                    badge: 'bg-[var(--primary)] text-white',
                    font: 'font-sans',
                };
            case 'baby-kids':
                return {
                    text: 'text-slate-800',
                    hover: 'hover:text-[var(--primary)]',
                    badge: 'bg-[var(--primary)] text-white',
                    font: 'font-sans',
                };
            case 'perfume-fragrances':
                return {
                    text: 'text-[#2C1810]',
                    hover: 'hover:text-[var(--primary)]',
                    badge: 'bg-[var(--primary)] text-white',
                    font: 'font-serif',
                };
            default:
                return {
                    text: 'text-gray-700',
                    hover: 'hover:text-[var(--primary)]',
                    badge: 'bg-[var(--primary)] text-white',
                    font: 'font-sans',
                };
        }
    };

    const themeClasses = getThemeClasses();

    return (
        <header 
            className={`sticky top-0 z-50 border-b border-gray-100 bg-white ${themeClasses.font}`}
            style={{ '--primary': primaryColor } as React.CSSProperties}
        >
            {/* Top bar with language and account */}
            {(content?.show_welcome || content?.show_phone) && (
                <div className="hidden bg-gray-100 px-4 py-2 text-sm md:block">
                    <div className="container mx-auto flex items-center justify-between">
                        {content?.show_welcome && (
                            <div>
                                <span className="text-gray-600">{content?.welcome_text || 'Welcome to our store'}</span>
                            </div>
                        )}
                        {content?.show_phone && (
                            <div className="flex items-center space-x-4">
                                {/* Contact Info */}
                                <div className="text-gray-600">
                                    <span>{content?.phone_text || 'Call us: +1 234 567 8900'}</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Main Header */}
            <div className="container mx-auto px-4 py-3">
                <div className="flex items-center justify-between">
                    {/* Mobile Menu Button */}
                    <button className="p-2 focus:outline-none md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                        {isMenuOpen ? <X className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
                    </button>

                    {/* Logo */}
                    <div className="flex-shrink-0">
                        <Link href={generateStoreUrl('store.home', store)}>
                            <img
                                src={getImageUrl(logo || '/storage/media/logo.png')}
                                alt={storeName}
                                className="h-10 sm:h-14"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                        `https://placehold.co/200x80?text=${encodeURIComponent(storeName || 'Store')}`;
                                }}
                            />
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <nav className="hidden space-x-8 md:flex">
                        {menuItems.map((item) => (
                            <Link key={item.name} href={item.href} className={`${themeClasses.text} ${themeClasses.hover} font-medium`}>
                                {item.name}
                            </Link>
                        ))}
                    </nav>

                    {/* PWA Install, Search, User, Cart */}
                    <div className="flex items-center space-x-1 sm:space-x-4">
                        {/* User Account */}
                        <div className="relative">
                            <button
                                className={`p-2 ${themeClasses.text} ${themeClasses.hover} focus:outline-none`}
                                onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                            >
                                <User className="h-5 w-5" />
                            </button>

                            {isUserDropdownOpen && (
                                <div className="absolute right-0 z-50 mt-2 w-48 overflow-hidden border border-gray-200 bg-white">
                                    {isLoggedIn ? (
                                        <>
                                            <div className="border-b border-gray-200 px-4 py-3">
                                                <p className="text-sm font-medium text-gray-900">Hello, {userName}</p>
                                            </div>
                                            <Link
                                                href={generateStoreUrl('store.my-profile', store)}
                                                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                            >
                                                My Profile
                                            </Link>
                                            <Link
                                                href={generateStoreUrl('store.my-orders', store)}
                                                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                            >
                                                My Orders
                                            </Link>
                                            <Link
                                                href={generateStoreUrl('store.logout', store)}
                                                method="post"
                                                as="button"
                                                className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                                            >
                                                Logout
                                            </Link>
                                        </>
                                    ) : (
                                        <>
                                            <Link
                                                href={generateStoreUrl('store.login', store)}
                                                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                            >
                                                Login
                                            </Link>
                                            <Link
                                                href={generateStoreUrl('store.register', store)}
                                                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                            >
                                                Register
                                            </Link>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Wishlist */}
                        <Link
                            href={generateStoreUrl('store.wishlist', store)}
                            className={`p-2 ${themeClasses.text} ${themeClasses.hover} relative focus:outline-none`}
                        >
                            <Heart className="h-5 w-5" />
                            {finalWishlistCount > 0 && (
                                <span
                                    className={`absolute -top-1 -right-1 ${themeClasses.badge} flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold`}
                                >
                                    {finalWishlistCount}
                                </span>
                            )}
                        </Link>

                        {/* Cart */}
                        <Link
                            href={generateStoreUrl('store.cart', store)}
                            className={`p-2 ${themeClasses.text} ${themeClasses.hover} relative focus:outline-none`}
                        >
                            <ShoppingCart className="h-5 w-5" />
                            {finalCartCount > 0 && (
                                <span
                                    className={`absolute -top-1 -right-1 ${themeClasses.badge} flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold`}
                                >
                                    {finalCartCount}
                                </span>
                            )}
                        </Link>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="border-t border-gray-200 bg-white md:hidden">
                    <div className="space-y-1 px-2 pt-2 pb-3">
                        {menuItems.map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`block px-3 py-2 text-base font-medium ${themeClasses.text} ${themeClasses.hover} rounded-md hover:bg-gray-50`}
                            >
                                {item.name}
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </header>
    );
}

export default Header;
