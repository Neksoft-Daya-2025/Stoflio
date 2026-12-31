import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Calendar, User, ChevronRight, Search } from 'lucide-react';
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

interface CarsBlogProps {
  posts: BlogPost[];
  categories?: BlogCategory[];
  currentCategory?: string | null;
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
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

export default function CarsBlog({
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
}: CarsBlogProps) {
  const [searchTerm, setSearchTerm] = useState(search || getCurrentParam('search'));
  const activeCategory = currentCategory || getCurrentParam('category');
  
  // Show all categories in the sidebar
  const visibleCategories = categories;
  // Show 4 recent posts in sidebar
  const recentPosts = useMemo(() => posts.slice(0, 4), [posts]);
  
  const selectedCategory = categories.find((category) => String(category.id) === activeCategory);
  const articleCount = selectedCategory ? selectedCategory.posts_count ?? 0 : posts.length;

  const applyFilters = (overrides: Record<string, string | number | null> = {}) => {
    const filters: Record<string, string | number> = {};
    const nextSearch = overrides.search !== undefined ? overrides.search : searchTerm;
    const nextCategory = overrides.category !== undefined ? overrides.category : activeCategory;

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
      <Head title={`Auto Journal - ${store.name}`} />
      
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
        {/* Banner & Breadcrumbs */}
        <section className="bg-[#111827]">
          <div className="container mx-auto px-4 py-8 lg:py-12">
            <nav className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] uppercase text-white/50 mb-8" aria-label="Breadcrumb">
              <Link href={generateStoreUrl('store.home', store)} className="hover:text-white transition-colors">
                HOME
              </Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white">BLOGS</span>
            </nav>
            
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h1 className="text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-none mb-2">
                  AUTO JOURNAL
                </h1>
                {selectedCategory && (
                  <p className="text-sm text-[#CC0000] font-bold tracking-[0.2em] uppercase">
                    {selectedCategory.name}
                  </p>
                )}
              </div>
              <div className="text-white/50 text-sm font-bold tracking-[0.1em] uppercase">
                <span className="text-white text-2xl font-black mr-2">{articleCount}</span>
                {articleCount === 1 ? 'ARTICLE' : 'ARTICLES'}
              </div>
            </div>
          </div>
        </section>

        {/* Main Content Area */}
        <section className="bg-white py-16 lg:py-24">
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
              
              {/* Left Column - Articles */}
              <div className="flex-1">
                {posts.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6">
                    {posts.map((post) => (
                      <article
                        key={post.id}
                        className="group bg-white border border-gray-200 hover:border-[#CC0000] transition-colors duration-300 rounded-none overflow-hidden flex flex-col md:flex-row shadow-sm hover:shadow-md"
                      >
                        <Link 
                          href={generateStoreUrl('store.blog.show', store, { slug: post.slug })} 
                          className="block md:w-[40%] shrink-0"
                        >
                          <div className="relative aspect-[2/1] md:h-full bg-[#111827] overflow-hidden">
                            <img
                              src={getImageUrl(post.featured_image) || `https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=800&q=80`}
                              alt={post.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 mix-blend-luminosity opacity-80 group-hover:mix-blend-normal group-hover:opacity-100"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = `https://placehold.co/800x600/111827/ffffff?text=${encodeURIComponent(post.title)}`;
                              }}
                            />
                            {/* Category Badge over image */}
                            {post.category && (
                              <div className="absolute top-4 left-4 bg-[#CC0000] text-white px-3 py-1.5 text-[10px] font-bold tracking-[0.1em] uppercase shadow-sm z-10">
                                {post.category.name}
                              </div>
                            )}
                          </div>
                        </Link>
                        
                        <div className="p-3 lg:p-5 flex flex-col flex-1">
                          <div className="flex items-center text-[#5A5A5A] text-xs font-bold tracking-widest uppercase mb-2">
                            <Calendar className="w-3.5 h-3.5 mr-2" strokeWidth={2} />
                            {formatDate(post.published_at || post.created_at)}
                            {post.author && (
                              <>
                                <span className="mx-3 text-gray-300">•</span>
                                <User className="w-3.5 h-3.5 mr-2" strokeWidth={2} />
                                <span className="line-clamp-1">{post.author.name}</span>
                              </>
                            )}
                          </div>
                          
                          <h2 className="text-lg lg:text-xl font-black text-[#111827] uppercase tracking-tight leading-tight mb-2 group-hover:text-[#CC0000] transition-colors">
                            <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}>
                              {post.title}
                            </Link>
                          </h2>
                          
                          {post.excerpt && (
                            <p className="text-[#5A5A5A] text-sm leading-relaxed mb-2 line-clamp-2">
                              {post.excerpt}
                            </p>
                          )}
                          
                          <div className="mt-auto pt-2">
                            <Link
                              href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                              className="inline-flex items-center text-[#CC0000] text-xs font-bold tracking-[0.1em] uppercase group-hover:tracking-[0.15em] transition-all duration-300"
                            >
                              READ FULL ARTICLE
                              <ChevronRight className="w-4 h-4 ml-1" strokeWidth={3} />
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="bg-gray-50 border border-gray-200 p-16 text-center">
                    <div className="w-16 h-16 bg-white mx-auto flex items-center justify-center mb-6">
                      <Search className="w-8 h-8 text-gray-400" />
                    </div>
                    <h2 className="text-2xl font-black text-[#111827] uppercase tracking-tight mb-2">NO ARTICLES FOUND</h2>
                    <p className="text-[#5A5A5A] text-sm max-w-md mx-auto">
                      Try adjusting your search or category filter to find what you're looking for.
                    </p>
                    {(searchTerm || activeCategory) && (
                      <button
                        onClick={() => {
                          setSearchTerm('');
                          applyFilters({ search: '', category: null });
                        }}
                        className="mt-8 px-6 py-3 bg-[#111827] hover:bg-[#CC0000] text-white text-xs font-bold tracking-[0.1em] uppercase transition-colors"
                      >
                        CLEAR ALL FILTERS
                      </button>
                    )}
                  </div>
                )}
              </div>
              
              {/* Right Column - Sidebar */}
              <aside className="w-full lg:w-[340px] shrink-0 lg:sticky lg:top-24 h-max">
                <div className="bg-gray-50 border border-gray-200 p-6 lg:p-8 space-y-10">
                  
                  {/* Search Widget */}
                  <div>
                    <h3 className="text-sm font-black text-[#111827] uppercase tracking-[0.1em] border-l-4 border-[#CC0000] pl-3 mb-6">
                      SEARCH
                    </h3>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        applyFilters({ search: searchTerm });
                      }}
                      className="relative"
                    >
                      <input
                        type="search"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Keyword..."
                        className="w-full bg-white border border-gray-200 px-4 py-3 text-sm text-[#111827] focus:outline-none focus:border-[#CC0000] transition-colors rounded-none placeholder:text-gray-400"
                      />
                    </form>
                  </div>

                  {/* Categories Widget */}
                  {visibleCategories.length > 0 && (
                    <div>
                      <h3 className="text-sm font-black text-[#111827] uppercase tracking-[0.1em] border-l-4 border-[#CC0000] pl-3 mb-6">
                        CATEGORIES
                      </h3>
                      <ul className="space-y-2">
                        <li>
                          <Link
                            href={generateStoreUrl('store.blog', store, searchTerm ? { search: searchTerm } : {})}
                            className={`flex items-center justify-between px-3 py-2.5 text-xs font-bold tracking-widest uppercase transition-all duration-200 ${!activeCategory ? 'bg-[#CC0000] text-white' : 'bg-white text-[#5A5A5A] hover:bg-[#CC0000] hover:text-white border border-gray-100'}`}
                          >
                            <span>ALL</span>
                            <span>({categories.reduce((acc, cat) => acc + (cat.posts_count || 0), 0) || posts.length})</span>
                          </Link>
                        </li>
                        {visibleCategories.map((category) => (
                          <li key={category.id}>
                            <Link
                              href={generateStoreUrl('store.blog', store, searchTerm ? { category: category.id, search: searchTerm } : { category: category.id })}
                              className={`flex items-center justify-between px-3 py-2.5 text-xs font-bold tracking-widest uppercase transition-all duration-200 ${String(category.id) === activeCategory ? 'bg-[#CC0000] text-white' : 'bg-white text-[#5A5A5A] hover:bg-[#CC0000] hover:text-white border border-gray-100'}`}
                            >
                              <span>{category.name}</span>
                              <span>({category.posts_count || 0})</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Recent Posts Widget */}
                  {recentPosts.length > 0 && (
                    <div>
                      <h3 className="text-sm font-black text-[#111827] uppercase tracking-[0.1em] border-l-4 border-[#CC0000] pl-3 mb-6">
                        RECENT POSTS
                      </h3>
                      <div className="space-y-5">
                        {recentPosts.map((post) => (
                          <Link
                            key={post.id}
                            href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                            className="group flex items-start gap-4"
                          >
                            <div className="w-20 h-20 shrink-0 bg-[#111827] overflow-hidden">
                              <img
                                src={getImageUrl(post.featured_image)}
                                alt={post.title}
                                className="w-full h-full object-cover mix-blend-luminosity opacity-80 group-hover:scale-110 group-hover:mix-blend-normal group-hover:opacity-100 transition-all duration-500"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://placehold.co/160x160/111827/ffffff?text=IMG`;
                                }}
                              />
                            </div>
                            <div className="flex-1 pt-1">
                              <div className="text-[10px] text-[#CC0000] font-bold tracking-[0.1em] uppercase mb-1">
                                {formatDate(post.published_at || post.created_at)}
                              </div>
                              <h4 className="text-sm font-black text-[#111827] uppercase tracking-tight leading-snug line-clamp-2 group-hover:text-[#CC0000] transition-colors">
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
              
            </div>
          </div>
        </section>
      </StoreLayout>
    </>
  );
}