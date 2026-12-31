import React from 'react';
import { Head, Link } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface BlogPost {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featured_image: string;
  published_at: string;
  views: number;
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

interface BabyKidsBlogPostProps {
  post: BlogPost;
  recentPosts?: BlogPost[];
  categories?: Array<{
    id: number;
    name: string;
    posts_count?: number;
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

export default function BabyKidsBlogPost({
  post = {},
  recentPosts = [],
  categories = [],
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: BabyKidsBlogPostProps) {
  const formatDate = (dateString: string) => {
    if (!dateString) return 'No date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <>
      <Head>
        <title>{(post?.meta_title || post?.title || 'Blog Post') + ' - ' + (store?.name || 'Store')}</title>
        {post?.meta_description && <meta name="description" content={post.meta_description} />}
        {post?.focus_keyword && <meta name="keywords" content={post.focus_keyword} />}
        {post?.featured_image && <meta property="og:image" content={getImageUrl(post.featured_image)} />}
        {post?.featured_image && <meta name="twitter:image" content={getImageUrl(post.featured_image)} />}
        {!post?.index_in_search && <meta name="robots" content="noindex,nofollow" />}
      </Head>

      <StoreLayout
        storeName={store?.name || 'Store'}
        logo={store?.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
        storeContent={storeContent}
        storeId={store?.id}
        theme={store?.theme}
      >
        {/* Breadcrumb Section */}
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
              <Link 
                href={generateStoreUrl('store.blog', store)} 
                className="text-[#837398] hover:text-[#917EAD] transition-colors duration-300 font-medium"
              >
                Blogs
              </Link>
              {post?.category && (
                <>
                  <svg className="w-4 h-4 text-[#917EAD]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                  </svg>
                  <Link
                    href={generateStoreUrl('store.blog', store) + '?category=' + post.category.id}
                    className="text-[#837398] hover:text-[#917EAD] transition-colors duration-300 font-medium"
                  >
                    {post.category.name}
                  </Link>
                </>
              )}
              <svg className="w-4 h-4 text-[#917EAD]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
              </svg>
              <span className="text-[#342A45] font-bold line-clamp-1 max-w-xs sm:max-w-md lg:max-w-lg">{post?.title || 'Article'}</span>
            </nav>
          </div>
        </section>

        {/* Banner Section - Same as Blog List */}
        <section className="bg-[#917EAD] py-12 lg:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="text-center max-w-4xl mx-auto">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.1] tracking-tight">
                {post?.title || 'Blog Post'}
              </h1>
            </div>
          </div>
        </section>

        {/* Content Section */}
        <div className="bg-white py-16 lg:py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
              
              {/* Main Content */}
              <div>
                {/* Featured Image - Medium Size, Outside Card */}
                {post?.featured_image && (
                  <div className="mb-6">
                    <div className="rounded-3xl overflow-hidden shadow-[0_8px_30px_rgba(90,139,156,0.12)] border border-[#EAE4F2]">
                      <img
                        src={getImageUrl(post.featured_image)}
                        alt={post?.title || 'Blog Post'}
                        className="w-full aspect-[16/9] object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://placehold.co/1200x675/F5F8F9/5A8B9C?text=${encodeURIComponent(post?.title || 'Blog Post')}`;
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Article Content Card */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 lg:p-10 mb-6 border border-[#EAE4F2] shadow-sm">
                  {/* Category Badge & Date */}
                  <div className="flex flex-wrap items-center gap-3 mb-6">
                    {post?.category && (
                      <span className="inline-block bg-[#917EAD] text-white px-4 py-1.5 rounded-full text-xs font-bold">
                        {post.category.name}
                      </span>
                    )}
                    {post?.published_at && (
                      <>
                        <span className="text-[#837398]">•</span>
                        <time className="text-sm text-[#837398] font-medium">
                          {formatDate(post.published_at)}
                        </time>
                      </>
                    )}
                    {post?.author && (
                      <>
                        <span className="text-[#837398]">•</span>
                        <span className="text-sm text-[#837398] font-medium">
                          By <span className="font-bold text-[#342A45]">{post.author.name}</span>
                        </span>
                      </>
                    )}
                  </div>
                  {/* Excerpt */}
                  {post?.excerpt && (
                    <div className="bg-[#EFECF3] border-l-4 border-[#917EAD] rounded-r-2xl p-5 mb-6">
                      <p className="text-base sm:text-lg text-[#342A45] font-medium leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>
                  )}
                  
                  {/* Article Content */}
                  {/* Note: Content should be sanitized on the backend before rendering to prevent XSS attacks */}
                  <div
                    className="prose prose-base sm:prose-lg max-w-none text-[#342A45] leading-relaxed prose-headings:font-extrabold prose-headings:text-[#342A45] prose-headings:tracking-tight prose-headings:mb-4 prose-headings:mt-8 prose-p:mb-4 prose-p:leading-relaxed prose-a:text-[#917EAD] prose-a:font-bold hover:prose-a:text-[#7A6894] prose-strong:text-[#342A45] prose-strong:font-bold prose-ul:my-4 prose-ol:my-4 prose-li:my-2 prose-img:rounded-2xl prose-img:shadow-md prose-img:my-6"
                    dangerouslySetInnerHTML={{ __html: post?.content || '' }}
                  />
                </div>

                {/* Tags */}
                {post?.tags && post.tags.length > 0 && (
                  <div className="bg-white rounded-2xl border border-[#EAE4F2] p-5 mb-6">
                    <h3 className="text-sm font-extrabold text-[#342A45] mb-3 flex items-center gap-2">
                      <svg className="w-4 h-4 text-[#917EAD]" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A.997.997 0 012 10V5a3 3 0 013-3h5c.256 0 .512.098.707.293l7 7zM5 6a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                      </svg>
                      Tags
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {post.tags.map(tag => (
                        <span
                          key={tag.id}
                          className="bg-[#EFECF3] border border-[#EAE4F2] text-[#917EAD] px-3 py-1.5 rounded-full text-sm font-bold hover:bg-[#917EAD] hover:text-white hover:border-[#917EAD] transition-all duration-300 cursor-pointer"
                        >
                          #{tag.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Back to Blog Button */}
                <div className="mt-6">
                  <Link
                    href={generateStoreUrl('store.blog', store)}
                    className="inline-flex items-center justify-center bg-[#917EAD] hover:bg-[#7A6894] text-white px-6 py-3 rounded-2xl font-semibold text-sm transition-all duration-300 shadow-md hover:shadow-lg"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M7 16l-4-4m0 0l4-4m-4 4h18" />
                    </svg>
                    <span>Back to Blog</span>
                  </Link>
                </div>
              </div>

              {/* Sidebar - Same as Blog List Page */}
              <aside className="rounded-3xl bg-[#EFECF3] p-6 lg:sticky lg:top-28 border border-[#EAE4F2]">
                <div className="mb-6 pb-5 border-b border-[#EAE4F2]">
                  <h2 className="text-xl font-extrabold text-[#342A45]">Explore</h2>
                </div>

                {/* Categories */}
                {categories.length > 0 && (
                  <div className="mb-8">
                    <h3 className="mb-4 text-sm font-bold text-[#342A45]">Categories</h3>
                    <div className="space-y-0">
                      <Link
                        href={generateStoreUrl('store.blog', store)}
                        className="flex items-center justify-between px-0 py-2 text-sm transition-all duration-300 border-b border-[#EAE4F2] text-[#837398] font-medium hover:text-[#917EAD]"
                      >
                        <span>All Articles</span>
                        <span className="text-[#A99CB8] font-semibold">
                          {categories.reduce((total, category) => total + (category.posts_count ?? 0), 0)}
                        </span>
                      </Link>
                      {categories.slice(0, 5).map((category) => (
                        <Link
                          key={category.id}
                          href={generateStoreUrl('store.blog', store, { category: category.id })}
                          className={`flex items-center justify-between px-0 py-2 text-sm transition-all duration-300 border-b border-[#EAE4F2] ${
                            post?.category?.id === category.id
                              ? 'text-[#917EAD] font-extrabold'
                              : 'text-[#837398] font-medium hover:text-[#917EAD]'
                          }`}
                        >
                          <span>{category.name}</span>
                          <span className={post?.category?.id === category.id ? 'text-[#917EAD] font-extrabold' : 'text-[#A99CB8] font-semibold'}>
                            {category.posts_count ?? 0}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent Posts */}
                {recentPosts.length > 0 && (
                  <div className="border-t border-[#EAE4F2] pt-8">
                    <h3 className="mb-4 text-sm font-bold text-[#342A45]">Recent Articles</h3>
                    <div className="space-y-3">
                      {recentPosts.slice(0, 4).map((recentPost) => (
                        <Link
                          key={recentPost.id}
                          href={generateStoreUrl('store.blog.show', store, { slug: recentPost.slug })}
                          className="grid grid-cols-[72px_minmax(0,1fr)] gap-3 rounded-2xl bg-white p-2 transition-all duration-300 hover:shadow-sm group/recent"
                        >
                          <img
                            src={recentPost.featured_image ? getImageUrl(recentPost.featured_image) : `https://placehold.co/144x128/F5F8F9/5A8B9C?text=${encodeURIComponent(recentPost.title)}`}
                            alt={recentPost.title}
                            className="h-16 w-full rounded-xl object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://placehold.co/144x128/F5F8F9/5A8B9C?text=${encodeURIComponent(recentPost.title)}`;
                            }}
                          />
                          <span className="line-clamp-2 self-center text-sm font-bold leading-5 text-[#342A45] transition-colors duration-300 group-hover/recent:text-[#917EAD]">
                            {recentPost.title}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </aside>

            </div>
          </div>
        </div>


      </StoreLayout>
    </>
  );
}