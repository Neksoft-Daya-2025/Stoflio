import StoreLayout from '@/layouts/StoreLayout';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Calendar, ChevronRight, Search, User } from 'lucide-react';
import React, { useState } from 'react';

// Newsletter Subscribe Component
function NewsletterSubscribe() {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [error, setError] = useState('');
    const { props } = usePage();
    const storeSlug = props.store?.slug || 'home-accessories';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email) return;

        setIsLoading(true);
        setError('');

        try {
            const response = await fetch(route('api.newsletter.subscribe'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    email: email,
                    store_slug: storeSlug,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setIsSubmitted(true);
                setEmail('');
                setTimeout(() => {
                    setIsSubmitted(false);
                }, 5000);
            } else {
                setError(data.message || 'Failed to subscribe. Please try again.');
            }
        } catch {
            setError('Failed to subscribe. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="overflow-hidden border border-gray-200">
            <div className="p-6">
                <h3 className="mb-4 text-xs font-bold tracking-widest text-gray-400 uppercase">Subscribe to Our Newsletter</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="email"
                        placeholder="Your email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full border border-gray-200 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-gray-900 focus:ring-1 focus:ring-gray-900 focus:outline-none"
                        required
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full !bg-gray-900 px-6 py-3 text-xs font-bold tracking-widest text-white uppercase hover:!bg-black disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isLoading ? 'Subscribing...' : 'Subscribe Now'}
                    </button>
                </form>
                {isSubmitted && <div className="mt-2 text-xs text-gray-900">Successfully subscribed!</div>}
                {error && <div className="mt-2 text-xs text-red-600">{error}</div>}
            </div>
        </div>
    );
}

interface BlogPost {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    featured_image: string;
    published_at: string;
    author?: {
        id: number;
        name: string;
    };
    category?: {
        id: number;
        name: string;
    };
}

interface StoreData {
    id?: number;
    name?: string;
    logo?: string | null;
    theme?: string;
    slug?: string;
    [key: string]: unknown;
}

interface BlogIndexProps {
    posts: BlogPost[];
    categories: Array<{
        id: number;
        name: string;
        posts_count: number;
    }>;
    store: StoreData;
    storeContent?: Record<string, unknown>;
    theme?: string;
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
    customPages?: Array<{
        id: number;
        name: string;
        href: string;
    }>;
}

// Lazy-load all theme blog list pages — eliminates blank blink between navigations
const ThemeIndexComponents: Record<string, React.LazyExoticComponent<React.ComponentType<any>>> = {
    'beauty-cosmetics':   React.lazy(() => import('@/pages/store/beauty-cosmetics/BeautyBlog')),
    fashion:              React.lazy(() => import('@/pages/store/fashion/FashionBlog')),
    electronics:          React.lazy(() => import('@/pages/store/electronics/ElectronicsBlog')),
    jewelry:              React.lazy(() => import('@/pages/store/jewelry/JewelryBlog')),
    watches:              React.lazy(() => import('@/pages/store/watches/WatchesBlog')),
    'furniture-interior': React.lazy(() => import('@/pages/store/furniture-interior/FurnitureBlog')),
    'cars-automotive':    React.lazy(() => import('@/pages/store/cars-automotive/CarsBlog')),
    'baby-kids':          React.lazy(() => import('@/pages/store/baby-kids/BabyKidsBlog')),
    'perfume-fragrances': React.lazy(() => import('@/pages/store/perfume-fragrances/PerfumeBlog')),
};

export default function BlogIndex({
    posts = [],
    categories = [],
    store = {},
    storeContent,
    theme = 'default',
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    customPages = [],
}: BlogIndexProps) {
    const actualTheme = store?.theme || theme;
    const ThemeBlogPage = ThemeIndexComponents[actualTheme] ?? null;

    if (ThemeBlogPage) {
        return (
            <React.Suspense fallback={null}>
                <ThemeBlogPage
                    posts={posts}
                    store={store}
                    storeContent={storeContent}
                    cartCount={cartCount}
                    wishlistCount={wishlistCount}
                    isLoggedIn={isLoggedIn}
                    customPages={customPages}
                    categories={categories}
                />
            </React.Suspense>
        );
    }

    // Format date to readable format
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <>
            <Head title={`Blog - ${store.name}`} />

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
                {/* Breadcrumb */}
                <div className="border-b border-gray-100 bg-gray-50 py-4">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center text-[10px] font-bold tracking-widest uppercase">
                            <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 transition-colors hover:text-gray-900">
                                Home
                            </Link>
                            <ChevronRight className="mx-2 h-3 w-3 text-gray-300" />
                            <span className="text-gray-900">Blogs</span>
                        </div>
                    </div>
                </div>

                {/* Page Header */}
                <div className="border-b border-gray-200 bg-white">
                    <div className="container mx-auto px-4 py-12 sm:px-6 md:py-16 lg:px-8">
                        <span className="mb-3 block text-[10px] font-bold tracking-widest text-gray-400 uppercase">Insights</span>
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">Our Blog</h1>
                        <p className="mt-2 text-sm text-gray-500">Latest news, tips, and insights from our team</p>
                    </div>
                </div>

                {/* Content */}
                <div className="bg-white py-12">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                            {/* Main Content */}
                            <div className="lg:col-span-2">
                                <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                                    {posts.map((post) => (
                                        <article
                                            key={post.id}
                                            className="overflow-hidden border border-gray-200 bg-white transition-colors hover:border-gray-400"
                                        >
                                            {/* Featured Image */}
                                            <Link
                                                href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                                                className="block aspect-video overflow-hidden"
                                            >
                                                <img
                                                    src={
                                                        post.featured_image
                                                            ? getImageUrl(post.featured_image)
                                                            : `https://placehold.co/800x450?text=${encodeURIComponent(post.title)}`
                                                    }
                                                    alt={post.title}
                                                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src =
                                                            `https://placehold.co/800x450?text=${encodeURIComponent(post.title)}`;
                                                    }}
                                                />
                                            </Link>

                                            {/* Content */}
                                            <div className="p-6">
                                                {/* Category */}
                                                {post.category && (
                                                    <span className="mb-2 inline-block text-[10px] font-bold tracking-widest text-gray-400 uppercase">
                                                        {post.category.name}
                                                    </span>
                                                )}

                                                {/* Title */}
                                                <h3 className="mb-3 line-clamp-2 text-xl font-bold">
                                                    <Link
                                                        href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                                                        className="transition-colors hover:text-gray-600"
                                                    >
                                                        {post.title}
                                                    </Link>
                                                </h3>

                                                {/* Excerpt */}
                                                <p className="mb-4 line-clamp-2 text-gray-600">{post.excerpt}</p>

                                                {/* Meta */}
                                                <div className="mb-4 flex items-center text-sm text-gray-500">
                                                    <div className="mr-4 flex items-center">
                                                        <Calendar className="mr-1 h-4 w-4" />
                                                        <span>{formatDate(post.published_at)}</span>
                                                    </div>

                                                    {post.author && (
                                                        <div className="flex items-center">
                                                            <User className="mr-1 h-4 w-4" />
                                                            <span>{post.author.name}</span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Read More Link */}
                                                <Link
                                                    href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                                                    className="inline-flex items-center text-xs font-bold tracking-widest text-gray-400 uppercase transition-colors hover:text-gray-900"
                                                >
                                                    Read More
                                                    <ChevronRight className="ml-1 h-4 w-4" />
                                                </Link>
                                            </div>
                                        </article>
                                    ))}
                                </div>

                                {/* Empty State */}
                                {posts.length === 0 && (
                                    <div className="border border-gray-200 p-8 text-center">
                                        <h3 className="mb-2 text-xl font-medium text-gray-700">No posts found</h3>
                                        <p className="text-gray-500">Check back later for new content.</p>
                                    </div>
                                )}
                            </div>

                            {/* Sidebar */}
                            <div>
                                {/* Search */}
                                <div className="mb-8 overflow-hidden border border-gray-200">
                                    <div className="p-6">
                                        <h3 className="mb-4 text-xs font-bold tracking-widest text-gray-400 uppercase">Search</h3>
                                        <form
                                            onSubmit={(e) => {
                                                e.preventDefault();
                                                const search = new FormData(e.currentTarget).get('search') as string;
                                                if (search) {
                                                    router.get(generateStoreUrl('store.blog', store), { search });
                                                } else {
                                                    router.get(generateStoreUrl('store.blog', store));
                                                }
                                            }}
                                            className="relative"
                                        >
                                            <input
                                                type="text"
                                                name="search"
                                                defaultValue={
                                                    typeof window !== 'undefined'
                                                        ? new URLSearchParams(window.location.search).get('search') || ''
                                                        : ''
                                                }
                                                placeholder="Search articles..."
                                                className="w-full border border-gray-200 bg-transparent px-4 py-2 pl-10 focus:border-gray-900 focus:ring-0 focus:ring-offset-0 focus:outline-none"
                                            />
                                            <button
                                                type="submit"
                                                className="absolute top-1/2 left-3 flex -translate-y-1/2 transform items-center justify-center border-none !bg-transparent p-0 text-gray-400 shadow-none transition-colors outline-none hover:text-gray-900 focus:ring-0 focus:outline-none"
                                            >
                                                <Search className="h-4 w-4" />
                                            </button>
                                        </form>
                                    </div>
                                </div>

                                {/* Categories */}
                                <div className="mb-8 overflow-hidden border border-gray-200">
                                    <div className="p-6">
                                        <h3 className="mb-4 text-xs font-bold tracking-widest text-gray-400 uppercase">Categories</h3>
                                        <ul className="space-y-2">
                                            {categories.map((category) => {
                                                const currentCategory =
                                                    typeof window !== 'undefined'
                                                        ? new URLSearchParams(window.location.search).get('category')
                                                        : null;
                                                const isActive = currentCategory === String(category.id);

                                                return (
                                                    <li key={category.id}>
                                                        <Link
                                                            href={generateStoreUrl('store.blog', store, { category: category.id })}
                                                            className={`flex items-center justify-between px-3 py-2 transition-colors ${isActive ? 'border-l-2 border-gray-900 bg-gray-100 font-bold' : 'hover:bg-gray-50'}`}
                                                            preserveScroll
                                                        >
                                                            <span
                                                                className={`text-sm transition-colors ${isActive ? 'text-gray-900' : 'text-gray-700 hover:text-gray-900'}`}
                                                            >
                                                                {category.name}
                                                            </span>
                                                            <span
                                                                className={`px-2 py-1 text-xs ${isActive ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'}`}
                                                            >
                                                                {category.posts_count}
                                                            </span>
                                                        </Link>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                </div>

                                {/* Subscribe */}
                                <NewsletterSubscribe />
                            </div>
                        </div>
                    </div>
                </div>
            </StoreLayout>
        </>
    );
}
