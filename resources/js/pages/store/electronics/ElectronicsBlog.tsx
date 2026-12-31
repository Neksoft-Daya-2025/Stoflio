import StoreLayout from '@/layouts/StoreLayout';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, Calendar, Search } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

interface BlogCategory {
    id: number;
    name: string;
    posts_count?: number;
}

interface BlogPost {
    id: number;
    title: string;
    excerpt?: string;
    slug: string;
    featured_image?: string;
    published_at?: string;
    created_at?: string;
    author?: {
        name: string;
    };
    category?: BlogCategory;
}

interface StoreData {
    id?: number;
    name?: string;
    logo?: string | null;
    theme?: string;
    slug?: string;
    [key: string]: unknown;
}

interface ElectronicsBlogProps {
    store: StoreData;
    storeContent?: Record<string, unknown>;
    posts?: BlogPost[];
    categories?: BlogCategory[];
    currentCategory?: string | number | null;
    search?: string | null;
    customPages?: Array<{
        id: number;
        name: string;
        href: string;
    }>;
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
}

const getCategoryPostCount = (categories: BlogCategory[], selectedCategory?: BlogCategory) => {
    if (selectedCategory) {
        return selectedCategory.posts_count ?? 0;
    }

    return categories.reduce((total, category) => total + (category.posts_count ?? 0), 0);
};

const formatDate = (dateString?: string) => {
    if (!dateString) {
        return 'Recently published';
    }

    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

export default function ElectronicsBlog({
    store = {},
    storeContent,
    posts = [],
    categories = [],
    currentCategory = '',
    search = '',
    customPages = [],
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
}: ElectronicsBlogProps) {
    const [searchTerm, setSearchTerm] = useState(search || '');
    const primaryColor = storeContent?.theme_colors?.primary || '#3A86FF';

    const activeCategory = currentCategory ? String(currentCategory) : '';
    const recentPosts = useMemo(() => posts.slice(0, 4), [posts]);
    const visibleCategories = categories.slice(0, 5);
    const selectedCategory = categories.find((category) => String(category.id) === activeCategory);
    const categoryPostCount = getCategoryPostCount(categories, selectedCategory);

    const submitSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const filters: Record<string, string> = {};

        if (searchTerm.trim()) {
            filters.search = searchTerm.trim();
        }

        if (activeCategory) {
            filters.category = activeCategory;
        }

        router.get(generateStoreUrl('store.blog', store), filters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const clearFilters = () => {
        setSearchTerm('');
        router.get(
            generateStoreUrl('store.blog', store),
            {},
            {
                preserveScroll: true,
                preserveState: true,
            },
        );
    };

    return (
        <>
            <Head title={`Tech Journal - ${store.name || 'Store'}`} />

            <StoreLayout
                storeName={store.name}
                logo={store.logo || undefined}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                isLoggedIn={isLoggedIn}
                customPages={customPages}
                storeContent={storeContent}
                storeId={store.id}
                theme={store.theme}
            >
                <main 
                    className="min-h-screen bg-white"
                    style={{ 
                        '--primary': primaryColor,
                        '--primary-light': `${primaryColor}1a`
                    } as React.CSSProperties}
                >
                    <div className="border-b border-slate-200 bg-slate-50 py-4">
                        <div className="container mx-auto px-4">
                            <div className="flex flex-wrap items-center gap-2 text-sm">
                                <Link
                                    href={generateStoreUrl('store.home', store)}
                                    className="font-medium text-slate-500 transition-colors hover:text-[var(--primary)]"
                                >
                                    Home
                                </Link>
                                <span className="text-slate-300">/</span>
                                <span className="font-semibold text-slate-900">Blogs</span>
                            </div>
                        </div>
                    </div>

                    <section className="border-b border-slate-100 bg-slate-50 py-10 md:py-12">
                        <div className="container mx-auto px-4">
                            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                                <div className="max-w-2xl">
                                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Tech Journal</h1>
                                    <p className="mt-3 text-sm leading-6 text-slate-500 md:text-base">
                                        Product guides, comparison notes, and smart buying ideas for better connected shopping.
                                    </p>
                                </div>
                                <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
                                    <div className="border-l border-slate-200 pl-4">
                                        <span className="block text-xs font-medium text-slate-500">Category Posts</span>
                                        <span className="mt-1 block text-xl font-bold text-slate-900">{categoryPostCount}</span>
                                    </div>
                                    <div className="border-l border-slate-200 pl-4">
                                        <span className="block text-xs font-medium text-slate-500">Categories</span>
                                        <span className="mt-1 block text-xl font-bold text-slate-900">{visibleCategories.length}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="py-12 lg:py-16">
                        <div className="container mx-auto px-4">
                            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
                                <div>
                                    <div className="mb-6 flex flex-col justify-between gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
                                        <div>
                                            <p className="text-xs font-semibold text-[var(--primary)]">
                                                {selectedCategory ? selectedCategory.name : 'Latest Articles'}
                                            </p>
                                            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Buying guides and updates</h2>
                                        </div>
                                        {(searchTerm || activeCategory) && (
                                            <button
                                                type="button"
                                                onClick={clearFilters}
                                                className="inline-flex items-center justify-center rounded border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)]"
                                            >
                                                Clear filters
                                            </button>
                                        )}
                                    </div>

                                    {posts.length > 0 ? (
                                        <div className="space-y-5">
                                            {posts.map((post) => (
                                                <article
                                                    key={post.id}
                                                    className="group overflow-hidden rounded-lg border border-slate-200 bg-white transition-all duration-300 hover:border-[var(--primary)] hover:shadow-xl hover:shadow-slate-200/70"
                                                >
                                                    <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] xl:grid-cols-[320px_1fr]">
                                                        <Link
                                                            href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                                                            className="block bg-slate-50"
                                                        >
                                                            <div className="aspect-[16/10] h-full min-h-52 overflow-hidden md:aspect-auto">
                                                                <img
                                                                    src={
                                                                        post.featured_image
                                                                            ? getImageUrl(post.featured_image)
                                                                            : `https://placehold.co/900x560/f8fafc/2563eb?text=${encodeURIComponent(post.title)}`
                                                                    }
                                                                    alt={post.title}
                                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                                                    onError={(event) => {
                                                                        (event.target as HTMLImageElement).src =
                                                                            `https://placehold.co/900x560/f8fafc/2563eb?text=${encodeURIComponent(post.title)}`;
                                                                    }}
                                                                />
                                                            </div>
                                                        </Link>

                                                        <div className="flex min-h-full flex-col justify-between p-5 sm:p-6">
                                                            <div>
                                                                <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                                                                    {post.category && (
                                                                        <span className="rounded border bg-[var(--primary-light)] px-2.5 py-1 font-semibold text-[var(--primary)]" style={{ borderColor: primaryColor }}>
                                                                            {post.category.name}
                                                                        </span>
                                                                    )}
                                                                    <span className="inline-flex items-center gap-1.5">
                                                                        <Calendar className="h-3.5 w-3.5" />
                                                                        {formatDate(post.published_at || post.created_at)}
                                                                    </span>
                                                                </div>

                                                                <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}>
                                                                    <h3 className="line-clamp-2 text-xl font-bold tracking-tight text-slate-900 transition-colors group-hover:text-[var(--primary)] md:text-2xl">
                                                                        {post.title}
                                                                    </h3>
                                                                </Link>

                                                                {post.excerpt && (
                                                                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500 md:line-clamp-3">
                                                                        {post.excerpt}
                                                                    </p>
                                                                )}
                                                            </div>

                                                            <Link
                                                                href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                                                                className="mt-5 inline-flex w-fit items-center gap-2 rounded bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90"
                                                            >
                                                                Read article
                                                                <ArrowRight className="h-4 w-4" />
                                                            </Link>
                                                        </div>
                                                    </div>
                                                </article>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="rounded-lg border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                                            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded bg-[var(--primary-light)] text-[var(--primary)]">
                                                <Search className="h-7 w-7" />
                                            </div>
                                            <h3 className="text-2xl font-bold text-slate-900">No articles found</h3>
                                            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
                                                Try a different keyword or browse all topics to find more electronics articles.
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
                                    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                                        <h3 className="mb-4 text-lg font-bold text-slate-900">Search articles</h3>
                                        <form onSubmit={submitSearch} className="relative">
                                            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <input
                                                type="search"
                                                value={searchTerm}
                                                onChange={(event) => setSearchTerm(event.target.value)}
                                                placeholder="Search guides and reviews"
                                                className="w-full rounded border border-slate-200 bg-slate-50 py-3 pr-4 pl-11 text-sm text-slate-700 transition-colors placeholder:text-slate-400 focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:outline-none"
                                            />
                                        </form>
                                    </div>

                                    {categories.length > 0 && (
                                        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                                            <h3 className="mb-4 text-lg font-bold text-slate-900">Categories</h3>
                                            <div className="space-y-2">
                                                <Link
                                                    href={generateStoreUrl('store.blog', store, searchTerm ? { search: searchTerm } : {})}
                                                    className={`flex items-center justify-between rounded border px-3 py-2.5 text-sm transition-colors ${
                                                            !activeCategory
                                                                ? 'bg-[var(--primary-light)] text-[var(--primary)] border-[var(--primary)]'
                                                                : 'border-transparent text-slate-600 hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)]'
                                                    }`}
                                                >
                                                    <span className="font-semibold">All Topics</span>
                                                    <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500">
                                                        {posts.length}
                                                    </span>
                                                </Link>

                                                {visibleCategories.map((category) => (
                                                    <Link
                                                        key={category.id}
                                                        href={generateStoreUrl(
                                                            'store.blog',
                                                            store,
                                                            searchTerm ? { category: category.id, search: searchTerm } : { category: category.id },
                                                        )}
                                                        className={`flex items-center justify-between rounded border px-3 py-2.5 text-sm transition-colors ${
                                                            String(category.id) === activeCategory
                                                                ? 'bg-[var(--primary-light)] text-[var(--primary)] border-[var(--primary)]'
                                                                : 'border-transparent text-slate-600 hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)]'
                                                        }`}
                                                    >
                                                        <span className="font-semibold">{category.name}</span>
                                                        <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500">
                                                            {category.posts_count ?? 0}
                                                        </span>
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {recentPosts.length > 0 && (
                                        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                                            <h3 className="mb-4 text-lg font-bold text-slate-900">Recent reads</h3>
                                            <div className="space-y-4">
                                                {recentPosts.map((post) => (
                                                    <Link
                                                        key={post.id}
                                                        href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                                                        className="group grid grid-cols-[72px_1fr] gap-4"
                                                    >
                                                        <div className="aspect-square overflow-hidden rounded bg-slate-50">
                                                            <img
                                                                src={
                                                                    post.featured_image
                                                                        ? getImageUrl(post.featured_image)
                                                                        : `https://placehold.co/200x200/f8fafc/2563eb?text=${encodeURIComponent(post.title)}`
                                                                }
                                                                alt={post.title}
                                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                                onError={(event) => {
                                                                    (event.target as HTMLImageElement).src =
                                                                        `https://placehold.co/200x200/f8fafc/2563eb?text=${encodeURIComponent(post.title)}`;
                                                                }}
                                                            />
                                                        </div>
                                                        <div>
                                                            <p className="mb-1 text-xs text-slate-500">
                                                                {formatDate(post.published_at || post.created_at)}
                                                            </p>
                                                            <h4 className="line-clamp-2 text-sm leading-snug font-semibold text-slate-900 transition-colors group-hover:text-[var(--primary)]">
                                                                {post.title}
                                                            </h4>
                                                        </div>
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </aside>
                            </div>
                        </div>
                    </section>
                </main>
            </StoreLayout>
        </>
    );
}
