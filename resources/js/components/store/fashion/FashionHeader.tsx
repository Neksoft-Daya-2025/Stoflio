import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Link, usePage } from '@inertiajs/react';
import { Heart, Menu as MenuIcon, ShoppingCart, User, X } from 'lucide-react';
import { useState } from 'react';

interface FashionHeaderProps {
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
}

export default function FashionHeader({
    storeName = 'Fashion Store',
    logo,
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    userName = '',
    customPages = [],
}: FashionHeaderProps) {
    const { props } = usePage();
    const store = props.store;
    const { count } = useCart();
    const { count: wishlistCountFromContext } = useWishlist();

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

    return (
        <>
            <header className="relative z-40 border-b border-gray-100 bg-white">
                <div className="container mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        {/* Mobile Menu Button */}
                        <button className="p-2 focus:outline-none md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                            {isMenuOpen ? <X className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
                        </button>

                        {/* Logo */}
                        <div className="flex-shrink-0">
                            <Link href={generateStoreUrl('store.home', store)}>
                                {logo ? (
                                    <img src={getImageUrl(logo)} alt={storeName} className="h-14" />
                                ) : (
                                    <span className="font-lightst text-2xl text-[#4A2A33]">
                                        {storeName}
                                    </span>
                                )}
                            </Link>
                        </div>

                        {/* Desktop Navigation */}
                        <nav className="hidden space-x-12 md:flex">
                            {customPages.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className="text-sm font-light text-[#4A2A33] transition-colors hover:text-[#9A3B52]"
                                >
                                    {item.name}
                                </Link>
                            ))}
                        </nav>

                        {/* Actions */}
                        <div className="flex items-center space-x-6">
                            {/* User Account */}
                            <div className="relative">
                                <button
                                    className="p-2 text-[#4A2A33] transition-colors hover:text-[#9A3B52] focus:outline-none"
                                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                                >
                                    <User className="h-5 w-5" />
                                </button>

                                {isUserDropdownOpen && (
                                    <div className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl">
                                        {isLoggedIn ? (
                                            <>
                                                <div className="border-b border-gray-100 px-4 py-3">
                                                    <p className="text-sm font-medium text-[#4A2A33]">
                                                        Hello, {userName}
                                                    </p>
                                                </div>
                                                <Link
                                                    href={generateStoreUrl('store.my-profile', store)}
                                                    className="block px-4 py-2.5 text-sm font-light text-gray-700 transition-colors hover:bg-[#FCFAF8] hover:text-[#9A3B52]"
                                                >
                                                    My Profile
                                                </Link>
                                                <Link
                                                    href={generateStoreUrl('store.my-orders', store)}
                                                    className="block px-4 py-2.5 text-sm font-light text-gray-700 transition-colors hover:bg-[#FCFAF8] hover:text-[#9A3B52]"
                                                >
                                                    My Orders
                                                </Link>
                                                <Link
                                                    href={generateStoreUrl('store.logout', store)}
                                                    method="post"
                                                    as="button"
                                                    className="block w-full px-4 py-2.5 text-left text-sm font-light text-gray-700 transition-colors hover:bg-[#FCFAF8] hover:text-[#9A3B52]"
                                                >
                                                    Logout
                                                </Link>
                                            </>
                                        ) : (
                                            <>
                                                <Link
                                                    href={generateStoreUrl('store.login', store)}
                                                    className="block px-4 py-2.5 text-sm font-light text-gray-700 transition-colors hover:bg-[#FCFAF8] hover:text-[#9A3B52]"
                                                >
                                                    Login
                                                </Link>
                                                <Link
                                                    href={generateStoreUrl('store.register', store)}
                                                    className="block px-4 py-2.5 text-sm font-light text-gray-700 transition-colors hover:bg-[#FCFAF8] hover:text-[#9A3B52]"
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
                                className="relative p-2 text-[#4A2A33] transition-colors hover:text-[#9A3B52] focus:outline-none"
                            >
                                <Heart className="h-5 w-5" />
                                {wishlistCountFromContext > 0 && (
                                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-xs text-white bg-[#9A3B52]">
                                        {wishlistCountFromContext}
                                    </span>
                                )}
                            </Link>

                            {/* Cart */}
                            <Link
                                href={generateStoreUrl('store.cart', store)}
                                className="relative p-2 text-[#4A2A33] transition-colors hover:text-[#9A3B52] focus:outline-none"
                            >
                                <ShoppingCart className="h-5 w-5" />
                                {count > 0 && (
                                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-xs text-white bg-[#9A3B52]">
                                        {count}
                                    </span>
                                )}
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="border-t border-gray-100 bg-white md:hidden">
                        <div className="space-y-4 px-4 py-4">
                            {customPages.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className="block py-1 text-sm font-light text-[#4A2A33] transition-colors hover:text-[#9A3B52]"
                                >
                                    {item.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </header>
        </>
    );
}
