import StoreLayout from '@/layouts/StoreLayout';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';

interface BlogCategory {
    id: number;
    name: string;
    posts_count?: number;
}

interface BlogPost {
    id: number;
    title: string;
    content?: string;
    excerpt?: string;
    slug: string;
    featured_image?: string;
    published_at?: string;
    created_at?: string;
    author?: {
        name: string;
        avatar?: string;
    };
    category?: BlogCategory;
    meta_title?: string;
    meta_description?: string;
    focus_keyword?: string;
    index_in_search?: boolean;
}

interface StoreData {
    id?: number;
    name?: string;
    logo?: string | null;
    theme?: string;
    slug?: string;
    [key: string]: unknown;
}

interface ElectronicsBlogPostProps {
    store: StoreData;
    storeContent?: Record<string, unknown>;
    post: BlogPost;
    relatedPosts?: BlogPost[];
    recentPosts?: BlogPost[];
    categories?: BlogCategory[];
    customPages?: Array<{
        id: number;
        name: string;
        href: string;
    }>;
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
}

const formatDate = (dateString?: string) => {
    if (!dateString) {
        return 'Recently published';
    }

    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
};

export default function ElectronicsBlogPost({
    store = {},
    storeContent,
    post,
    relatedPosts = [],
    recentPosts = [],
    categories = [],
    customPages = [],
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
}: ElectronicsBlogPostProps) {
    const sidebarPosts = recentPosts.length > 0 ? recentPosts : relatedPosts;
    const visibleCategories = categories.slice(0, 5);
    const pageTitle = post?.meta_title || post?.title || 'Blog Post';
    const publishedDate = formatDate(post?.published_at || post?.created_at);
    const primaryColor = storeContent?.theme_colors?.primary || '#3A86FF';

    return (
        <>
            <Head>
                <title>{`${pageTitle} - ${store.name || 'Store'}`}</title>
                {post?.meta_description && <meta name="description" content={post.meta_description} />}
                {post?.focus_keyword && <meta name="keywords" content={post.focus_keyword} />}
                {post?.featured_image && <meta property="og:image" content={getImageUrl(post.featured_image)} />}
                {post?.featured_image && <meta name="twitter:image" content={getImageUrl(post.featured_image)} />}
                {post?.index_in_search === false && <meta name="robots" content="noindex,nofollow" />}
            </Head>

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
                            <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
                                <Link href={generateStoreUrl('store.home', store)} className="shrink-0 font-medium text-slate-500 transition-colors hover:text-[var(--primary)]">Home</Link>
                                <span className="text-slate-300">/</span>
                                <Link href={generateStoreUrl('store.blog', store)} className="shrink-0 font-medium text-slate-500 transition-colors hover:text-[var(--primary)]">Blogs</Link>
                                {post?.category && (
                                    <>
                                        <span className="text-slate-300">/</span>
                                        <Link href={generateStoreUrl('store.blog', store, { category: post.category.id })} className="shrink-0 font-medium text-slate-500 transition-colors hover:text-[var(--primary)]">{post.category.name}</Link>
                                    </>
                                )}
                                <span className="text-slate-300">/</span>
                                <span className="min-w-0 truncate font-semibold text-slate-900">{post?.title || 'Blog Post'}</span>
                            </div>
                        </div>
                    </div>

                    <section className="border-b border-slate-100 bg-slate-50 py-10 md:py-12">
                        <div className="container mx-auto px-4">
                            <div className="max-w-5xl">
                                <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">{post?.title || 'Blog Post'}</h1>
                                {post?.excerpt && <p className="mt-3 text-sm leading-6 text-slate-500 md:text-base">{post.excerpt}</p>}
                            </div>
                        </div>
                    </section>

                    <section className="py-12 lg:py-16">
                        <div className="container mx-auto px-4">
                            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
                                <div className="min-w-0 space-y-6">
                                    <div className="grid gap-4 border border-slate-200 bg-slate-50 p-5 sm:grid-cols-[1fr_auto] sm:items-center">
                                        <div className="grid gap-4 sm:grid-cols-3">
                                            <div className="border-l border-[var(--primary)] pl-4">
                                                <span className="block text-xs font-medium text-slate-500">Author</span>
                                                <span className="mt-1 block font-bold text-slate-900">{post?.author?.name || 'Store Team'}</span>
                                            </div>
                                            <div className="border-l border-slate-200 pl-4">
                                                <span className="block text-xs font-medium text-slate-500">Published</span>
                                                <span className="mt-1 block font-bold text-slate-900">{publishedDate}</span>
                                            </div>
                                            <div className="border-l border-slate-200 pl-4">
                                                <span className="block text-xs font-medium text-slate-500">Topic</span>
                                                <span className="mt-1 block font-bold text-slate-900">{post?.category?.name || 'Electronics'}</span>
                                            </div>
                                        </div>

                                        <Link
                                            href={generateStoreUrl('store.blog', store)}
                                            className="inline-flex items-center justify-center gap-2 rounded bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90"
                                        >
                                            More articles
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </div>

                                    {post?.featured_image && (
                                        <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                                            <img
                                                src={getImageUrl(post.featured_image)}
                                                alt={post.title}
                                                className="max-h-[520px] w-full object-cover"
                                                onError={(event) => {
                                                    (event.target as HTMLImageElement).src =
                                                        `https://placehold.co/1200x680/f8fafc/2563eb?text=${encodeURIComponent(post.title)}`;
                                                }}
                                            />
                                        </div>
                                    )}

                                    <article className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
                                        <div
                                            className="prose prose-slate prose-lg prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-slate-900 prose-a:text-[var(--primary)] prose-strong:text-slate-900 prose-img:rounded-lg max-w-none"
                                            dangerouslySetInnerHTML={{ __html: post?.content || '' }}
                                        />
                                    </article>
                                </div>

                                <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
                                    {sidebarPosts.length > 0 && (
                                        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                                            <h3 className="mb-4 text-lg font-bold text-slate-900">Recent reads</h3>
                                            <div className="space-y-4">
                                                {sidebarPosts.slice(0, 4).map((sidebarPost) => (
                                                    <Link
                                                        key={sidebarPost.id}
                                                        href={generateStoreUrl('store.blog.show', store, { slug: sidebarPost.slug })}
                                                        className="group grid grid-cols-[72px_1fr] gap-4"
                                                    >
                                                        <div className="aspect-square overflow-hidden rounded bg-slate-50">
                                                            <img
                                                                src={
                                                                    sidebarPost.featured_image
                                                                        ? getImageUrl(sidebarPost.featured_image)
                                                                        : `https://placehold.co/200x200/f8fafc/2563eb?text=${encodeURIComponent(sidebarPost.title)}`
                                                                }
                                                                alt={sidebarPost.title}
                                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                                onError={(event) => {
                                                                    (event.target as HTMLImageElement).src =
                                                                        `https://placehold.co/200x200/f8fafc/2563eb?text=${encodeURIComponent(sidebarPost.title)}`;
                                                                }}
                                                            />
                                                        </div>
                                                        <div>
                                                            <p className="mb-1 text-xs text-slate-500">
                                                                {formatDate(sidebarPost.published_at || sidebarPost.created_at)}
                                                            </p>
                                                            <h4 className="line-clamp-2 text-sm leading-snug font-semibold text-slate-900 transition-colors group-hover:text-[var(--primary)]">
                                                                {sidebarPost.title}
                                                            </h4>
                                                        </div>
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {visibleCategories.length > 0 && (
                                        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                                            <h3 className="mb-4 text-lg font-bold text-slate-900">Browse topics</h3>
                                            <div className="space-y-2">
                                                {visibleCategories.map((category) => (
                                                    <Link
                                                        key={category.id}
                                                        href={generateStoreUrl('store.blog', store, { category: category.id })}
                                                        className="flex items-center justify-between rounded border border-transparent px-3 py-2.5 text-sm text-slate-600 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)]"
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
                                </aside>
                            </div>
                        </div>
                    </section>
                </main>
            </StoreLayout>
        </>
    );
}
