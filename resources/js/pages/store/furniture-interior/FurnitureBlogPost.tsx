import StoreLayout from '@/layouts/StoreLayout';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, router } from '@inertiajs/react';
import { ChevronRight, Search, ArrowRight } from 'lucide-react';
import React from 'react';

interface BlogPost {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featured_image: string;
  published_at: string;
  author?: {
    id: number;
    name: string;
  };
  category?: {
    id: number;
    name: string;
  };
  tags?: Array<{
    id: number;
    name: string;
    slug: string;
  }>;
  meta_title?: string;
  meta_description?: string;
  focus_keyword?: string;
  index_in_search?: boolean;
}

interface FurnitureBlogPostProps {
  post: BlogPost;
  relatedPosts: BlogPost[];
  recentPosts: BlogPost[];
  categories: Array<{
    id: number;
    name: string;
    posts_count: number;
  }>;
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

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const getCurrentParam = (key: string) => (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get(key) || '' : '');

export default function FurnitureBlogPost({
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
}: FurnitureBlogPostProps) {
  const currentCategory = getCurrentParam('category');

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
        customPages={customPages.length > 0 ? customPages : undefined}
        storeContent={storeContent}
        storeId={store.id}
        theme={store.theme}
      >
        <main className="min-h-screen bg-white">
          
          {/* Breadcrumb Navigation */}
          <section className="border-b border-[#2C2A28]/5 bg-[#F5F2EC]/50 py-4">
            <div className="container mx-auto px-6 lg:px-12">
              <nav className="flex items-center text-sm font-light min-w-0">
                <Link href={generateStoreUrl('store.home', store)} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors shrink-0">
                  Home
                </Link>
                <span className="mx-3 text-[#2C2A28]/30 font-light shrink-0">/</span>
                <Link href={generateStoreUrl('store.blog', store)} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors shrink-0">Blogs</Link>
                <span className="mx-3 text-[#2C2A28]/30 font-light shrink-0">/</span>
                {post?.category && (
                  <>
                    <Link href={generateStoreUrl('store.blog', store, { category: post.category.id })} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors shrink-0">{post.category.name}</Link>
                    <span className="mx-3 text-[#2C2A28]/30 font-light shrink-0">/</span>
                  </>
                )}
                <span className="text-[#2C2A28] font-light min-w-0 truncate">{post.title}</span>
              </nav>
            </div>
          </section>

          {/* Banner Section */}
          <section className="bg-[#2C2A28] py-12 lg:py-16">
            <div className="container mx-auto px-6 lg:px-12 text-center">
              <h1 className="text-2xl lg:text-4xl font-serif text-[#F5F2EC] max-w-4xl mx-auto">
                {post.title}
              </h1>
            </div>
          </section>

          <section className="py-16 lg:py-24">
            <div className="container mx-auto px-6 lg:px-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
                
                {/* Main Article Content */}
                <div className="lg:col-span-8">
                  <article>
                    {/* Featured Image — Full Width at Top */}
                    {post.featured_image && (
                      <div className="w-full aspect-video rounded-[2rem] overflow-hidden mb-8">
                        <img
                          src={getImageUrl(post.featured_image)}
                          alt={post.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://placehold.co/1200x600/2C2A28/F5F2EC?text=${encodeURIComponent(post.title)}`;
                          }}
                        />
                      </div>
                    )}

                    {/* Meta Bar: Category · Date · Author */}
                    <div className="flex flex-wrap items-center gap-3 mb-5">
                      {post.category && (
                        <span className="px-3 py-1 rounded-full bg-[#9A7E64]/10 text-[#9A7E64] text-xs font-medium">
                          {post.category.name}
                        </span>
                      )}
                      <span className="text-[#2C2A28]/40 text-xs font-light">·</span>
                      <span className="text-[#2C2A28]/50 text-xs font-light">{formatDate(post.published_at)}</span>
                      {post.author && (
                        <>
                          <span className="text-[#2C2A28]/40 text-xs font-light">·</span>
                          <span className="text-[#2C2A28]/50 text-xs font-light">By {post.author.name}</span>
                        </>
                      )}
                    </div>

                    {/* Title */}
                    <h1 className="font-serif text-3xl lg:text-4xl text-[#2C2A28] leading-tight mb-6">
                      {post.title}
                    </h1>

                    {/* Excerpt / Short Description */}
                    {post.excerpt && (
                      <div className="border-l-2 border-[#9A7E64] pl-5 mb-8 bg-[#F5F2EC]/40 py-4 pr-4 rounded-r-xl">
                        <p className="text-[#2C2A28]/70 font-light text-base leading-relaxed italic">
                          {post.excerpt}
                        </p>
                      </div>
                    )}

                    {/* Rich Content */}
                    <div className="prose prose-base lg:prose-lg prose-headings:font-serif prose-headings:text-[#2C2A28] prose-headings:font-normal prose-p:text-[#2C2A28]/70 prose-p:font-light prose-p:leading-relaxed prose-a:text-[#9A7E64] hover:prose-a:text-[#2C2A28] prose-img:rounded-2xl prose-strong:text-[#2C2A28] max-w-none mb-10">
                      <div dangerouslySetInnerHTML={{ __html: post.content }} />
                    </div>

                    {/* Tags */}
                    {post.tags && post.tags.length > 0 && (
                      <div className="pt-6 border-t border-[#2C2A28]/8 flex flex-wrap items-center gap-2">
                        <span className="text-[#2C2A28]/50 text-xs font-light mr-1">Tags:</span>
                        {post.tags.map(tag => (
                          <Link
                            key={tag.id}
                            href={generateStoreUrl('store.blog', store, { search: tag.name })}
                            className="px-3 py-1.5 bg-[#F5F2EC] hover:bg-[#9A7E64] hover:text-white text-[#2C2A28]/70 rounded-full text-xs font-light transition-colors"
                          >
                            {tag.name}
                          </Link>
                        ))}
                      </div>
                    )}

                  </article>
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
                            <span className="text-sm opacity-60"></span>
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
                    {recentPosts && recentPosts.length > 0 && (
                      <div>
                        <h3 className="text-xl font-serif text-[#2C2A28] mb-6">Recent Posts</h3>
                        <div className="space-y-4">
                          {recentPosts.map((recent) => (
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