import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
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
  slug: string;
  content?: string;
  excerpt?: string;
  featured_image?: string;
  published_at?: string;
  created_at?: string;
  author?: { id?: number; name: string };
  category?: { id: number; name: string };
  tags?: Array<{ id: number; name: string; slug: string }>;
  meta_title?: string;
  meta_description?: string;
  focus_keyword?: string;
  index_in_search?: boolean;
}

interface PerfumeBlogPostProps {
  post: BlogPost;
  relatedPosts?: BlogPost[];
  recentPosts?: BlogPost[];
  categories?: BlogCategory[];
  store: any;
  storeContent?: any;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  customPages?: Array<{ id: number; name: string; href: string }>;
}

const formatDate = (date?: string) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const getCurrentParam = (key: string) =>
  typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get(key) || '' : '';

export default function PerfumeBlogPost({
  post,
  relatedPosts = [],
  recentPosts = [],
  categories = [],
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: PerfumeBlogPostProps) {
  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';
  const sidebarPosts = recentPosts.length > 0 ? recentPosts.slice(0, 3) : relatedPosts.slice(0, 3);
  const currentCategory = getCurrentParam('category');
  const publishedDate = formatDate(post?.published_at || post?.created_at);

  return (
    <>
      <Head>
        <title>{(post?.meta_title || post?.title || 'Blog Post') + ' - ' + (store?.name || 'Store')}</title>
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
        theme={store?.theme || 'perfume-fragrances'}
      >
        <main className="min-h-screen bg-white" style={{ '--primary': primaryColor } as any}>

          {/* ── Breadcrumb ── */}
          <section className="border-b border-[var(--primary)]/10 bg-[#F5EDE6] py-4">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <nav className="flex items-center text-sm font-light w-full">
                  <Link
                    href={generateStoreUrl('store.home', store)}
                    className="text-gray-600 hover:text-[var(--primary)] transition-colors shrink-0"
                  >
                    Home
                  </Link>
                  <span className="mx-2 sm:mx-3 text-gray-400 shrink-0">/</span>
                  <Link
                    href={generateStoreUrl('store.blog', store)}
                    className="text-gray-600 hover:text-[var(--primary)] transition-colors shrink-0"
                  >
                    Blogs
                  </Link>
                  {post?.category && (
                    <>
                      <span className="mx-2 sm:mx-3 text-gray-400 shrink-0">/</span>
                      <Link
                        href={generateStoreUrl('store.blog', store) + '?category=' + post.category.id}
                        className="text-gray-600 hover:text-[var(--primary)] transition-colors shrink-0"
                      >
                        {post.category.name}
                      </Link>
                    </>
                  )}
                  <span className="mx-2 sm:mx-3 text-gray-400 shrink-0">/</span>
                  <span className="text-[var(--primary)] font-medium truncate min-w-0">
                    {post?.title || 'Article'}
                  </span>
                </nav>
              </div>
            </div>
          </section>

          {/* ── Banner ── */}
          <section className="bg-[var(--primary)] py-16 lg:py-20">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto text-center">
                <h1 className="text-3xl lg:text-5xl font-serif text-[#F5EDE6] max-w-4xl mx-auto leading-tight">
                  {post?.title || 'Article'}
                </h1>
              </div>
            </div>
          </section>

          {/* ── Main Content ── */}
          <section className="py-20 lg:py-28">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-12 lg:gap-16">

                  {/* ── LEFT: Article ── */}
                  <article>

                    {/* Featured Image */}
                    {post?.featured_image && (
                      <div className="w-full aspect-video rounded-sm overflow-hidden mb-8">
                        <img
                          src={getImageUrl(post.featured_image)}
                          alt={post?.title || 'Article'}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://placehold.co/1200x600/F5EDE6/B5603E?text=${encodeURIComponent(post?.title || 'Article')}`;
                          }}
                        />
                      </div>
                    )}

                    {/* Meta: category · date · author */}
                    <div className="flex flex-wrap items-center gap-3 mb-5">
                      {post?.category && (
                        <span className="inline-block bg-[var(--primary)] text-white px-3 py-1 text-[10px] font-bold tracking-[0.15em] uppercase rounded-sm">
                          {post.category.name}
                        </span>
                      )}
                      {publishedDate && (
                        <>
                          <span className="text-gray-300 text-xs">·</span>
                          <span className="text-gray-500 text-xs font-light">{publishedDate}</span>
                        </>
                      )}
                      {post?.author?.name && (
                        <>
                          <span className="text-gray-300 text-xs">·</span>
                          <span className="text-gray-500 text-xs font-light">By {post.author.name}</span>
                        </>
                      )}
                    </div>

                    {/* Excerpt */}
                    {post?.excerpt && (
                      <div className="border-l-4 border-[var(--primary)] pl-6 mb-8 py-2">
                        <p className="text-gray-600 font-light text-base leading-relaxed italic">
                          {post.excerpt}
                        </p>
                      </div>
                    )}

                    {/* Rich Content */}
                    {post?.content ? (
                      <div
                        className="prose prose-base lg:prose-lg prose-headings:font-serif prose-headings:text-[var(--primary)] prose-headings:font-normal prose-p:text-gray-700 prose-p:font-light prose-p:leading-relaxed prose-a:text-[var(--primary)] hover:prose-a:text-[#E8825A] prose-img:rounded-sm prose-strong:text-[var(--primary)] prose-li:text-gray-700 max-w-none mb-10"
                        dangerouslySetInnerHTML={{ __html: post.content }}
                      />
                    ) : (
                      <div className="text-center py-20 bg-[#F5EDE6]/30 rounded-sm border border-dashed border-[var(--primary)]/20">
                        <div className="w-20 h-20 bg-white rounded-sm flex items-center justify-center mx-auto mb-6">
                          <svg className="w-10 h-10 text-[var(--primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <h3 className="text-2xl font-serif text-[var(--primary)] mb-3">Content Coming Soon</h3>
                        <p className="text-gray-600 font-light max-w-md mx-auto">
                          This article is being prepared with exclusive fragrance insights.
                        </p>
                      </div>
                    )}

                    {/* Tags */}
                    {post?.tags && post.tags.length > 0 && (
                      <div className="pt-6 border-t border-[var(--primary)]/10 flex flex-wrap items-center gap-2">
                        <span className="text-gray-400 text-xs font-light mr-1">Tags:</span>
                        {post.tags.map((tag) => (
                          <Link
                            key={tag.id}
                            href={generateStoreUrl('store.blog', store, { search: tag.name })}
                            className="px-3 py-1.5 bg-[#F5EDE6] hover:bg-[var(--primary)] hover:text-white text-gray-600 rounded-sm text-xs font-light transition-colors duration-300"
                          >
                            {tag.name}
                          </Link>
                        ))}
                      </div>
                    )}

                    {/* Back to Journal */}
                    <div className="mt-10 pt-8 border-t border-[var(--primary)]/10">
                      <Link
                        href={generateStoreUrl('store.blog', store)}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:text-[#E8825A] transition-colors duration-300"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
                        </svg>
                        Back to Fragrance Journal
                      </Link>
                    </div>

                  </article>

                  {/* ── RIGHT: Sidebar ── */}
                  <aside className="lg:sticky lg:top-28 lg:self-start">
                    <div className="bg-[#F5EDE6]/50 rounded-sm border border-[var(--primary)]/10 p-8 space-y-8">

                      {/* Search */}
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-serif text-xl text-[#1A1A1A]">Search</h3>
                          {getCurrentParam('search') && (
                            <Link
                              href={generateStoreUrl('store.blog', store)}
                              className="text-xs font-light text-[var(--primary)] hover:text-[#E8825A] transition-colors"
                            >
                              Clear ✕
                            </Link>
                          )}
                        </div>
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
                        >
                          <input
                            type="text"
                            name="search"
                            defaultValue={getCurrentParam('search')}
                            placeholder="Search articles..."
                            className="w-full bg-white border border-[var(--primary)]/20 rounded-sm px-5 py-3 text-sm font-light text-[#1A1A1A] placeholder-gray-400 focus:outline-none focus:border-[var(--primary)] transition-colors duration-300"
                          />
                        </form>
                      </div>

                      {/* Divider */}
                      <div className="w-full h-px bg-[var(--primary)]/10" />

                      {/* Categories */}
                      {categories && categories.length > 0 && (
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="font-serif text-xl text-[#1A1A1A]">Categories</h3>
                            {currentCategory && (
                              <Link
                                href={generateStoreUrl('store.blog', store)}
                                className="text-xs font-light text-[var(--primary)] hover:text-[#E8825A] transition-colors"
                                preserveScroll
                              >
                                Clear ✕
                              </Link>
                            )}
                          </div>
                          <div className="flex flex-col divide-y divide-[var(--primary)]/10">
                            <Link
                              href={generateStoreUrl('store.blog', store)}
                              className={`flex items-center justify-between py-2.5 text-sm font-light transition-colors duration-300 ${
                                !currentCategory
                                  ? 'text-[var(--primary)] font-medium'
                                  : 'text-gray-600 hover:text-[var(--primary)]'
                              }`}
                              preserveScroll
                            >
                              <span>All Articles</span>
                            </Link>
                            {categories.map((category) => {
                              const isActive = currentCategory === String(category.id);
                              return (
                                <Link
                                  key={category.id}
                                  href={generateStoreUrl('store.blog', store) + '?category=' + category.id}
                                  className={`flex items-center justify-between py-2.5 text-sm font-light transition-colors duration-300 ${
                                    isActive
                                      ? 'text-[var(--primary)] font-medium'
                                      : 'text-gray-600 hover:text-[var(--primary)]'
                                  }`}
                                  preserveScroll
                                >
                                  <span>{category.name}</span>
                                  <span className="text-xs text-gray-400">({category.posts_count ?? 0})</span>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Divider */}
                      {sidebarPosts.length > 0 && <div className="w-full h-px bg-[var(--primary)]/10" />}

                      {/* Recent Posts */}
                      {sidebarPosts.length > 0 && (
                        <div>
                          <h3 className="font-serif text-xl text-[#1A1A1A] mb-5">Recent Posts</h3>
                          <div className="space-y-4">
                            {sidebarPosts.map((sidebarPost) => (
                              <Link
                                key={sidebarPost.id}
                                href={generateStoreUrl('store.blog.show', store, { slug: sidebarPost.slug })}
                                className="group flex gap-4 items-center"
                              >
                                <div className="w-16 h-16 rounded-sm overflow-hidden shrink-0 bg-[#F5EDE6]">
                                  <img
                                    src={
                                      sidebarPost.featured_image
                                        ? getImageUrl(sidebarPost.featured_image)
                                        : `https://placehold.co/200x200/F5EDE6/B5603E?text=${encodeURIComponent(sidebarPost.title)}`
                                    }
                                    alt={sidebarPost.title}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = `https://placehold.co/200x200/F5EDE6/B5603E?text=${encodeURIComponent(sidebarPost.title)}`;
                                    }}
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-serif text-sm text-[#1A1A1A] line-clamp-2 leading-snug mb-1 group-hover:text-[var(--primary)] transition-colors duration-300">
                                    {sidebarPost.title}
                                  </h4>
                                  <span className="text-xs text-gray-400 font-light">
                                    {formatDate(sidebarPost.published_at || sidebarPost.created_at)}
                                  </span>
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
            </div>
          </section>

        </main>
      </StoreLayout>
    </>
  );
}
