import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { getImageUrl } from '@/utils/image-helper';
import { Search } from 'lucide-react';

interface BlogCategory {
  id: number;
  name: string;
  posts_count?: number;
}

interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  featured_image?: string;
  published_at?: string;
  created_at?: string;
  author?: {
    id?: number;
    name: string;
  };
  category?: BlogCategory;
}

interface BeautyBlogProps {
  posts?: BlogPost[];
  categories?: BlogCategory[];
  currentCategory?: string | number | null;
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

const getActiveParam = (key: string, fallback = '') => {
  if (typeof window === 'undefined') {
    return fallback;
  }

  return new URLSearchParams(window.location.search).get(key) || fallback;
};

function BeautyBlog({
  posts = [],
  categories = [],
  currentCategory = '',
  search = '',
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: BeautyBlogProps) {
  const [searchTerm, setSearchTerm] = React.useState(search || getActiveParam('search'));
  const activeCategory = currentCategory ? String(currentCategory) : getActiveParam('category');
  const visibleCategories = categories.slice(0, 5);
  const recentPosts = posts.slice(0, 4);
  const selectedCategory = categories.find((category) => String(category.id) === activeCategory);

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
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
    router.get(generateStoreUrl('store.blog', store), {}, {
      preserveScroll: true,
      preserveState: true,
    });
  };

  return (
    <>
      <Head title={`Beauty Journal - ${store.name || 'Store'}`} />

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
        <main className="min-h-screen bg-white" style={{ '--primary': storeContent?.theme_colors?.primary || '#EF7B8E', '--primary-light': `${storeContent?.theme_colors?.primary || '#EF7B8E'}1a` } as React.CSSProperties}>
          <div className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-4">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Link href={generateStoreUrl('store.home', store)} className="font-medium text-gray-500 transition-colors hover:text-[var(--primary)]">
                  Home
                </Link>
                <span className="text-[var(--primary-light)]">/</span>
                <span className="font-semibold text-gray-900">Blogs</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-5 lg:py-6">
            <div className="container mx-auto px-4 lg:px-8">
              <h1 className="font-serif text-4xl leading-tight text-gray-900 md:text-5xl">Beauty Journal</h1>
            </div>
          </section>

          <section className="py-14 lg:py-20">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
                <aside className="lg:order-2 lg:sticky lg:top-28 lg:self-start">
                  <div className="rounded-2xl border border-[var(--primary-light)] bg-white p-5">
                    <h2 className="font-serif text-2xl leading-tight text-gray-900">Find a guide</h2>
                    <form onSubmit={submitSearch} className="mt-5">
                      <label htmlFor="beauty-blog-search" className="sr-only">Search articles</label>
                      <div className="flex overflow-hidden rounded-lg border border-[var(--primary-light)] bg-white focus-within:border-[var(--primary)]">
                        <input
                          id="beauty-blog-search"
                          type="search"
                          value={searchTerm}
                          onChange={(event) => setSearchTerm(event.target.value)}
                          placeholder="Search articles"
                          className="min-w-0 flex-1 px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                        />
                        <button
                          type="submit"
                          className="flex h-12 w-12 items-center justify-center !bg-[var(--primary)] !text-white transition-colors duration-300 hover:!bg-[var(--primary)]"
                          aria-label="Search articles"
                        >
                          <Search className="h-4 w-4" />
                        </button>
                      </div>
                    </form>

                    {visibleCategories.length > 0 && (
                      <div className="mt-6 border-t border-[var(--primary-light)] pt-6">
                        <h2 className="mb-4 font-serif text-2xl leading-tight text-gray-900">Topics</h2>
                      <div className="space-y-2">
                        <Link
                          href={generateStoreUrl('store.blog', store, searchTerm ? { search: searchTerm } : {})}
                          className={`flex items-center justify-between rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
                            !activeCategory
                              ? 'bg-[var(--primary)] text-white'
                              : 'bg-[#FFFAFA] text-gray-700 hover:bg-[var(--primary-light)] hover:text-[var(--primary)]'
                          }`}
                          preserveScroll
                        >
                          <span>All Articles</span>
                          <span>{categories.reduce((total, category) => total + (category.posts_count ?? 0), 0) || posts.length}</span>
                        </Link>
                        {visibleCategories.map((category) => {
                          const isActive = activeCategory === String(category.id);

                          return (
                            <Link
                              key={category.id}
                              href={generateStoreUrl(
                                'store.blog',
                                store,
                                searchTerm ? { category: category.id, search: searchTerm } : { category: category.id },
                              )}
                              className={`flex items-center justify-between rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
                                isActive
                                  ? 'bg-[var(--primary)] text-white'
                                  : 'bg-[#FFFAFA] text-gray-700 hover:bg-[var(--primary-light)] hover:text-[var(--primary)]'
                              }`}
                              preserveScroll
                            >
                              <span className="line-clamp-1">{category.name}</span>
                              <span>{category.posts_count ?? 0}</span>
                            </Link>
                          );
                        })}
                      </div>
                      </div>
                    )}

                    {recentPosts.length > 0 && (
                      <div className="mt-6 border-t border-[var(--primary-light)] pt-6">
                        <h2 className="mb-4 font-serif text-2xl leading-tight text-gray-900">Recent Notes</h2>
                      <div className="space-y-4">
                        {recentPosts.map((post) => (
                          <Link
                            key={post.id}
                            href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                            className="group grid grid-cols-[76px_1fr] gap-4 border-b border-[var(--primary-light)] pb-4 last:border-b-0 last:pb-0"
                          >
                            <div className="aspect-square overflow-hidden rounded-xl bg-stone-50">
                              <img
                                src={
                                  post.featured_image
                                    ? getImageUrl(post.featured_image)
                                    : `https://placehold.co/180x180/fdf2f8/be185d?text=${encodeURIComponent(post.title)}`
                                }
                                alt={post.title}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                onError={(event) => {
                                  (event.target as HTMLImageElement).src = `https://placehold.co/180x180/fdf2f8/be185d?text=${encodeURIComponent(post.title)}`;
                                }}
                              />
                            </div>
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--primary-light)]0">
                                {formatDate(post.published_at || post.created_at)}
                              </span>
                              <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-6 text-gray-900 transition-colors group-hover:text-[var(--primary)]">
                                {post.title}
                              </h3>
                            </div>
                          </Link>
                        ))}
                      </div>
                      </div>
                    )}
                  </div>
                </aside>

                <div className="lg:order-1">
                  <div className="mb-10 grid gap-5 md:grid-cols-[1fr_auto] md:items-end">
                    <div className="max-w-2xl">
                      <h2 className="font-serif text-3xl leading-tight text-gray-900 md:text-4xl">
                        {selectedCategory ? selectedCategory.name : 'Latest Beauty Reads'}
                      </h2>
                      <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500">
                        Skincare routines, beauty shopping advice, and practical guides for polished daily rituals.
                      </p>
                    </div>
                    <div className="flex flex-col items-start gap-4 md:items-end">
                      <div className="flex w-fit items-center gap-3 border-b border-[var(--primary-light)] pb-2">
                        <span className="font-serif text-4xl leading-none text-[var(--primary)]">{posts.length}</span>
                        <span className="text-xs font-bold uppercase tracking-[0.18em] text-gray-400">
                          {posts.length === 1 ? 'Article' : 'Articles'}
                        </span>
                      </div>
                      {(searchTerm || activeCategory) && (
                        <button
                          type="button"
                          onClick={clearFilters}
                          className="w-fit rounded-lg border border-[var(--primary-light)] bg-white px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[var(--primary)] transition-colors duration-300 hover:border-[var(--primary)] hover:bg-[var(--primary-light)]"
                        >
                          Clear Filters
                        </button>
                      )}
                    </div>
                  </div>

                  {posts.length > 0 ? (
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                      {posts.map((post) => (
                        <article
                          key={post.id}
                          className="group flex h-full flex-col rounded-2xl border border-[var(--primary-light)] bg-white p-3 transition-all duration-500 hover:border-[var(--primary-light)] hover:shadow-lg"
                        >
                          <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })} className="block">
                            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-stone-50">
                              <img
                                src={post.featured_image ? getImageUrl(post.featured_image) : `https://placehold.co/700x525/fdf2f8/be185d?text=${encodeURIComponent(post.title)}`}
                                alt={post.title}
                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                onError={(event) => {
                                  (event.target as HTMLImageElement).src = `https://placehold.co/700x525/fdf2f8/be185d?text=${encodeURIComponent(post.title)}`;
                                }}
                              />
                              {post.category && (
                                <span className="absolute left-3 top-3 rounded-md bg-white/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--primary)] shadow-sm">
                                  {post.category.name}
                                </span>
                              )}
                            </div>
                          </Link>

                          <div className="flex flex-1 flex-col px-2 pb-3 pt-4">
                            <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">
                              {post.author?.name && <span>{post.author.name}</span>}
                              {post.author?.name && <span className="h-1 w-1 rounded-full bg-[var(--primary-light)]"></span>}
                              <span>{formatDate(post.published_at || post.created_at)}</span>
                            </div>

                            <h3 className="font-serif text-2xl leading-tight text-gray-900 transition-colors duration-300 group-hover:text-[var(--primary)]">
                              <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}>{post.title}</Link>
                            </h3>

                            {post.excerpt && (
                              <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-500">
                                {post.excerpt}
                              </p>
                            )}

                            <Link
                              href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                              className="mt-auto pt-4 text-sm font-bold uppercase tracking-[0.16em] text-[var(--primary)] transition-colors duration-300 hover:text-[var(--primary)]"
                            >
                              Read Article
                            </Link>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-[var(--primary-light)] bg-[#FFFAFA] px-6 py-20 text-center">
                      <h2 className="mb-4 font-serif text-3xl text-gray-900">No articles found</h2>
                      <p className="mx-auto max-w-md text-sm leading-6 text-gray-500">
                        Try another search or category, then check back for new beauty journal updates.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </main>
      </StoreLayout>
    </>
  );
}

export default BeautyBlog;
