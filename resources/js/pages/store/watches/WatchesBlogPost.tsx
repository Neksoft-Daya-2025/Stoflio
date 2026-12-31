import React from 'react';
import { Head, Link } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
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
  content: string;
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
  meta_title?: string;
  meta_description?: string;
  focus_keyword?: string;
  index_in_search?: boolean;
}

interface WatchesBlogPostProps {
  post: BlogPost;
  relatedPosts?: BlogPost[];
  recentPosts?: BlogPost[];
  categories?: BlogCategory[];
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

export default function WatchesBlogPost({
  post = {} as BlogPost,
  relatedPosts = [],
  recentPosts = [],
  categories = [],
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: WatchesBlogPostProps) {
  const sidebarPosts = recentPosts.length > 0 ? recentPosts.slice(0, 4) : relatedPosts.slice(0, 4);
  const visibleCategories = categories.slice(0, 5);
  const publishedDate = formatDate(post?.published_at || post?.created_at);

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
        <section className="border-b border-[#CAD5E2] bg-[#F0F4F8]">
          <div className="container mx-auto px-4 py-4 sm:px-8 lg:px-12">
            <nav className="flex flex-wrap items-center gap-3 text-sm text-[#64748B]" aria-label="Breadcrumb">
              <Link href={generateStoreUrl('store.home', store)} className="transition-colors duration-300 hover:text-[#0A192F]">
                Home
              </Link>
              <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
                <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]"></span>
              </span>
              <Link href={generateStoreUrl('store.blog', store)} className="shrink-0 transition-colors duration-300 hover:text-[#0A192F]">Blogs</Link>
              {post?.category && (
                <>
                  <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
                    <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]"></span>
                  </span>
                  <Link href={generateStoreUrl('store.blog', store, { category: post.category.id })} className="shrink-0 transition-colors duration-300 hover:text-[#0A192F]">{post.category.name}</Link>
                </>
              )}
              <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
                <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]"></span>
              </span>
              <span className="min-w-0 truncate font-medium text-[#0A192F]">{post?.title || 'Article'}</span>
            </nav>
          </div>
        </section>

        <section className="bg-[#0A192F] py-16 text-white lg:py-20">
          <div className="container mx-auto px-4 sm:px-8 lg:px-12">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-end">
              <div>
                <h1 className="max-w-4xl font-serif text-5xl leading-tight tracking-tight text-[#C39F6F] md:text-6xl">
                  {post?.title || 'Blog Post'}
                </h1>
              </div>

              <div className="border-l border-[#C39F6F] pl-6">
                <span className="block font-serif text-3xl text-[#C39F6F]">{publishedDate || 'Journal'}</span>
                <span className="mt-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#B8C2CF]">
                  {post?.category?.name || 'Journal Entry'}
                </span>
                <span className="mt-4 block text-sm text-[#B8C2CF]">
                  By {post?.author?.name || 'Company'}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-14 lg:py-20">
          <div className="container mx-auto px-4 sm:px-8 lg:px-12">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
              <article>
                <Link
                  href={generateStoreUrl('store.blog', store || {})}
                  className="mb-8 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-[#0A192F] transition-colors duration-300 hover:text-[#C39F6F] group/back"
                >
                  <span className="relative h-[1px] w-8 bg-[#0A192F] transition-all duration-500 group-hover/back:w-10 group-hover/back:bg-[#C39F6F]">
                    <span className="absolute left-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 -rotate-[135deg] border-r border-t border-[#0A192F] transition-colors duration-500 group-hover/back:border-[#C39F6F]"></span>
                  </span>
                  Back to Journal
                </Link>

                {post?.featured_image && (
                  <div className="overflow-hidden rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-3 shadow-[0_16px_42px_rgba(10,25,47,0.08)]">
                    <img
                      src={getImageUrl(post.featured_image)}
                      alt={post?.title || 'Blog Post'}
                      className="h-[320px] w-full rounded-sm object-cover md:h-[520px]"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://placehold.co/1200x700/F0F4F8/0A192F?text=${encodeURIComponent(post?.title || 'Blog Post')}`;
                      }}
                    />
                  </div>
                )}

                <div className="mt-10 rounded-sm border border-[#CAD5E2] bg-white p-6 md:p-9">
                  {post?.excerpt && (
                    <div className="border-y border-[#CAD5E2] py-7">
                      <p className="max-w-3xl font-serif text-2xl leading-10 text-[#0A192F]">
                        {post.excerpt}
                      </p>
                    </div>
                  )}

                  <div
                    className="prose prose-slate mt-10 max-w-none prose-headings:font-serif prose-headings:text-[#0A192F] prose-p:text-[#475569] prose-p:font-light prose-p:leading-8 prose-a:text-[#C39F6F] prose-strong:text-[#0A192F]"
                    dangerouslySetInnerHTML={{ __html: post?.content || '' }}
                  />
                </div>
              </article>

              <aside className="rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-6 lg:sticky lg:top-28">
                <div className="border-b border-[#CAD5E2] pb-6">
                  <h2 className="font-serif text-2xl text-[#0A192F]">Journal Index</h2>
                </div>

                {sidebarPosts.length > 0 && (
                  <div className="pt-6">
                    <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#64748B]">Recent Articles</h3>
                    <div className="space-y-4">
                      {sidebarPosts.map((sidebarPost) => (
                        <Link
                          key={sidebarPost.id}
                          href={generateStoreUrl('store.blog.show', store, { slug: sidebarPost.slug })}
                          className="grid grid-cols-[76px_minmax(0,1fr)] gap-4 rounded-sm bg-white p-2 transition-colors duration-300 hover:bg-[#0A192F] group/sidebar"
                        >
                          <img
                            src={getImageUrl(sidebarPost.featured_image)}
                            alt={sidebarPost.title}
                            className="h-16 w-full rounded-sm object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://placehold.co/160x120/F0F4F8/0A192F?text=${encodeURIComponent(sidebarPost.title)}`;
                            }}
                          />
                          <span className="line-clamp-2 self-center text-sm font-medium leading-5 text-[#0A192F] transition-colors duration-300 group-hover/sidebar:text-white">
                            {sidebarPost.title}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {visibleCategories.length > 0 && (
                  <div className="mt-8 border-t border-[#CAD5E2] pt-7">
                    <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#64748B]">Topics</h3>
                    <div className="space-y-2">
                      {visibleCategories.map((category) => (
                        <Link
                          key={category.id}
                          href={generateStoreUrl('store.blog', store, { category: category.id })}
                          className="flex items-center justify-between rounded-sm px-3 py-2 text-sm text-[#475569] transition-colors duration-300 hover:bg-white hover:text-[#0A192F]"
                        >
                          <span>{category.name}</span>
                          <span>{category.posts_count ?? 0}</span>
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
