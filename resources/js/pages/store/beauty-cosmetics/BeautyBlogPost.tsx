import { Head, Link } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { getImageUrl } from '@/utils/image-helper';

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
    id?: number;
    name: string;
  };
  category?: BlogCategory;
  meta_title?: string;
  meta_description?: string;
  focus_keyword?: string;
  index_in_search?: boolean;
}

interface BeautyBlogPostProps {
  post: BlogPost;
  relatedPosts?: BlogPost[];
  recentPosts?: BlogPost[];
  categories?: BlogCategory[];
  store: any;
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

export default function BeautyBlogPost({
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
}: BeautyBlogPostProps) {
  const sidebarPosts = recentPosts.length > 0 ? recentPosts.slice(0, 4) : relatedPosts.slice(0, 4);
  const visibleCategories = categories.slice(0, 5);
  const pageTitle = post?.meta_title || post?.title || 'Beauty Journal';
  const publishedDate = formatDate(post?.published_at || post?.created_at);

  return (
    <>
      <Head>
        <title>{`${pageTitle} - ${store?.name || 'Store'}`}</title>
        {post?.meta_description && <meta name="description" content={post.meta_description} />}
        {post?.focus_keyword && <meta name="keywords" content={post.focus_keyword} />}
        {post?.featured_image && <meta property="og:image" content={getImageUrl(post.featured_image)} />}
        {post?.featured_image && <meta name="twitter:image" content={getImageUrl(post.featured_image)} />}
        {post?.index_in_search === false && <meta name="robots" content="noindex,nofollow" />}
      </Head>

      <StoreLayout
        storeName={store?.name || 'Store'}
        logo={store?.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages.length > 0 ? customPages : undefined}
        storeContent={storeContent}
        storeId={store?.id}
        theme={store?.theme}
      >
        <main className="min-h-screen bg-white" style={{ '--primary': storeContent?.theme_colors?.primary || '#EF7B8E', '--primary-light': `${storeContent?.theme_colors?.primary || '#EF7B8E'}1a` } as React.CSSProperties}>
          <div className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-4">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
                <Link href={generateStoreUrl('store.home', store)} className="font-medium text-gray-500 transition-colors hover:text-[var(--primary)]">
                  Home
                </Link>
                <span className="text-[var(--primary-light)]">/</span>
                <Link href={generateStoreUrl('store.blog', store)} className="shrink-0 font-medium text-gray-500 transition-colors hover:text-[var(--primary)]">Blogs</Link>
                <span className="text-[var(--primary-light)]">/</span>
                <Link href={generateStoreUrl('store.blog', store, { category: post.category.id })} className="shrink-0 font-medium text-gray-500 transition-colors hover:text-[var(--primary)]">{post.category.name}</Link>
                <span className="text-[var(--primary-light)]">/</span>
                <span className="min-w-0 truncate font-semibold text-gray-900">{post?.title || 'Blog Post'}</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-5 lg:py-6">
            <div className="container mx-auto px-4 lg:px-8">
              <h1 className="max-w-5xl font-serif text-4xl leading-tight text-gray-900 md:text-5xl">{post?.title || 'Blog Post'}</h1>
            </div>
          </section>

          <section className="py-14 lg:py-20">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
                <div className="min-w-0">
                  <div className="mb-8">
                    {post?.featured_image && (
                      <div className="overflow-hidden rounded-2xl border border-[var(--primary-light)] bg-stone-50 p-3">
                        <div className="aspect-[16/9] overflow-hidden rounded-xl">
                          <img
                            src={getImageUrl(post.featured_image)}
                            alt={post?.title || 'Blog Post'}
                            className="h-full w-full object-cover"
                            onError={(event) => {
                              (event.target as HTMLImageElement).src = `https://placehold.co/1200x675/fdf2f8/be185d?text=${encodeURIComponent(post?.title || 'Blog Post')}`;
                            }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="mt-5 flex flex-col justify-between gap-4 border-b border-[var(--primary-light)] pb-6 sm:flex-row sm:items-end">
                      <div className="flex flex-wrap items-center gap-3">
                        {post?.category?.name && (
                          <span className="rounded-md bg-[var(--primary)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                            {post.category.name}
                          </span>
                        )}
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">
                          By {post?.author?.name || 'Store Team'}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">
                        {publishedDate}
                      </span>
                    </div>
                  </div>

                  <article className="rounded-2xl border border-[var(--primary-light)] bg-white p-5 sm:p-7 lg:p-9">
                    {post?.excerpt && (
                      <p className="mb-8 rounded-2xl bg-[#FFFAFA] px-5 py-6 font-serif text-2xl leading-relaxed text-gray-900">
                        {post.excerpt}
                      </p>
                    )}

                    <div
                      className="prose prose-lg max-w-none text-gray-700 prose-headings:font-serif prose-headings:font-normal prose-headings:leading-tight prose-headings:text-gray-900 prose-p:leading-8 prose-a:text-[var(--primary)] prose-strong:text-gray-900 prose-img:rounded-2xl prose-ul:marker:text-[var(--primary-light)]0 prose-ol:marker:text-[var(--primary-light)]0"
                      dangerouslySetInnerHTML={{ __html: post?.content || '' }}
                    />

                    <div className="mt-10 border-t border-[var(--primary-light)] pt-6">
                      <Link
                        href={generateStoreUrl('store.blog', store)}
                        className="inline-flex rounded-lg border border-[var(--primary-light)] bg-white px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[var(--primary)] transition-colors duration-300 hover:border-[var(--primary)] hover:bg-[var(--primary-light)]"
                      >
                        Back to Journal
                      </Link>
                    </div>
                  </article>
                </div>

                <aside className="lg:sticky lg:top-28 lg:self-start">
                  <div className="rounded-2xl border border-[var(--primary-light)] bg-white p-5">
                    {visibleCategories.length > 0 && (
                      <div>
                        <h2 className="mb-4 font-serif text-2xl leading-tight text-gray-900">Topics</h2>
                        <div className="space-y-2">
                          <Link
                            href={generateStoreUrl('store.blog', store)}
                            className="flex items-center justify-between rounded-lg bg-[#FFFAFA] px-4 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-[var(--primary-light)] hover:text-[var(--primary)]"
                          >
                            <span>All Articles</span>
                            <span>{categories.reduce((total, category) => total + (category.posts_count ?? 0), 0)}</span>
                          </Link>
                          {visibleCategories.map((category) => {
                            const isActive = post?.category?.id === category.id;

                            return (
                              <Link
                                key={category.id}
                                href={generateStoreUrl('store.blog', store, { category: category.id })}
                                className={`flex items-center justify-between rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
                                  isActive
                                    ? 'bg-[var(--primary)] text-white'
                                    : 'bg-[#FFFAFA] text-gray-700 hover:bg-[var(--primary-light)] hover:text-[var(--primary)]'
                                }`}
                              >
                                <span className="line-clamp-1">{category.name}</span>
                                <span>{category.posts_count ?? 0}</span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {sidebarPosts.length > 0 && (
                      <div className={visibleCategories.length > 0 ? 'mt-6 border-t border-[var(--primary-light)] pt-6' : ''}>
                        <h2 className="mb-4 font-serif text-2xl leading-tight text-gray-900">Recent Notes</h2>
                        <div className="space-y-4">
                          {sidebarPosts.map((sidebarPost) => (
                            <Link
                              key={sidebarPost.id}
                              href={generateStoreUrl('store.blog.show', store, { slug: sidebarPost.slug })}
                              className="group grid grid-cols-[76px_1fr] gap-4 border-b border-[var(--primary-light)] pb-4 last:border-b-0 last:pb-0"
                            >
                              <div className="aspect-square overflow-hidden rounded-xl bg-stone-50">
                                <img
                                  src={
                                    sidebarPost.featured_image
                                      ? getImageUrl(sidebarPost.featured_image)
                                      : `https://placehold.co/180x180/fdf2f8/be185d?text=${encodeURIComponent(sidebarPost.title)}`
                                  }
                                  alt={sidebarPost.title}
                                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                  onError={(event) => {
                                    (event.target as HTMLImageElement).src = `https://placehold.co/180x180/fdf2f8/be185d?text=${encodeURIComponent(sidebarPost.title)}`;
                                  }}
                                />
                              </div>
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--primary-light)]0">
                                  {formatDate(sidebarPost.published_at || sidebarPost.created_at)}
                                </span>
                                <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-6 text-gray-900 transition-colors group-hover:text-[var(--primary)]">
                                  {sidebarPost.title}
                                </h3>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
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
