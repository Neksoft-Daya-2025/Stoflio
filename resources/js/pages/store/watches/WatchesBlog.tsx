import React, { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Clock, Search } from 'lucide-react';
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

interface WatchesBlogProps {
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
  if (!date) {
    return '';
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return '';
  }

  return parsedDate.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
};

export default function WatchesBlog({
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
}: WatchesBlogProps) {
  const [searchTerm, setSearchTerm] = useState(search || getCurrentParam('search'));
  const currentCategory = activeCategory || getCurrentParam('category');
  const visibleCategories = categories.slice(0, 5);
  const recentPosts = useMemo(() => posts.slice(0, 4), [posts]);
  const selectedCategory = categories.find((category) => String(category.id) === currentCategory);
  const articleCount = selectedCategory ? selectedCategory.posts_count ?? 0 : posts.length;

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
      <Head title={`Horological Journal - ${store.name}`} />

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
        <section className="border-b border-[#CAD5E2] bg-[#F0F4F8]">
          <div className="container mx-auto px-4 py-4 sm:px-8 lg:px-12">
            <nav className="flex items-center gap-3 text-sm text-[#64748B]" aria-label="Breadcrumb">
              <Link href={generateStoreUrl('store.home', store)} className="transition-colors duration-300 hover:text-[#0A192F]">
                Home
              </Link>
              <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
                <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]"></span>
              </span>
              <span className="font-medium text-[#0A192F]">Blogs</span>
            </nav>
          </div>
        </section>

        <section className="bg-[#0A192F] py-16 text-white lg:py-20">
          <div className="container mx-auto px-4 sm:px-8 lg:px-12">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
              <div>
                <h1 className="font-serif text-5xl tracking-tight text-[#C39F6F] md:text-6xl">Horological Journal</h1>
              </div>

              <div className="border-l border-[#C39F6F] pl-6">
                <span className="block font-serif text-4xl text-[#C39F6F]">{articleCount}</span>
                <span className="mt-2 block text-xs font-bold tracking-[0.2em] uppercase text-[#B8C2CF]">
                  {selectedCategory ? selectedCategory.name : 'Journal Entries'}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-16 lg:py-20">
          <div className="container mx-auto px-4 sm:px-8 lg:px-12">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
              <div>
                {posts.length > 0 ? (
                  <div className="grid grid-cols-1 gap-7 xl:grid-cols-2">
                    {posts.map((post) => (
                      <article
                        key={post.id}
                        className="group flex h-full flex-col overflow-hidden rounded-sm border border-[#CAD5E2] bg-white shadow-[0_14px_38px_rgba(10,25,47,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C39F6F] hover:shadow-[0_24px_52px_rgba(10,25,47,0.13)]"
                      >
                        <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })} className="block">
                          <div className="relative aspect-[4/3] overflow-hidden bg-[#F0F4F8]">
                            <img
                              src={getImageUrl(post.featured_image)}
                              alt={post.title}
                              className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = `https://placehold.co/520x520/F0F4F8/0A192F?text=${encodeURIComponent(post.title)}`;
                              }}
                            />
                            {formatDate(post.published_at || post.created_at) && (
                              <time className="absolute bottom-4 left-4 rounded-sm bg-[#0A192F] px-4 py-2 text-xs font-light text-white">
                                {formatDate(post.published_at || post.created_at)}
                              </time>
                            )}
                          </div>
                        </Link>
                        <div className="flex flex-1 flex-col p-6">
                          <div className="mb-5 flex items-center gap-3">
                            {post.category && (
                              <span className="rounded-sm bg-[#F0F4F8] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#0A192F]">
                                {post.category.name}
                              </span>
                            )}
                            <span className="h-[1px] flex-1 bg-[#CAD5E2]"></span>
                          </div>
                          <h2 className="font-serif text-2xl leading-tight text-[#0A192F] transition-colors duration-300 group-hover:text-[#C39F6F]">
                            <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}>
                              {post.title}
                            </Link>
                          </h2>
                          {post.excerpt && (
                            <p className="mt-4 text-sm font-light leading-7 text-[#475569] line-clamp-3">
                              {post.excerpt.length > 150 ? `${post.excerpt.substring(0, 150)}...` : post.excerpt}
                            </p>
                          )}
                          <Link
                            href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                            className="mt-auto inline-flex items-center gap-3 pt-7 text-xs font-bold uppercase tracking-[0.2em] text-[#0A192F] transition-colors duration-300 hover:text-[#C39F6F] group/read"
                          >
                            <span>Read Article</span>
                            <span className="relative h-[1px] w-8 bg-[#0A192F] transition-all duration-500 group-hover/read:w-12 group-hover/read:bg-[#C39F6F]">
                              <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#0A192F] transition-colors duration-500 group-hover/read:border-[#C39F6F]"></span>
                            </span>
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] px-6 py-20 text-center">
                    <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-sm bg-[#0A192F] text-[#C39F6F]">
                      <Clock className="h-7 w-7" />
                    </div>
                    <h2 className="font-serif text-3xl text-[#0A192F]">No articles available</h2>
                    <p className="mx-auto mt-4 max-w-md text-sm font-light leading-7 text-[#475569]">
                      Try another search or category, then check back for new timepiece journal updates.
                    </p>
                  </div>
                )}
              </div>

              <aside className="rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-6 lg:sticky lg:top-28">
                <div className="mb-7 flex items-center justify-between gap-4 border-b border-[#CAD5E2] pb-5">
                  <h2 className="font-serif text-2xl text-[#0A192F]">Journal Index</h2>
                  {(searchTerm || currentCategory) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchTerm('');
                        applyFilters({ search: '', category: null });
                      }}
                      className="text-xs font-bold tracking-[0.16em] uppercase text-[#C39F6F] transition-colors duration-300 hover:text-[#0A192F]"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    applyFilters({ search: searchTerm });
                  }}
                >
                  <label htmlFor="watches-blog-search" className="sr-only">Search articles</label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                    <input
                      id="watches-blog-search"
                      type="search"
                      value={searchTerm}
                      onChange={(event) => setSearchTerm(event.target.value)}
                      placeholder="Search watch articles"
                      className="h-12 w-full rounded-sm border border-[#CAD5E2] bg-white pl-11 pr-4 text-sm font-light text-[#0A192F] outline-none transition-colors duration-300 focus:border-[#C39F6F]"
                    />
                  </div>
                </form>

                {visibleCategories.length > 0 && (
                  <div className="mt-8">
                    <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#64748B]">Topics</h3>
                    <div className="space-y-2">
                      <Link
                        href={generateStoreUrl('store.blog', store, searchTerm ? { search: searchTerm } : {})}
                        className={`flex items-center justify-between rounded-sm px-3 py-2 text-sm transition-colors duration-300 ${!currentCategory ? 'bg-[#0A192F] text-white' : 'text-[#475569] hover:bg-white hover:text-[#0A192F]'}`}
                      >
                        <span>All Articles</span>
                        <span>{categories.reduce((total, category) => total + (category.posts_count ?? 0), 0) || posts.length}</span>
                      </Link>
                      {visibleCategories.map((category) => (
                        <Link
                          key={category.id}
                          href={generateStoreUrl('store.blog', store, searchTerm ? { category: category.id, search: searchTerm } : { category: category.id })}
                          className={`flex items-center justify-between rounded-sm px-3 py-2 text-sm transition-colors duration-300 ${String(category.id) === currentCategory ? 'bg-[#0A192F] text-white' : 'text-[#475569] hover:bg-white hover:text-[#0A192F]'}`}
                        >
                          <span>{category.name}</span>
                          <span>{category.posts_count ?? 0}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {recentPosts.length > 0 && (
                  <div className="mt-8 border-t border-[#CAD5E2] pt-7">
                    <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#64748B]">Recent Articles</h3>
                    <div className="space-y-4">
                      {recentPosts.map((post) => (
                        <Link
                          key={post.id}
                          href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                          className="grid grid-cols-[72px_minmax(0,1fr)] gap-4 rounded-sm bg-white p-2 transition-colors duration-300 hover:bg-[#0A192F] group/recent"
                        >
                          <img
                            src={getImageUrl(post.featured_image)}
                            alt={post.title}
                            className="h-16 w-full rounded-sm object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://placehold.co/160x120/F0F4F8/0A192F?text=${encodeURIComponent(post.title)}`;
                            }}
                          />
                          <span className="line-clamp-2 self-center text-sm font-medium leading-5 text-[#0A192F] transition-colors duration-300 group-hover/recent:text-white">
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
