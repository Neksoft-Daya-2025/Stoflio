import StoreLayout from '@/layouts/StoreLayout';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, ChevronRight, User } from 'lucide-react';

interface BlogPost {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    featured_image?: string;
    published_at: string;
    author: {
        id: number;
        name: string;
    };
    category?: {
        id: number;
        name: string;
    };
}

interface BlogCategory {
    id: number;
    name: string;
    posts_count?: number;
}

interface FashionBlogProps {
    posts: BlogPost[];
    categories?: BlogCategory[];
    store: {
        id?: number;
        name?: string;
        logo?: string | null;
        theme?: string;
        [key: string]: unknown;
    };
    storeContent?: Record<string, unknown>;
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
    customPages?: Array<{
        id: number;
        name: string;
        href: string;
    }>;
}

const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

const getCurrentParam = (key: string) => (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get(key) || '' : '');

export default function FashionBlog({
    posts = [],
    categories = [],
    store = {},
    storeContent,
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    customPages = [],
}: FashionBlogProps) {
    const currentCategory = getCurrentParam('category');

    return (
        <>
            <Head title={`Style Journal - ${store.name || 'Store'}`} />

            <StoreLayout
                storeName={store.name}
                logo={store.logo}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                isLoggedIn={isLoggedIn}
                customPages={customPages.length > 0 ? customPages : undefined}
                storeContent={storeContent}
                storeId={store.id}
                theme={store.theme}
            >
                <main className="min-h-screen bg-[#FCFAF8]">
                    <section className="border-b border-[#F1E8EB] bg-[#FCFAF8] py-4">
                        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                            <nav className="flex flex-wrap items-center text-sm font-light">
                                <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 transition-colors hover:text-[#9A3B52]">
                                    Home
                                </Link>
                                <ChevronRight className="mx-3 h-3.5 w-3.5 text-[#D8C6CD]" />
                                <span className="text-[#4A2A33]">Blogs</span>
                            </nav>
                        </div>
                    </section>

                    <section className="py-12 lg:py-20">
                        <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
                                <div>
                                    <div className="mb-8 flex flex-col justify-between gap-3 border-b border-[#F1E8EB] pb-5 sm:flex-row sm:items-end">
                                        <div>
                                            <p className="mb-2 text-xs font-medium text-[#9A3B52]">Latest Reads</p>
                                            <h2 className="text-3xl font-light tracking-tight text-[#4A2A33]">More from the Journal</h2>
                                        </div>
                                        <p className="text-sm font-light text-gray-500">{posts.length} articles</p>
                                    </div>

                                    {posts.length > 0 ? (
                                        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                                            {posts.map((post) => (
                                                <article
                                                    key={post.id}
                                                    className="group overflow-hidden rounded-[2rem] border border-[#F1E8EB] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-900/5"
                                                >
                                                    <Link
                                                        href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                                                        className="block aspect-[4/3] overflow-hidden bg-[#FCFAF8]"
                                                    >
                                                        <img
                                                            src={getImageUrl(post.featured_image)}
                                                            alt={post.title}
                                                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                                            onError={(event) => {
                                                                (event.target as HTMLImageElement).src =
                                                                    `https://placehold.co/600x450/fcfaf8/9A3B52?text=${encodeURIComponent(post.title)}`;
                                                            }}
                                                        />
                                                    </Link>

                                                    <div className="p-6">
                                                        <div className="mb-4 flex flex-wrap items-center gap-3 text-xs font-medium">
                                                            {post.category && <span className="text-[#9A3B52]">{post.category.name}</span>}
                                                            <span className="text-gray-400">{formatDate(post.published_at)}</span>
                                                        </div>
                                                        <h3 className="mb-3 text-2xl leading-snug font-light tracking-tight text-[#4A2A33]">
                                                            <Link
                                                                href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                                                                className="transition-colors hover:text-[#9A3B52]"
                                                            >
                                                                {post.title}
                                                            </Link>
                                                        </h3>
                                                        <p className="mb-6 line-clamp-3 text-sm leading-relaxed font-light text-gray-500">
                                                            {post.excerpt}
                                                        </p>
                                                        <div className="flex items-center justify-between gap-4">
                                                            <span className="inline-flex items-center gap-2 text-sm text-gray-500">
                                                                <User className="h-4 w-4 text-[#9A3B52]" />
                                                                {post.author.name}
                                                            </span>
                                                            <Link
                                                                href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                                                                className="inline-flex items-center gap-2 text-sm font-medium text-[#9A3B52] transition-colors hover:text-[#7D2E41]"
                                                            >
                                                                Read
                                                                <ArrowRight className="h-4 w-4" />
                                                            </Link>
                                                        </div>
                                                    </div>
                                                </article>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="rounded-[2.5rem] border border-[#F1E8EB] bg-white px-6 py-24 text-center shadow-sm">
                                            <p className="mb-3 text-xs font-medium text-[#9A3B52]">Style Journal</p>
                                            <h2 className="mb-4 text-3xl font-light tracking-tight text-[#4A2A33]">No articles found</h2>
                                            <p className="mx-auto max-w-xl text-gray-500">
                                                Try a different search or category, or check back soon for new fashion inspiration.
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
                                    <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-sm">
                                        <h3 className="mb-4 text-xs font-medium text-[#9A3B52]">Search</h3>
                                        <form
                                            className="relative"
                                            onSubmit={(event) => {
                                                event.preventDefault();
                                                const search = new FormData(event.currentTarget).get('search') as string;

                                                if (search) {
                                                    router.get(generateStoreUrl('store.blog', store), { search });
                                                } else {
                                                    router.get(generateStoreUrl('store.blog', store));
                                                }
                                            }}
                                        >
                                            <input
                                                type="text"
                                                name="search"
                                                defaultValue={getCurrentParam('search')}
                                                placeholder="Search articles and press enter..."
                                                className="w-full rounded-full border border-[#E8DDE1] bg-[#FCFAF8] px-5 py-3 font-light text-[#4A2A33] placeholder:text-gray-400 focus:border-[#9A3B52] focus:outline-none"
                                            />
                                        </form>
                                    </div>

                                    <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-sm">
                                        <h3 className="mb-4 text-xs font-medium text-[#9A3B52]">Categories</h3>
                                        <div className="space-y-2">
                                            <Link
                                                href={generateStoreUrl('store.blog', store)}
                                                className={`flex items-center justify-between rounded-full px-4 py-3 text-sm transition-colors ${
                                                    !currentCategory
                                                        ? 'bg-[#9A3B52] text-white'
                                                        : 'bg-[#FCFAF8] text-[#4A2A33] hover:bg-[#F4EAEF] hover:text-[#9A3B52]'
                                                }`}
                                                preserveScroll
                                            >
                                                <span>All Articles</span>
                                                <span>{posts.length}</span>
                                            </Link>
                                            {categories.map((category) => {
                                                const isActive = currentCategory === String(category.id);

                                                return (
                                                    <Link
                                                        key={category.id}
                                                        href={generateStoreUrl('store.blog', store, { category: category.id })}
                                                        className={`flex items-center justify-between rounded-full px-4 py-3 text-sm transition-colors ${
                                                            isActive
                                                                ? 'bg-[#9A3B52] text-white'
                                                                : 'bg-[#FCFAF8] text-[#4A2A33] hover:bg-[#F4EAEF] hover:text-[#9A3B52]'
                                                        }`}
                                                        preserveScroll
                                                    >
                                                        <span>{category.name}</span>
                                                        <span>{category.posts_count ?? 0}</span>
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </aside>
                            </div>
                        </div>
                    </section>
                </main>
            </StoreLayout>
        </>
    );
}
