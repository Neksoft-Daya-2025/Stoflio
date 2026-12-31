import StoreLayout from '@/layouts/StoreLayout';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, ChevronRight, Search } from 'lucide-react';
import React from 'react';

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

interface FurnitureBlogProps {
  posts: BlogPost[];
  categories?: BlogCategory[];
  store: any;
  storeContent?: any;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  customPages?: any[];
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const getCurrentParam = (key: string) => (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get(key) || '' : '');

export default function FurnitureBlog({
  posts = [],
  categories = [],
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: FurnitureBlogProps) {
  const currentCategory = getCurrentParam('category');

  return (
    <>
      <Head title={`Design Journal - ${store.name || 'Store'}`} />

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
          {/* Breadcrumb Navigation */}
          <section className="border-b border-[#2C2A28]/5 bg-[#F5F2EC]/50 py-4">
            <div className="container mx-auto px-6 lg:px-12">
              <nav className="flex items-center text-sm font-light">
                <Link href={generateStoreUrl('store.home', store)} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors">
                  Home
                </Link>
                <span className="mx-3 text-[#2C2A28]/30 font-light">/</span>
                <span className="text-[#2C2A28]">Blogs</span>
              </nav>
            </div>
          </section>

          {/* Banner Section */}
          <section className="bg-[#2C2A28] py-12 lg:py-16">
            <div className="container mx-auto px-6 lg:px-12 text-center">
              <h1 className="text-3xl lg:text-5xl font-serif text-[#F5F2EC]">
                Design Journal
              </h1>
            </div>
          </section>

          <section className="py-16 lg:py-24">
            <div className="container mx-auto px-6 lg:px-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
                
                {/* Main Articles List */}
                <div className="lg:col-span-8">
                  {posts.length > 0 ? (
                    <div className="flex flex-col divide-y divide-[#2C2A28]/8">
                      {posts.map((post) => (
                        <article key={post.id} className="group py-8 first:pt-0 last:pb-0">
                          <Link
                            href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                            className="flex flex-col sm:flex-row gap-6 lg:gap-8"
                          >
                            {/* Image */}
                            <div className="sm:w-56 lg:w-64 shrink-0 aspect-[4/3] sm:aspect-auto sm:h-44 rounded-2xl overflow-hidden bg-[#F5F2EC]">
                              <img
                                src={post.featured_image ? getImageUrl(post.featured_image) : `https://placehold.co/600x400/2C2A28/F5F2EC?text=${encodeURIComponent(post.title)}`}
                                alt={post.title}
                                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                                onError={(event) => {
                                  (event.target as HTMLImageElement).src = `https://placehold.co/600x400/2C2A28/F5F2EC?text=${encodeURIComponent(post.title)}`;
                                }}
                              />
                            </div>

                            {/* Content */}
                            <div className="flex flex-col justify-between flex-1 min-w-0">
                              <div>
                                {post.category && (
                                  <span className="inline-block mb-3 text-xs font-medium text-[#9A7E64]">
                                    {post.category.name}
                                  </span>
                                )}
                                <h3 className="font-serif text-xl lg:text-2xl text-[#2C2A28] leading-snug mb-2 line-clamp-2 group-hover:text-[#9A7E64] transition-colors duration-300">
                                  {post.title}
                                </h3>
                                {post.excerpt && (
                                  <p className="text-sm text-[#2C2A28]/55 font-light leading-relaxed line-clamp-2">
                                    {post.excerpt}
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#2C2A28]/8">
                                <div className="flex items-center gap-3 text-sm text-[#2C2A28]/50 font-light">
                                  <span>{formatDate(post.published_at)}</span>
                                  {post.author && (
                                    <>
                                      <span className="w-1 h-1 rounded-full bg-[#9A7E64]/50"></span>
                                      <span>{post.author.name}</span>
                                    </>
                                  )}
                                </div>
                                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A7E64] group-hover:text-[#2C2A28] transition-colors duration-300 shrink-0">
                                  Read
                                  <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform duration-300" />
                                </span>
                              </div>
                            </div>
                          </Link>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-[2rem] border border-[#2C2A28]/10 bg-[#F5F2EC]/30 px-6 py-24 text-center">
                      <h2 className="mb-4 text-3xl font-serif text-[#2C2A28]">No articles found</h2>
                      <p className="mx-auto max-w-xl text-[#2C2A28]/60 font-light">
                        Try a different search or category, or check back soon for new interior design inspiration.
                      </p>
                    </div>
                  )}
                </div>

                {/* Sidebar */}
                <aside className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
                  
                  <div className="bg-[#F5F2EC]/50 rounded-[2rem] p-8 border border-[#2C2A28]/5">
                    
                    {/* Search */}
                    <div className="mb-8">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-serif text-[#2C2A28]">Search</h3>
                        {getCurrentParam('search') && (
                          <Link
                            href={generateStoreUrl('store.blog', store)}
                            className="text-xs font-light text-[#9A7E64] hover:text-[#2C2A28] transition-colors"
                          >
                            Clear ✕
                          </Link>
                        )}
                      </div>
                      <form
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
                          placeholder="Search articles..."
                          className="w-full bg-white border-none rounded-[2rem] px-6 p-2.5 font-light text-[#2C2A28] placeholder:text-[#2C2A28]/40 focus:ring-1 focus:ring-[#9A7E64] transition-all"
                        />
                      </form>
                    </div>

                    {/* Categories */}
                    {categories && categories.length > 0 && (
                      <div className="mb-8">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-xl font-serif text-[#2C2A28]">Categories</h3>
                          {currentCategory && (
                            <Link
                              href={generateStoreUrl('store.blog', store)}
                              className="text-xs font-light text-[#9A7E64] hover:text-[#2C2A28] transition-colors"
                              preserveScroll
                            >
                              Clear ✕
                            </Link>
                          )}
                        </div>
                        <div className="flex flex-col">
                          <Link
                            href={generateStoreUrl('store.blog', store)}
                            className={`flex items-center justify-between p-0.5 transition-colors ${
                              !currentCategory
                                ? 'text-[#9A7E64] font-medium'
                                : 'text-[#2C2A28]/70 hover:text-[#9A7E64]'
                            }`}
                            preserveScroll
                          >
                            <span className="font-light">All Articles</span>
                            <span className="text-sm opacity-60">({posts.length})</span>
                          </Link>
                          {categories.map((category) => {
                            const isActive = currentCategory === String(category.id);
                            return (
                              <Link
                                key={category.id}
                                href={generateStoreUrl('store.blog', store, { category: category.id })}
                                className={`flex items-center justify-between p-0.5 transition-colors ${
                                  isActive
                                    ? 'text-[#9A7E64] font-medium'
                                    : 'text-[#2C2A28]/70 hover:text-[#9A7E64]'
                                }`}
                                preserveScroll
                              >
                                <span className="font-light">{category.name}</span>
                                <span className="text-sm opacity-60">({category.posts_count ?? 0})</span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Recent Posts */}
                    {posts && posts.length > 0 && (
                      <div>
                        <h3 className="text-xl font-serif text-[#2C2A28] mb-6">Recent Posts</h3>
                        <div className="space-y-4">
                          {posts.slice(0, 3).map((recent) => (
                            <Link
                              key={recent.id}
                              href={generateStoreUrl('store.blog.show', store, { slug: recent.slug })}
                              className="group flex gap-4 items-center"
                            >
                              <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0">
                                <img
                                  src={recent.featured_image ? getImageUrl(recent.featured_image) : `https://placehold.co/200x200/2C2A28/F5F2EC?text=${encodeURIComponent(recent.title)}`}
                                  alt={recent.title}
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = `https://placehold.co/200x200/2C2A28/F5F2EC?text=${encodeURIComponent(recent.title)}`;
                                  }}
                                />
                              </div>
                              <div>
                                <h4 className="font-serif text-[#2C2A28] text-sm line-clamp-2 leading-snug mb-1 group-hover:text-[#9A7E64] transition-colors">
                                  {recent.title}
                                </h4>
                                <span className="text-[#2C2A28]/50 text-xs font-light">
                                  {formatDate(recent.published_at)}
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
          </section>
        </main>
      </StoreLayout>
    </>
  );
}