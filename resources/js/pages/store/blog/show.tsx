import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Calendar, User, Tag, ChevronRight, Search } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';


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

interface BlogDetailProps {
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
  theme?: string;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

// Lazy-load all theme blog post pages — eliminates blank blink between navigations
const ThemeComponents: Record<string, React.LazyExoticComponent<React.ComponentType<any>>> = {
  fashion:              React.lazy(() => import('@/pages/store/fashion/FashionBlogPost')),
  electronics:          React.lazy(() => import('@/pages/store/electronics/ElectronicsBlogPost')),
  'beauty-cosmetics':   React.lazy(() => import('@/pages/store/beauty-cosmetics/BeautyBlogPost')),
  jewelry:              React.lazy(() => import('@/pages/store/jewelry/JewelryBlogPost')),
  watches:              React.lazy(() => import('@/pages/store/watches/WatchesBlogPost')),
  'furniture-interior': React.lazy(() => import('@/pages/store/furniture-interior/FurnitureBlogPost')),
  'cars-automotive':    React.lazy(() => import('@/pages/store/cars-automotive/CarsBlogPost')),
  'baby-kids':          React.lazy(() => import('@/pages/store/baby-kids/BabyKidsBlogPost')),
  'perfume-fragrances': React.lazy(() => import('@/pages/store/perfume-fragrances/PerfumeBlogPost')),
};

export default function BlogDetail({
  post,
  relatedPosts = [],
  recentPosts = [],
  categories = [],
  store = {},
  storeContent,
  theme = 'default',
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: BlogDetailProps) {
  const actualTheme = store?.theme || theme;
  const ThemeBlogPost = ThemeComponents[actualTheme] ?? null;

  if (ThemeBlogPost) {
    return (
      <React.Suspense fallback={null}>
        <ThemeBlogPost
          post={post || {}}
          relatedPosts={relatedPosts || []}
          store={store || {}}
          storeContent={storeContent || {}}
          cartCount={cartCount || 0}
          wishlistCount={wishlistCount || 0}
          isLoggedIn={isLoggedIn || false}
          customPages={customPages || []}
          recentPosts={recentPosts || []}
          categories={categories || []}
        />
      </React.Suspense>
    );
  }

  // Format date to readable format
  const formatDate = (dateString: string) => {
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
        {/* Breadcrumb */}
        <div className="bg-gray-50 border-b border-gray-100 py-4">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 flex-wrap items-center text-[10px] font-bold uppercase tracking-widest">
              <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 hover:text-gray-900 transition-colors">Home</Link>
              <ChevronRight className="h-3 w-3 mx-2 text-gray-300" />
              <Link href={generateStoreUrl('store.blog', store)} className="shrink-0 text-gray-400 hover:text-gray-900 transition-colors">Blogs</Link>
              {post.category && (
                <>
                  <ChevronRight className="h-3 w-3 mx-2 text-gray-300" />
                  <Link href={generateStoreUrl('store.blog', store, { category: post.category.id })} className="shrink-0 text-gray-400 hover:text-gray-900 transition-colors">{post.category.name}</Link>
                </>
              )}
              <ChevronRight className="h-3 w-3 mx-2 text-gray-300" />
              <span className="min-w-0 truncate text-gray-900">{post.title}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2">
                {/* Featured Image */}
                {post.featured_image && (
                  <div className="aspect-video overflow-hidden mb-8 border border-gray-200">
                    <img
                      src={getImageUrl(post.featured_image)}
                      alt={post.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://placehold.co/1200x600?text=${encodeURIComponent(post.title)}`;
                      }}
                    />
                  </div>
                )}

                {/* Post Meta */}
                <div className="mb-8">
                  {post.category && (
                    <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">
                      {post.category.name}
                    </span>
                  )}
                  <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight mb-4">{post.title}</h1>
                  <div className="flex flex-wrap items-center text-sm text-gray-500 gap-4">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      <span>{formatDate(post.published_at)}</span>
                    </div>
                    {post.author && (
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-1" />
                        <span>{post.author.name}</span>
                      </div>
                    )}
                  </div>
                </div>

                <article className="bg-white border border-gray-200 overflow-hidden">
                  <div className="p-6 md:p-8">
                    {/* Content */}
                    <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: post.content }} />

                    {/* Tags */}
                    {post.tags && post.tags.length > 0 && (
                      <div className="mt-8 pt-6 border-t border-gray-200">
                        <div className="flex flex-wrap items-center gap-2">
                          <Tag className="h-5 w-5 text-gray-500" />
                          {post.tags.map(tag => (
                            <Link
                              key={tag.id}
                              href={generateStoreUrl('store.blog', store)}
                              className="border border-gray-200 hover:border-gray-900 text-gray-700 text-xs px-3 py-1 transition-colors"
                              preserveScroll
                            >
                              {tag.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                </article>

                {/* Related Posts */}
                {relatedPosts.length > 0 && (
                  <div className="mt-12">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Related Articles</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {relatedPosts.map(relatedPost => (
                        <Link
                          key={relatedPost.id}
                          href={generateStoreUrl('store.blog.show', store, { slug: relatedPost.slug })}
                          className="group"
                        >
                          <div className="bg-white border border-gray-200 overflow-hidden h-full flex flex-col hover:border-gray-400 transition-colors">
                            <div className="aspect-video overflow-hidden">
                              <img
                                src={relatedPost.featured_image ? getImageUrl(relatedPost.featured_image) : `https://placehold.co/600x400?text=${encodeURIComponent(relatedPost.title)}`}
                                alt={relatedPost.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://placehold.co/600x400?text=${encodeURIComponent(relatedPost.title)}`;
                                }}
                              />
                            </div>
                            <div className="p-4 flex-1 flex flex-col">
                              <h3 className="font-bold text-lg mb-2 group-hover:text-gray-600 transition-colors line-clamp-2">
                                {relatedPost.title}
                              </h3>
                              <p className="text-gray-600 text-sm line-clamp-2 mb-2">{relatedPost.excerpt}</p>
                              <div className="text-xs text-gray-500 mt-auto">
                                {formatDate(relatedPost.published_at)}
                              </div>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div>
                {/* Search */}
                <div className="border border-gray-200 overflow-hidden mb-8">
                  <div className="p-6">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Search</h3>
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
                      className="relative"
                    >
                      <input
                        type="text"
                        name="search"
                        defaultValue={typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('search') || '' : ''}
                        placeholder="Search articles..."
                        className="w-full border border-gray-200 py-2 px-4 pl-10 focus:outline-none focus:border-gray-900 focus:ring-0 focus:ring-offset-0 bg-transparent"
                      />
                      <button type="submit" className="absolute left-3 top-1/2 transform -translate-y-1/2 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-colors !bg-transparent border-none outline-none focus:outline-none focus:ring-0 p-0 shadow-none">
                        <Search className="h-4 w-4" />
                      </button>
                    </form>
                  </div>
                </div>

                {/* Categories */}
                <div className="border border-gray-200 overflow-hidden mb-8">
                  <div className="p-6">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Categories</h3>
                    <ul className="space-y-2">
                      {categories.map(category => {
                        const currentCategory = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('category') : null;
                        const isActive = currentCategory === String(category.id);
                        
                        return (
                          <li key={category.id}>
                            <Link
                              href={generateStoreUrl('store.blog', store, { category: category.id })}
                              className={`flex items-center justify-between py-2 px-3 transition-colors ${isActive ? 'bg-gray-100 font-bold border-l-2 border-gray-900' : 'hover:bg-gray-50'}`}
                              preserveScroll
                            >
                              <span className={`text-sm transition-colors ${isActive ? 'text-gray-900' : 'text-gray-700 hover:text-gray-900'}`}>
                                {category.name}
                              </span>
                              <span className={`text-xs px-2 py-1 ${isActive ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'}`}>
                                {category.posts_count}
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>

                {/* Recent Posts */}
                <div className="border border-gray-200 overflow-hidden mb-8">
                  <div className="p-6">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Recent Posts</h3>
                    <div className="space-y-4">
                      {recentPosts.map(recentPost => (
                        <Link
                          key={recentPost.id}
                          href={generateStoreUrl('store.blog.show', store, { slug: recentPost.slug })}
                          className="flex gap-3 group"
                        >
                          <div className="w-20 h-20 flex-shrink-0 overflow-hidden">
                            <img
                              src={recentPost.featured_image ? getImageUrl(recentPost.featured_image) : `https://placehold.co/100x100?text=${encodeURIComponent(recentPost.title.substring(0, 1))}`}
                              alt={recentPost.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = `https://placehold.co/100x100?text=${encodeURIComponent(recentPost.title.substring(0, 1))}`;
                              }}
                            />
                          </div>
                          <div>
                            <h4 className="font-medium text-sm line-clamp-2 group-hover:text-gray-600 transition-colors">
                              {recentPost.title}
                            </h4>
                            <div className="text-xs text-gray-500 mt-1">
                              {formatDate(recentPost.published_at)}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Subscribe */}
                <div className="border border-gray-200 overflow-hidden">
                  <div className="p-6">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Subscribe to Our Newsletter</h3>
                    <div className="flex border border-gray-200 bg-white transition-colors focus-within:border-gray-900 focus-within:ring-1 focus-within:ring-gray-900">
                      <input
                        type="email"
                        placeholder="Your email address"
                        className="min-w-0 flex-1 border-0 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-0"
                      />
                      <button className="shrink-0 !bg-gray-900 px-4 py-3 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:!bg-black">
                        Subscribe
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </StoreLayout>
    </>
  );
}
