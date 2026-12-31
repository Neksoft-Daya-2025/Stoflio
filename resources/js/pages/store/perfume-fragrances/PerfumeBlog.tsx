import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { getImageUrl } from '@/utils/image-helper';

interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  featured_image?: string;
  created_at?: string;
  published_at?: string;
  author?: { id: number; name: string };
  category?: { id: number; name: string };
}

interface BlogCategory {
  id: number;
  name: string;
  posts_count?: number;
}

interface PerfumeBlogProps {
  posts?: BlogPost[];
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

export default function PerfumeBlog({
  posts = [],
  categories = [],
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: PerfumeBlogProps) {
  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';
  const currentCategory = getCurrentParam('category');
  const currentSearch = getCurrentParam('search');

  const selectedCategory = categories.find((c) => String(c.id) === currentCategory) || null;
  const totalPostCount = categories.reduce((total, c) => total + (c.posts_count ?? 0), 0) || posts.length;
  const articleCount = selectedCategory ? (selectedCategory.posts_count ?? 0) : totalPostCount;

  return (
    <>
      <Head title={`Fragrance Journal - ${store.name || 'Store'}`} />

      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages.length > 0 ? customPages : undefined}
        storeContent={storeContent}
        storeId={store.id}
        theme={store.theme || 'perfume-fragrances'}
      >
        <main className="min-h-screen bg-white" style={{ '--primary': primaryColor } as any}>

          {/* ── Breadcrumb ── */}
          <section className="border-b border-[var(--primary)]/10 bg-[#F5EDE6] py-4">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <nav className="flex items-center text-sm font-light overflow-x-auto no-scrollbar">
                  <Link
                    href={generateStoreUrl('store.home', store)}
                    className="text-gray-600 hover:text-[var(--primary)] transition-colors whitespace-nowrap"
                  >
                    Home
                  </Link>
                  <span className="mx-3 text-gray-400 shrink-0">/</span>
                  <span className="text-[var(--primary)] font-medium">Blogs</span>
                </nav>
              </div>
            </div>
          </section>

          {/* ── Banner ── */}
          <section className="bg-[var(--primary)] py-16 lg:py-20">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <div className="relative flex flex-col md:flex-row items-center justify-center gap-8 md:gap-0">

                  <h1 className="text-4xl lg:text-5xl font-serif text-[#F5EDE6] text-center">
                    Fragrance Journal
                  </h1>

                  <div className="md:absolute md:right-0 flex items-end justify-center gap-8 md:pb-1">
                    <div className="border-r border-[#F5EDE6]/20 pr-8 text-center md:text-left">
                      <span className="block font-serif text-3xl leading-none text-[#F5EDE6]">
                        {articleCount}
                      </span>
                      <span className="mt-1.5 block text-xs font-medium tracking-wide text-[#F5EDE6]/65 uppercase">
                        {selectedCategory ? selectedCategory.name : 'Articles'}
                      </span>
                    </div>
                    <div className="text-center md:text-left">
                      <span className="block font-serif text-3xl leading-none text-[#F5EDE6]">
                        {categories.length}
                      </span>
                      <span className="mt-1.5 block text-xs font-medium tracking-wide text-[#F5EDE6]/65 uppercase">
                        Topics
                      </span>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </section>

          {/* ── Main Content ── */}
          <section className="py-20 lg:py-28">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-12 lg:gap-16">

                  {/* ── LEFT: Blog Cards ── */}
                  <div>
                    {posts.length > 0 ? (
                      <div className="space-y-6">
                        {posts.map((post) => (
                          <Link
                            key={post.id}
                            href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                            className="group block bg-[#F5EDE6]/40 border-2 border-[#F5EDE6] rounded-sm overflow-hidden hover:shadow-2xl hover:border-[var(--primary)] transition-all duration-500"
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-[300px_1fr] gap-0">

                              {/* Image */}
                              <div className="relative aspect-[4/3] sm:aspect-auto overflow-hidden bg-[#F5EDE6]/60">
                                <img
                                  src={
                                    post.featured_image
                                      ? getImageUrl(post.featured_image)
                                      : `https://placehold.co/600x450/F5EDE6/B5603E?text=${encodeURIComponent(post.title)}`
                                  }
                                  alt={post.title}
                                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = `https://placehold.co/600x450/F5EDE6/B5603E?text=${encodeURIComponent(post.title)}`;
                                  }}
                                />
                                {post.category && (
                                  <div className="absolute top-4 left-4">
                                    <span className="inline-block bg-[var(--primary)] text-white px-3 py-1.5 text-[10px] font-bold tracking-[0.15em] uppercase rounded-sm">
                                      {post.category.name}
                                    </span>
                                  </div>
                                )}
                              </div>

                              {/* Content */}
                              <div className="p-8 bg-white flex flex-col justify-center">
                                <time className="block text-xs text-gray-400 font-light mb-3">
                                  {formatDate(post.published_at || post.created_at)}
                                </time>
                                <h3 className="font-serif text-2xl lg:text-3xl text-[#1A1A1A] leading-tight mb-4 group-hover:text-[var(--primary)] transition-colors duration-300">
                                  {post.title}
                                </h3>
                                {post.excerpt && (
                                  <p className="text-base text-gray-600 font-light leading-relaxed line-clamp-2 mb-6">
                                    {post.excerpt}
                                  </p>
                                )}
                                <div className="inline-flex items-center text-sm font-semibold text-[var(--primary)] group-hover:text-[#E8825A] transition-colors duration-300">
                                  <span>Read Full Article</span>
                                  <svg className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                  </svg>
                                </div>
                              </div>

                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-24 bg-[#F5EDE6]/30 rounded-sm border-2 border-dashed border-[var(--primary)]/20">
                        <div className="w-20 h-20 bg-white rounded-sm flex items-center justify-center mx-auto mb-6">
                          <svg className="w-10 h-10 text-[var(--primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5s3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18s-3.332.477-4.5 1.253" />
                          </svg>
                        </div>
                        <h3 className="text-2xl font-serif text-[var(--primary)] mb-4">No Articles Available</h3>
                        <p className="text-gray-600 font-light max-w-md mx-auto">
                          Our fragrance journal stories will appear here soon.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* ── RIGHT: Sidebar ── */}
                  <aside className="lg:sticky lg:top-28 lg:self-start">
                    <div className="bg-[#F5EDE6]/50 rounded-sm border border-[var(--primary)]/10 p-8 space-y-8">

                      {/* Search */}
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-serif text-xl text-[#1A1A1A]">Search</h3>
                          {currentSearch && (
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
                            defaultValue={currentSearch}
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
                              <span className="text-xs text-gray-400">({posts.length})</span>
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
                      {posts.length > 0 && <div className="w-full h-px bg-[var(--primary)]/10" />}

                      {/* Recent Posts */}
                      {posts.length > 0 && (
                        <div>
                          <h3 className="font-serif text-xl text-[#1A1A1A] mb-5">Recent Posts</h3>
                          <div className="space-y-4">
                            {posts.slice(0, 3).map((post) => (
                              <Link
                                key={post.id}
                                href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                                className="group flex gap-4 items-center"
                              >
                                <div className="w-16 h-16 rounded-sm overflow-hidden shrink-0 bg-[#F5EDE6]">
                                  <img
                                    src={
                                      post.featured_image
                                        ? getImageUrl(post.featured_image)
                                        : `https://placehold.co/200x200/F5EDE6/B5603E?text=${encodeURIComponent(post.title)}`
                                    }
                                    alt={post.title}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = `https://placehold.co/200x200/F5EDE6/B5603E?text=${encodeURIComponent(post.title)}`;
                                    }}
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-serif text-sm text-[#1A1A1A] line-clamp-2 leading-snug mb-1 group-hover:text-[var(--primary)] transition-colors duration-300">
                                    {post.title}
                                  </h4>
                                  <span className="text-xs text-gray-400 font-light">
                                    {formatDate(post.published_at || post.created_at)}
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
