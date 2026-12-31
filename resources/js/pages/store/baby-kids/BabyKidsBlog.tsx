import React, { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Search } from 'lucide-react';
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
  excerpt: string;
  featured_image?: string;
  published_at?: string;
  created_at?: string;
  author?: {
    id: number;
    name: string;
  };
  category?: {
    id: number;
    name: string;
  };
}

interface BabyKidsBlogProps {
  posts: BlogPost[];
  categories?: BlogCategory[];
  activeCategory?: string | null;
  search?: string | null;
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

const getCurrentParam = (key: string) => (
  typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get(key) || '' : ''
);

const formatDate = (date?: string) => {
  if (!date) return '';
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return '';
  return parsedDate.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
};

export default function BabyKidsBlog({
  posts = [],
  categories = [],
  activeCategory = '',
  search = '',
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: BabyKidsBlogProps) {
  const [searchTerm, setSearchTerm] = useState(search || getCurrentParam('search'));
  const currentCategory = activeCategory || getCurrentParam('category');
  const visibleCategories = categories.slice(0, 5);
  const recentPosts = useMemo(() => posts.slice(0, 4), [posts]);
  const selectedCategory = categories.find((category) => String(category.id) === currentCategory);

  const applyFilters = (overrides: Record<string, string | number | null> = {}) => {
    const filters: Record<string, string | number> = {};
    const nextSearch = overrides.search !== undefined ? overrides.search : searchTerm;
    const nextCategory = overrides.category !== undefined ? overrides.category : currentCategory;

    if (String(nextSearch || '').trim()) {
      filters.search = String(nextSearch).trim();
    }

    if (nextCategory) {
      filters.category = nextCategory;
    }

    router.get(generateStoreUrl('store.blog', store), filters, {
      preserveScroll: true,
      preserveState: true,
    });
  };

  return (
    <>
      <Head title={`Parenting Corner - ${store.name}`} />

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
        {/* Breadcrumb Section - Light Background */}
        <section className="bg-[#EFECF3] border-b border-[#EAE4F2]">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-3">
            <nav className="flex items-center gap-2.5 text-sm" aria-label="Breadcrumb">
              <Link 
                href={generateStoreUrl('store.home', store)} 
                className="text-[#837398] hover:text-[#917EAD] transition-colors duration-300 font-medium"
              >
                Home
              </Link>
              <svg className="w-4 h-4 text-[#917EAD]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
              </svg>
              <span className="text-[#342A45] font-bold">Blogs</span>
            </nav>
          </div>
        </section>

        {/* Banner Section - Theme Colors */}
        <section className="bg-[#917EAD] py-12 lg:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.1] tracking-tight mb-5">
                {storeContent?.blog_title || 'Parenting Corner'}
              </h1>
              {storeContent?.blog_description && (
                <p className="text-base sm:text-lg text-white/80 font-medium leading-relaxed mb-6">
                  {storeContent.blog_description}
                </p>
              )}
              
              {/* Inline Counts Below Description */}
              <div className="flex items-center justify-center gap-6 text-white/70">
                <span className="text-sm font-bold">
                  <span className="text-white text-xl font-extrabold">{posts.length}</span> {posts.length === 1 ? 'Article' : 'Articles'}
                </span>
                <div className="h-6 w-px bg-white/40"></div>
                <span className="text-sm font-bold">
                  <span className="text-white text-xl font-extrabold">{categories.length}</span> Topics
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content Section */}
        <section className="bg-white py-16 lg:py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
              
              {/* Blog Posts Grid - Same as Home Page Blog Section */}
              <div>
                {posts.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {posts.map((post) => (
                      <article
                        key={post.id}
                        className="group bg-white rounded-[2rem] overflow-hidden shadow-[0_4px_20px_rgba(90,139,156,0.08)] hover:shadow-[0_12px_32px_rgba(90,139,156,0.15)] transition-all duration-500"
                      >
                        {/* Image */}
                        <Link 
                          href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                          className="relative aspect-[4/3] overflow-hidden bg-[#EFECF3] block"
                        >
                          <img
                            src={post.featured_image ? getImageUrl(post.featured_image) : `https://placehold.co/600x450/F5F8F9/5A8B9C?text=${encodeURIComponent(post.title)}`}
                            alt={post.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://placehold.co/600x450/F5F8F9/5A8B9C?text=${encodeURIComponent(post.title)}`;
                            }}
                          />
                          
                          {/* Category Badge */}
                          {post.category && (
                            <div className="absolute top-4 right-4">
                              <span className="inline-block bg-white/95 backdrop-blur-sm text-[#917EAD] px-3 py-1.5 rounded-full text-xs font-bold shadow-sm">
                                {post.category.name}
                              </span>
                            </div>
                          )}

                          {/* Hover Overlay */}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#917EAD]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        </Link>

                        {/* Content */}
                        <div className="px-5 py-5">
                          <h2 className="text-xl font-extrabold text-[#342A45] leading-tight mb-3 line-clamp-2 group-hover:text-[#917EAD] transition-colors duration-300">
                            <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}>
                              {post.title}
                            </Link>
                          </h2>

                          {post.excerpt && (
                            <p className="text-sm text-[#837398] leading-relaxed font-medium line-clamp-3 mb-5">
                              {post.excerpt}
                            </p>
                          )}

                          {/* Bottom Row */}
                          <div className="flex items-center justify-between">
                            <time className="text-xs text-[#837398] font-medium">
                              {formatDate(post.published_at || post.created_at)}
                            </time>

                            <Link
                              href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                              className="inline-flex items-center text-sm font-bold text-[#917EAD] hover:text-[#7A6894] transition-colors duration-300 group/link"
                            >
                              <span>Read Article</span>
                              <svg className="w-4 h-4 ml-2 transition-transform duration-300 group-hover/link:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                              </svg>
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border border-[#EAE4F2] bg-[#EFECF3] px-6 py-20 text-center">
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#917EAD]">
                      <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <h2 className="text-2xl font-extrabold text-[#342A45] mb-2">No articles found</h2>
                    <p className="text-sm text-[#837398] font-medium">
                      Try adjusting your search or category filters.
                    </p>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <aside className="rounded-3xl bg-[#EFECF3] p-6 lg:sticky lg:top-28 border border-[#EAE4F2]">
                {/* Header with Clear Button */}
                <div className="mb-6 pb-5 border-b border-[#EAE4F2] flex items-center justify-between">
                  <h2 className="text-xl font-extrabold text-[#342A45]">Explore</h2>
                  {(searchTerm || currentCategory) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchTerm('');
                        applyFilters({ search: '', category: null });
                      }}
                      className="text-xs font-bold text-[#917EAD] hover:text-[#7A6894] transition-colors duration-300"
                    >
                      Clear ✕
                    </button>
                  )}
                </div>

                {/* Search */}
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    applyFilters({ search: searchTerm });
                  }}
                  className="mb-8"
                >
                  <label htmlFor="baby-kids-blog-search" className="sr-only">Search articles</label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#837398]" />
                    <input
                      id="baby-kids-blog-search"
                      type="search"
                      value={searchTerm}
                      onChange={(event) => setSearchTerm(event.target.value)}
                      placeholder="Search articles..."
                      className="h-12 w-full rounded-2xl border border-[#EAE4F2] bg-white pl-11 pr-4 text-sm font-medium text-[#342A45] placeholder:text-[#A99CB8] outline-none transition-colors duration-300 focus:border-[#917EAD]"
                    />
                  </div>
                </form>

                {/* Categories */}
                {visibleCategories.length > 0 && (
                  <div className="mb-8">
                    <h3 className="mb-4 text-sm font-bold text-[#342A45]">Categories</h3>
                    <div className="space-y-0">
                      <Link
                        href={generateStoreUrl('store.blog', store, searchTerm ? { search: searchTerm } : {})}
                        className={`flex items-center justify-between px-0 py-2 text-sm transition-all duration-300 border-b border-[#EAE4F2] ${
                          !currentCategory 
                            ? 'text-[#917EAD] font-extrabold' 
                            : 'text-[#837398] font-medium hover:text-[#917EAD]'
                        }`}
                      >
                        <span>All Articles</span>
                        <span className={!currentCategory ? 'text-[#917EAD] font-extrabold' : 'text-[#A99CB8] font-semibold'}>
                          {categories.reduce((total, category) => total + (category.posts_count ?? 0), 0) || posts.length}
                        </span>
                      </Link>
                      {visibleCategories.map((category) => (
                        <Link
                          key={category.id}
                          href={generateStoreUrl('store.blog', store, searchTerm ? { category: category.id, search: searchTerm } : { category: category.id })}
                          className={`flex items-center justify-between px-0 py-2 text-sm transition-all duration-300 border-b border-[#EAE4F2] ${
                            String(category.id) === currentCategory
                              ? 'text-[#917EAD] font-extrabold'
                              : 'text-[#837398] font-medium hover:text-[#917EAD]'
                          }`}
                        >
                          <span>{category.name}</span>
                          <span className={String(category.id) === currentCategory ? 'text-[#917EAD] font-extrabold' : 'text-[#A99CB8] font-semibold'}>
                            {category.posts_count ?? 0}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent Posts */}
                {recentPosts.length > 0 && (
                  <div className="border-t border-[#EAE4F2]">
                    <h3 className="mb-4 text-sm font-bold text-[#342A45]">Recent Articles</h3>
                    <div className="space-y-3">
                      {recentPosts.map((post) => (
                        <Link
                          key={post.id}
                          href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                          className="grid grid-cols-[72px_minmax(0,1fr)] gap-3 rounded-2xl bg-white p-2 transition-all duration-300 hover:shadow-sm group/recent"
                        >
                          <img
                            src={getImageUrl(post.featured_image)}
                            alt={post.title}
                            className="h-16 w-full rounded-xl object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://placehold.co/144x128/F5F8F9/5A8B9C?text=${encodeURIComponent(post.title)}`;
                            }}
                          />
                          <span className="line-clamp-2 self-center text-sm font-bold leading-5 text-[#342A45] transition-colors duration-300 group-hover/recent:text-[#917EAD]">
                            {post.title}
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
      </StoreLayout>
    </>
  );
}
