import { Head, Link, router } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Search } from 'lucide-react';
import { FormEvent, useState } from 'react';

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
  content?: string;
  featured_image?: string;
  published_at?: string;
  created_at?: string;
  author?: {
    id?: number;
    name: string;
  };
  category?: BlogCategory;
}

interface JewelryBlogProps {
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
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const getCurrentParam = (key: string) => {
  if (typeof window === 'undefined') {
    return '';
  }

  return new URLSearchParams(window.location.search).get(key) || '';
};

export default function JewelryBlog({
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
}: JewelryBlogProps) {
  const [searchTerm, setSearchTerm] = useState(search || getCurrentParam('search'));
  const activeCategory = currentCategory ? String(currentCategory) : getCurrentParam('category');
  const visibleCategories = categories.slice(0, 5);
  const recentPosts = posts.slice(0, 4);
  const selectedCategory = categories.find((category) => String(category.id) === activeCategory);
  const totalPostCount = categories.reduce((total, category) => total + (category.posts_count ?? 0), 0) || posts.length;
  const categoryPostCount = selectedCategory ? selectedCategory.posts_count ?? 0 : totalPostCount;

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
    router.get(generateStoreUrl('store.blog', store), {}, {
      preserveScroll: true,
      preserveState: true,
    });
  };

  return (
    <>
      <Head title={`Luxury Journal - ${store.name || 'Store'}`} />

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
        <main className="min-h-screen bg-white">
          <div className="border-b border-[#0D3830]/10 bg-[#EAE0CB] py-4">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#0D3830]/60">
                <Link href={generateStoreUrl('store.home', store)} className="font-semibold transition-colors hover:text-[#0D3830]">
                  Home
                </Link>
                <span className="h-px w-5 bg-[#0D3830]/25" />
                <span className="font-semibold text-[#0D3830]">Blogs</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[#0D3830]/10 bg-[#0D3830] py-10 lg:py-14">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="grid grid-cols-1 gap-7 lg:grid-cols-[1fr_auto_1fr] lg:items-end">
                <div className="hidden lg:block" />
                <h1 className="text-center font-serif text-4xl leading-tight text-[#EAE0CB] md:text-5xl">
                  Luxury Journal
                </h1>
                <div className="flex justify-center gap-5 pt-5 lg:justify-end lg:pt-0 lg:pl-8">
                  <div className="border-r border-[#EAE0CB]/20 pr-5">
                    <span className="block font-serif text-3xl leading-none text-[#EAE0CB]">{categoryPostCount}</span>
                    <span className="mt-1 block text-sm font-semibold text-[#EAE0CB]/65">Articles</span>
                  </div>
                  <div>
                    <span className="block font-serif text-3xl leading-none text-[#EAE0CB]">{visibleCategories.length}</span>
                    <span className="mt-1 block text-sm font-semibold text-[#EAE0CB]/65">Topics</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="py-16 lg:py-24">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="grid grid-cols-1 gap-12 xl:grid-cols-[minmax(0,1fr)_330px]">
                <aside className="xl:order-2 xl:sticky xl:top-28 xl:self-start">
                  <div className="border border-[#0D3830]/15 bg-white p-6">
                    <div className="flex items-center justify-between gap-4">
                      <h2 className="font-serif text-2xl text-[#0D3830]">Journal Index</h2>
                      {(searchTerm || activeCategory) && (
                        <button
                          type="button"
                          onClick={clearFilters}
                          className="shrink-0 text-xs font-medium text-[#0D3830] underline decoration-[#0D3830]/25 underline-offset-4 transition-opacity hover:opacity-70"
                        >
                          Clear
                        </button>
                      )}
                    </div>

                    <form onSubmit={submitSearch} className="mt-5">
                      <label htmlFor="jewelry-blog-search" className="sr-only">
                        Search articles
                      </label>
                      <div className="flex border border-[#0D3830]/15 bg-white focus-within:border-[#0D3830]">
                        <Search className="mt-3.5 ml-4 h-4 w-4 shrink-0 text-[#0D3830]/45" />
                        <input
                          id="jewelry-blog-search"
                          type="search"
                          value={searchTerm}
                          onChange={(event) => setSearchTerm(event.target.value)}
                          placeholder="Search journal"
                          className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm font-light text-[#0D3830] outline-none placeholder:text-stone-400"
                        />
                      </div>
                    </form>

                    {visibleCategories.length > 0 && (
                      <div className="mt-6 border-t border-[#0D3830]/10 pt-5">
                        <h3 className="font-serif text-lg text-[#0D3830]">Topics</h3>
                        <div className="mt-3">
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
                                className={`flex items-center justify-between py-1.5 text-sm transition-colors ${
                                  isActive ? 'text-[#0D3830]' : 'text-stone-500 hover:text-[#0D3830]'
                                }`}
                                preserveScroll
                              >
                                <span className="line-clamp-1 font-medium">{category.name}</span>
                                <span className="font-serif text-base">{category.posts_count ?? 0}</span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {recentPosts.length > 0 && (
                      <div className="mt-8 border-t border-[#0D3830]/10 pt-7">
                        <h3 className="font-serif text-lg text-[#0D3830]">Recently Added</h3>
                        <div className="mt-5 space-y-5">
                          {recentPosts.map((post) => (
                            <Link
                              key={post.id}
                              href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                              className="group grid grid-cols-[72px_1fr] gap-4"
                            >
                              <div className="aspect-[4/3] overflow-hidden bg-[#EAE0CB]">
                                <img
                                  src={
                                    post.featured_image
                                      ? getImageUrl(post.featured_image)
                                      : `https://placehold.co/180x135/EAE0CB/0D3830?text=${encodeURIComponent(post.title)}`
                                  }
                                  alt={post.title}
                                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                  onError={(event) => {
                                    (event.target as HTMLImageElement).src = `https://placehold.co/180x135/EAE0CB/0D3830?text=${encodeURIComponent(post.title)}`;
                                  }}
                                  loading="lazy"
                                />
                              </div>
                              <div>
                                <p className="text-xs font-light text-[#0D3830]/55">
                                  {formatDate(post.published_at || post.created_at)}
                                </p>
                                <h4 className="mt-1 line-clamp-2 font-serif text-base leading-tight text-[#0D3830] transition-opacity group-hover:opacity-70">
                                  {post.title}
                                </h4>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                </aside>

                <div className="min-w-0 xl:order-1">

                  {posts.length > 0 ? (
                    <div className="divide-y divide-[#0D3830]/12">
                      {posts.map((post) => (
                        <article
                          key={post.id}
                          className="group grid grid-cols-1 bg-white py-7 transition-colors duration-500 md:grid-cols-[260px_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)]"
                        >
                          <Link
                            href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                            className="block overflow-hidden bg-[#EAE0CB]"
                          >
                            <div className="aspect-[4/3] h-full">
                              <img
                                src={
                                  post.featured_image
                                    ? getImageUrl(post.featured_image)
                                    : `https://placehold.co/520x390/EAE0CB/0D3830?text=${encodeURIComponent(post.title)}`
                                }
                                alt={post.title}
                                className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
                                onError={(event) => {
                                  (event.target as HTMLImageElement).src = `https://placehold.co/520x390/EAE0CB/0D3830?text=${encodeURIComponent(post.title)}`;
                                }}
                                loading="lazy"
                              />
                            </div>
                          </Link>

                          <div className="flex min-w-0 flex-col justify-between px-0 pt-6 md:px-7 md:py-2 lg:px-9">
                            <div>
                              <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-light text-[#0D3830]/55">
                                {post.category?.name && <span>{post.category.name}</span>}
                                {post.category?.name && <span className="h-px w-6 bg-[#0D3830]/25"></span>}
                                <span>{formatDate(post.published_at || post.created_at)}</span>
                              </div>

                              <h3 className="max-w-3xl font-serif text-2xl leading-tight text-[#0D3830] md:text-3xl">
                                <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })} className="transition-opacity hover:opacity-70">
                                  {post.title}
                                </Link>
                              </h3>

                              <p className="mt-4 line-clamp-3 max-w-3xl text-sm font-light leading-7 text-stone-500">
                                {post.excerpt || `${post.content?.replace(/<[^>]*>?/gm, '').slice(0, 150) || ''}...`}
                              </p>
                            </div>

                            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#0D3830]/10 pt-5">
                              {post.author?.name ? (
                                <span className="text-sm font-light text-stone-500">By {post.author.name}</span>
                              ) : (
                                <span />
                              )}
                              <Link
                                href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                                className="inline-flex items-center text-sm font-medium text-[#0D3830] transition-opacity hover:opacity-70"
                              >
                                Read Article
                                <span className="ml-3">→</span>
                              </Link>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="border border-[#0D3830]/15 bg-white px-6 py-20 text-center">
                      <h3 className="font-serif text-3xl text-[#0D3830]">{searchTerm ? 'No matching articles' : 'No articles available'}</h3>
                      <p className="mx-auto mt-3 max-w-md text-sm font-light leading-6 text-stone-500">
                        {searchTerm ? 'Try a different search or clear the filters to browse every journal entry.' : 'Fresh jewelry stories will appear here soon.'}
                      </p>
                      {searchTerm && (
                        <button
                          type="button"
                          onClick={clearFilters}
                          className="mt-7 border border-[#0D3830] px-8 py-3 text-sm font-medium text-[#0D3830] transition-colors duration-500 hover:bg-[#0D3830] hover:text-[#EAE0CB]"
                        >
                          Clear Search
                        </button>
                      )}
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
