import React, { useState } from 'react';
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

interface BlogPostData {
  id: number;
  title: string;
  content: string;
  excerpt?: string;
  slug: string;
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
  meta_title?: string;
  meta_description?: string;
  focus_keyword?: string;
  index_in_search?: boolean;
}

interface RelatedPost {
  id: number;
  title: string;
  slug: string;
  featured_image?: string;
  published_at?: string;
  created_at?: string;
}

interface CarsBlogPostProps {
  post: BlogPostData;
  categories?: BlogCategory[];
  recentPosts?: RelatedPost[];
  relatedPosts?: RelatedPost[];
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

export default function CarsBlogPost({
  post,
  categories = [],
  recentPosts = [],
  relatedPosts = [],
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: CarsBlogPostProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const visibleCategories = categories;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.get(generateStoreUrl('store.blog', store), { search: searchTerm.trim() }, {
        preserveScroll: true,
      });
    }
  };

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
        {/* Page Banner & Breadcrumbs - matching CarsBlog style */}
        <section className="bg-[#111827]">
          <div className="container mx-auto px-4 py-8 lg:py-12">
            <nav className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] uppercase text-white/50 mb-8" aria-label="Breadcrumb">
              <Link href={generateStoreUrl('store.home', store)} className="hover:text-white transition-colors">
                HOME
              </Link>
              <ChevronRight className="w-3 h-3" />
              <Link href={generateStoreUrl('store.blog', store)} className="hover:text-white transition-colors">
                BLOGS
              </Link>
              {post?.category && (
                <>
                  <ChevronRight className="w-3 h-3" />
                  <Link href={generateStoreUrl('store.blog', store) + '?category=' + post.category.id} className="hover:text-white transition-colors">
                    {post.category.name}
                  </Link>
                </>
              )}
              <ChevronRight className="w-3 h-3" />
              <span className="text-white line-clamp-1">{post?.title}</span>
            </nav>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h1 className="text-3xl lg:text-5xl font-black text-white uppercase tracking-tight leading-tight mb-2 max-w-4xl">
                  {post?.title}
                </h1>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content & Sidebar */}
        <section className="bg-white py-16 lg:py-24">
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-start">
              
              {/* Left Column - Article Content */}
              <div className="flex-1 w-full bg-white border border-gray-200">
                {/* Featured Image */}
                {post?.featured_image && (
                  <div className="w-full aspect-[16/7] overflow-hidden bg-[#111827]">
                    <img
                      src={getImageUrl(post.featured_image)}
                      alt={post?.title || 'Article Image'}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://placehold.co/1200x500/111827/ffffff?text=${encodeURIComponent(post?.title || 'Article')}`;
                      }}
                    />
                  </div>
                )}

                {/* Meta Header */}
                <div className="border-b border-gray-200 p-6 md:p-8 bg-white">
                  <div className="flex flex-wrap items-center gap-4 md:gap-6">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 bg-[#F5F5F5] text-[#111827] flex items-center justify-center rounded-none shrink-0">
                        <User className="w-4 h-4" strokeWidth={3} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] text-[#5A5A5A] font-bold tracking-[0.1em] uppercase">Author</div>
                        <div className="text-sm font-black text-[#111827] uppercase tracking-wide truncate">{post?.author?.name || 'Auto Expert'}</div>
                      </div>
                    </div>
                    
                    <div className="w-px h-10 bg-gray-200 hidden sm:block"></div>
                    
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 bg-[#F5F5F5] text-[#111827] flex items-center justify-center rounded-none shrink-0">
                        <Calendar className="w-4 h-4" strokeWidth={3} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] text-[#5A5A5A] font-bold tracking-[0.1em] uppercase">Published</div>
                        <div className="text-sm font-black text-[#111827] uppercase tracking-wide truncate">{formatDate(post?.published_at || post?.created_at)}</div>
                      </div>
                    </div>

                    {post?.category && (
                      <>
                        <div className="w-px h-10 bg-gray-200 hidden sm:block"></div>
                        <div className="inline-block bg-[#CC0000] text-white px-3 py-1.5 text-[10px] font-bold tracking-[0.1em] uppercase whitespace-nowrap">
                          {post.category.name}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Article Body */}
                <div className="p-8 md:p-12 lg:p-16">
                  {post?.excerpt && (
                    <div className="mb-10 p-6 bg-[#F5F5F5] border-l-4 border-[#CC0000]">
                      <p className="text-[#111827] text-lg font-medium leading-relaxed italic">
                        {post.excerpt}
                      </p>
                    </div>
                  )}

                  <div 
                    className="prose prose-lg max-w-none prose-headings:font-black prose-headings:text-[#111827] prose-headings:uppercase prose-headings:tracking-tight prose-p:text-[#5A5A5A] prose-p:leading-relaxed prose-a:text-[#CC0000] prose-a:font-bold prose-a:no-underline hover:prose-a:underline prose-img:rounded-none prose-img:border prose-img:border-gray-200 prose-blockquote:border-l-4 prose-blockquote:border-[#CC0000] prose-blockquote:bg-[#F5F5F5] prose-blockquote:p-6 prose-blockquote:not-italic prose-blockquote:text-[#111827] prose-blockquote:font-medium marker:text-[#CC0000]"
                    dangerouslySetInnerHTML={{ __html: post?.content || '' }}
                  />
                </div>
              </div>

              {/* Right Column - Sidebar (Matching CarsBlog) */}
              <aside className="w-full lg:w-[340px] shrink-0 lg:sticky lg:top-24 h-max">
                <div className="bg-gray-50 border border-gray-200 p-6 lg:p-8 space-y-10">
                  
                  {/* Search Widget */}
                  <div>
                    <h3 className="text-sm font-black text-[#111827] uppercase tracking-[0.1em] border-l-4 border-[#CC0000] pl-3 mb-6">
                      SEARCH
                    </h3>
                    <form onSubmit={handleSearch} className="relative">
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
                            href={generateStoreUrl('store.blog', store)}
                            className="flex items-center justify-between px-3 py-2.5 text-xs font-bold tracking-widest uppercase transition-all duration-200 bg-white text-[#5A5A5A] hover:bg-[#CC0000] hover:text-white border border-gray-100"
                          >
                            <span>ALL</span>
                            <span>({categories.reduce((acc, cat) => acc + (cat.posts_count || 0), 0)})</span>
                          </Link>
                        </li>
                        {visibleCategories.map((category) => (
                          <li key={category.id}>
                            <Link
                              href={generateStoreUrl('store.blog', store, { category: category.id })}
                              className={`flex items-center justify-between px-3 py-2.5 text-xs font-bold tracking-widest uppercase transition-all duration-200 ${post?.category?.id === category.id ? 'bg-[#CC0000] text-white' : 'bg-white text-[#5A5A5A] hover:bg-[#CC0000] hover:text-white border border-gray-100'}`}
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
                        LATEST ENTRIES
                      </h3>
                      <div className="space-y-5">
                        {recentPosts.map((rPost) => (
                          <Link
                            key={rPost.id}
                            href={generateStoreUrl('store.blog.show', store, { slug: rPost.slug })}
                            className="group flex items-start gap-4"
                          >
                            <div className="w-20 h-20 shrink-0 bg-[#111827] overflow-hidden">
                              <img
                                src={getImageUrl(rPost.featured_image)}
                                alt={rPost.title}
                                className="w-full h-full object-cover mix-blend-luminosity opacity-80 group-hover:scale-110 group-hover:mix-blend-normal group-hover:opacity-100 transition-all duration-500"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://placehold.co/160x160/111827/ffffff?text=IMG`;
                                }}
                              />
                            </div>
                            <div className="flex-1 pt-1">
                              <div className="text-[10px] text-[#CC0000] font-bold tracking-[0.1em] uppercase mb-1">
                                {formatDate(rPost.published_at || rPost.created_at)}
                              </div>
                              <h4 className="text-sm font-black text-[#111827] uppercase tracking-tight leading-snug line-clamp-2 group-hover:text-[#CC0000] transition-colors">
                                {rPost.title}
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

        {/* Related Posts Bottom Section */}
        {relatedPosts.length > 0 && (
          <section className="bg-white py-16 lg:py-24 border-t border-gray-200">
            <div className="container mx-auto px-4">
              <div className="flex items-center justify-between mb-12">
                <h2 className="text-3xl lg:text-4xl font-black text-[#111827] uppercase tracking-tight">
                  RELATED ARTICLES
                </h2>
                <Link
                  href={generateStoreUrl('store.blog', store, post?.category ? { category: post.category.id } : {})}
                  className="hidden md:flex items-center text-[#CC0000] text-sm font-bold tracking-[0.1em] uppercase group"
                >
                  VIEW ALL
                  <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {relatedPosts.slice(0, 3).map((rPost) => (
                  <article
                    key={rPost.id}
                    className="group bg-[#F5F5F5] border border-transparent hover:border-[#CC0000] transition-colors duration-300 rounded-none overflow-hidden flex flex-col"
                  >
                    <Link href={generateStoreUrl('store.blog.show', store, { slug: rPost.slug })} className="block">
                      <div className="relative aspect-[16/10] bg-[#111827] overflow-hidden">
                        <img
                          src={getImageUrl(rPost.featured_image)}
                          alt={rPost.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 mix-blend-luminosity opacity-80 group-hover:mix-blend-normal group-hover:opacity-100"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://placehold.co/800x500/111827/ffffff?text=${encodeURIComponent(rPost.title)}`;
                          }}
                        />
                      </div>
                    </Link>
                    <div className="p-8 flex flex-col flex-1">
                      <div className="flex items-center text-[#5A5A5A] text-[10px] font-bold tracking-[0.1em] uppercase mb-4">
                        <Calendar className="w-3.5 h-3.5 mr-1.5" strokeWidth={2} />
                        {formatDate(rPost.published_at || rPost.created_at)}
                      </div>
                      
                      <h3 className="text-xl font-black text-[#111827] uppercase tracking-tight leading-snug mb-4 group-hover:text-[#CC0000] transition-colors line-clamp-2">
                        <Link href={generateStoreUrl('store.blog.show', store, { slug: rPost.slug })}>
                          {rPost.title}
                        </Link>
                      </h3>
                      
                      <div className="mt-auto pt-2">
                        <Link
                          href={generateStoreUrl('store.blog.show', store, { slug: rPost.slug })}
                          className="inline-flex items-center text-[#CC0000] text-[10px] font-bold tracking-[0.1em] uppercase group-hover:tracking-[0.15em] transition-all duration-300"
                        >
                          READ MORE
                          <ChevronRight className="w-3 h-3 ml-1" strokeWidth={3} />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}
      </StoreLayout>
    </>
  );
}