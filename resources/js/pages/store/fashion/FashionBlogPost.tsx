import StoreLayout from '@/layouts/StoreLayout';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Calendar, ChevronRight } from 'lucide-react';

interface BlogPost {
    id: number;
    title: string;
    slug: string;
    content?: string;
    excerpt?: string;
    featured_image?: string;
    published_at: string;
    author: {
        id?: number;
        name: string;
    };
    category?: {
        id: number;
        name: string;
    };
    meta_title?: string;
    meta_description?: string;
    focus_keyword?: string;
    index_in_search?: boolean;
}

interface FashionBlogPostProps {
    post: BlogPost;
    relatedPosts?: BlogPost[];
    recentPosts?: BlogPost[];
    categories?: Array<{
        id: number;
        name: string;
    }>;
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

export default function FashionBlogPost({
    post,
    relatedPosts = [],
    recentPosts = [],
    categories = [],
    store = {},
    storeContent,
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    customPages = [],
}: FashionBlogPostProps) {
    if (!post) {
        return <div>Loading...</div>;
    }

    const sidebarPosts = recentPosts.length > 0 ? recentPosts.slice(0, 4) : relatedPosts.slice(0, 4);

    return (
        <>
            <Head>
                <title>{(post.meta_title || post.title || 'Blog Post') + ' - ' + (store.name || 'Store')}</title>
                {post.meta_description && <meta name="description" content={post.meta_description} />}
                {post.focus_keyword && <meta name="keywords" content={post.focus_keyword} />}
                {post.featured_image && <meta property="og:image" content={getImageUrl(post.featured_image)} />}
                {post.featured_image && <meta name="twitter:image" content={getImageUrl(post.featured_image)} />}
                {post.index_in_search === false && <meta name="robots" content="noindex,nofollow" />}
            </Head>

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
                            <nav className="flex min-w-0 flex-wrap items-center text-sm font-light">
                                <Link href={generateStoreUrl('store.home', store)} className="shrink-0 text-gray-400 transition-colors hover:text-[#9A3B52]">
                                    Home
                                </Link>
                                <ChevronRight className="mx-3 h-3.5 w-3.5 flex-shrink-0 text-[#D8C6CD]" />
                                <Link href={generateStoreUrl('store.blog', store)} className="shrink-0 text-gray-400 transition-colors hover:text-[#9A3B52]">Blogs</Link>
                                {post.category && (
                                    <>
                                        <ChevronRight className="mx-3 h-3.5 w-3.5 flex-shrink-0 text-[#D8C6CD]" />
                                        <Link href={generateStoreUrl('store.blog', store, { category: post.category.id })} className="shrink-0 text-gray-400 transition-colors hover:text-[#9A3B52]">
                                            {post.category.name}
                                        </Link>
                                    </>
                                )}
                                <ChevronRight className="mx-3 h-3.5 w-3.5 flex-shrink-0 text-[#D8C6CD]" />
                                <span className="min-w-0 truncate text-[#4A2A33]">{post.title}</span>
                            </nav>
                        </div>
                    </section>

                    <section className="bg-[#FCFAF8] py-10 lg:py-14">
                        <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                            <div className="mx-auto max-w-4xl text-center">
                                <h1 className="mb-5 text-4xl leading-tight font-light tracking-tight text-[#4A2A33] md:text-5xl">{post.title}</h1>

                                {post.excerpt && (
                                    <p className="mx-auto mb-7 max-w-3xl text-base leading-relaxed font-light text-gray-500 md:text-lg">
                                        {post.excerpt}
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>

                    <section className="pb-16 lg:pb-24">
                        <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
                                <div className="space-y-8">
                                    <div className="overflow-hidden rounded-[2rem] border border-[#F1E8EB] bg-white shadow-xl shadow-rose-900/5">
                                        <div className="aspect-[16/8] max-h-[520px] overflow-hidden bg-[#FCFAF8]">
                                            <img
                                                src={getImageUrl(post.featured_image)}
                                                alt={post.title}
                                                className="h-full w-full object-cover"
                                                onError={(event) => {
                                                    (event.target as HTMLImageElement).src =
                                                        `https://placehold.co/1200x700/fcfaf8/9A3B52?text=${encodeURIComponent(post.title)}`;
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <article className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-sm sm:p-10 lg:p-12">
                                        <div
                                            className="prose prose-lg prose-headings:font-light prose-headings:tracking-tight prose-headings:text-[#4A2A33] prose-a:text-[#9A3B52] prose-strong:text-[#4A2A33] prose-img:rounded-[1.5rem] max-w-none text-gray-700"
                                            dangerouslySetInnerHTML={{ __html: post.content || '' }}
                                        />

                                        <footer className="mt-12 border-t border-[#F1E8EB] pt-8">
                                            <div className="flex flex-col justify-between gap-5 rounded-[1.5rem] bg-[#FCFAF8] p-5 sm:flex-row sm:items-center">
                                                <div>
                                                    <p className="mb-1 text-xs font-medium text-[#9A3B52]">Published by</p>
                                                    <p className="text-lg font-light text-[#4A2A33]">{post.author.name}</p>
                                                    <p className="mt-1 inline-flex items-center gap-2 text-sm font-light text-gray-500">
                                                        <Calendar className="h-4 w-4 text-[#9A3B52]" />
                                                        {formatDate(post.published_at)}
                                                    </p>
                                                </div>
                                                <Link
                                                    href={generateStoreUrl('store.blog', store)}
                                                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E8DDE1] bg-white px-6 py-3 text-sm font-medium text-[#4A2A33] transition-colors hover:border-[#9A3B52] hover:bg-[#9A3B52] hover:text-white"
                                                >
                                                    Back to Journal
                                                    <ArrowRight className="h-4 w-4" />
                                                </Link>
                                            </div>
                                        </footer>
                                    </article>
                                </div>

                                <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
                                    {post.category && (
                                        <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-sm">
                                            <p className="mb-2 text-xs font-medium text-gray-400">Category</p>
                                            <h2 className="text-2xl font-light tracking-tight text-[#4A2A33]">{post.category.name}</h2>
                                        </div>
                                    )}

                                    {sidebarPosts.length > 0 && (
                                        <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-sm">
                                            <p className="mb-5 text-xs font-medium text-[#9A3B52]">More to Read</p>
                                            <div className="space-y-5">
                                                {sidebarPosts.map((sidebarPost) => (
                                                    <Link
                                                        key={sidebarPost.id}
                                                        href={generateStoreUrl('store.blog.show', store, { slug: sidebarPost.slug })}
                                                        className="group grid grid-cols-[82px_1fr] gap-4"
                                                    >
                                                        <div className="aspect-square overflow-hidden rounded-[1.25rem] bg-[#FCFAF8]">
                                                            <img
                                                                src={getImageUrl(sidebarPost.featured_image)}
                                                                alt={sidebarPost.title}
                                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                                onError={(event) => {
                                                                    (event.target as HTMLImageElement).src =
                                                                        `https://placehold.co/160x160/fcfaf8/9A3B52?text=${encodeURIComponent(sidebarPost.title)}`;
                                                                }}
                                                            />
                                                        </div>
                                                        <div>
                                                            <p className="mb-1 text-xs text-gray-400">{formatDate(sidebarPost.published_at)}</p>
                                                            <h3 className="line-clamp-2 text-sm leading-snug font-medium text-[#4A2A33] transition-colors group-hover:text-[#9A3B52]">
                                                                {sidebarPost.title}
                                                            </h3>
                                                        </div>
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {categories.length > 0 && (
                                        <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-sm">
                                            <p className="mb-5 text-xs font-medium text-[#9A3B52]">Browse Topics</p>
                                            <div className="flex flex-wrap gap-2">
                                                {categories.map((category) => (
                                                    <Link
                                                        key={category.id}
                                                        href={generateStoreUrl('store.blog', store, { category: category.id })}
                                                        className="rounded-full border border-[#E8DDE1] px-4 py-2 text-sm font-light text-[#4A2A33] transition-colors hover:border-[#9A3B52] hover:bg-[#9A3B52] hover:text-white"
                                                    >
                                                        {category.name}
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
