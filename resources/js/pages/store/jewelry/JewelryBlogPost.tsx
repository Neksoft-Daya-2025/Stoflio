import { Head, Link } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface BlogCategory {
  id: number;
  name: string;
  posts_count?: number;
}

interface BlogPost {
  id: number;
  title: string;
  content?: string;
  excerpt?: string;
  slug: string;
  featured_image?: string;
  published_at?: string;
  created_at?: string;
  author?: {
    id?: number;
    name: string;
  };
  category?: BlogCategory;
  meta_title?: string;
  meta_description?: string;
  focus_keyword?: string;
  index_in_search?: boolean;
}

interface JewelryBlogPostProps {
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

export default function JewelryBlogPost({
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
}: JewelryBlogPostProps) {
  const sidebarPosts = recentPosts.length > 0 ? recentPosts.slice(0, 3) : relatedPosts.slice(0, 3);
  const visibleCategories = categories.slice(0, 5);
  const pageTitle = post?.meta_title || post?.title || 'Luxury Journal';
  const publishedDate = formatDate(post?.published_at || post?.created_at);

  return (
    <>
      <Head>
        <title>{`${pageTitle} - ${store?.name || 'Store'}`}</title>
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
        customPages={customPages.length > 0 ? customPages : undefined}
        storeContent={storeContent}
        storeId={store?.id}
        theme={store?.theme}
      >
        <main className="min-h-screen bg-white">
          <div className="border-b border-[#0D3830]/10 bg-[#EAE0CB] py-4">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#0D3830]/60">
                <Link href={generateStoreUrl('store.home', store)} className="font-semibold transition-colors hover:text-[#0D3830]">
                  Home
                </Link>
                <span className="h-px w-5 bg-[#0D3830]/25" />
                <Link href={generateStoreUrl('store.blog', store)} className="font-semibold transition-colors hover:text-[#0D3830]">Blogs</Link>
                <span className="h-px w-5 bg-[#0D3830]/25" />
                {post?.category && (
                  <>
                    <Link href={generateStoreUrl('store.blog', store, { category: post.category.id })} className="font-semibold transition-colors hover:text-[#0D3830]">{post.category.name}</Link>
                    <span className="h-px w-5 bg-[#0D3830]/25" />
                  </>
                )}
                <span className="max-w-[360px] truncate font-semibold text-[#0D3830]">{post?.title || 'Article'}</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[#0D3830]/10 bg-[#0D3830] py-10 lg:py-14">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="grid grid-cols-1 gap-7 lg:items-end">
                <div className="mx-auto max-w-5xl text-center">
                  <div className="mb-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm font-light text-[#EAE0CB]/75">
                    {post?.category?.name && <span>{post.category.name}</span>}
                    {post?.category?.name && <span className="h-px w-6 bg-[#EAE0CB]/35"></span>}
                    <span>{publishedDate}</span>
                  </div>
                  <h1 className="font-serif text-4xl leading-tight text-[#EAE0CB] md:text-5xl">
                    {post?.title || 'Luxury Journal'}
                  </h1>
                </div>
              </div>
            </div>
          </section>

          <section className="py-16 lg:py-24">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="grid grid-cols-1 gap-12 xl:grid-cols-[minmax(0,1fr)_330px]">
                <article className="min-w-0">
                  <div className="mb-6 flex items-center gap-5">
                    <Link
                      href={generateStoreUrl('store.blog', store)}
                      className="inline-flex shrink-0 items-center gap-3 text-sm font-medium text-[#0D3830] transition-opacity hover:opacity-70"
                    >
                      <span aria-hidden="true">←</span>
                      <span>Back to Journal</span>
                    </Link>
                    <span className="hidden h-px flex-1 bg-[#0D3830]/12 sm:block" />
                  </div>

                  {post?.featured_image && (
                    <div className="overflow-hidden">
                      <img
                        src={getImageUrl(post.featured_image)}
                        alt={post?.title || 'Blog Post'}
                        className="max-h-[560px] w-full object-cover"
                        onError={(event) => {
                          (event.target as HTMLImageElement).src = `https://placehold.co/1200x720/EAE0CB/0D3830?text=${encodeURIComponent(post?.title || 'Blog Post')}`;
                        }}
                      />
                    </div>
                  )}

                  <div className="mt-10">
                    <div className="mb-10 border-y border-[#0D3830]/12 py-5">
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                        <div>
                          <span className="block text-xs font-light text-[#0D3830]/55">Written by</span>
                          <span className="mt-2 block font-medium text-[#0D3830]">{post?.author?.name || 'Store Team'}</span>
                        </div>
                        <div>
                          <span className="block text-xs font-light text-[#0D3830]/55">Published</span>
                          <span className="mt-2 block font-medium text-[#0D3830]">{publishedDate}</span>
                        </div>
                        {post?.category?.name && (
                          <div>
                            <span className="block text-xs font-light text-[#0D3830]/55">Topic</span>
                            <span className="mt-2 block font-medium text-[#0D3830]">{post.category.name}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="min-w-0">
                      {post?.excerpt && (
                        <p className="mb-8 border-l border-[#0D3830] pl-6 font-serif text-2xl leading-relaxed text-[#0D3830] md:text-3xl">
                          {post.excerpt}
                        </p>
                      )}

                      <div
                        className="prose prose-stone prose-lg max-w-none font-light leading-8 text-stone-600 prose-headings:font-serif prose-headings:font-normal prose-headings:text-[#0D3830] prose-a:text-[#0D3830] prose-strong:text-[#0D3830] prose-img:bg-[#EAE0CB]"
                        dangerouslySetInnerHTML={{ __html: post?.content || '' }}
                      />
                    </div>
                  </div>
                </article>

                <aside className="xl:sticky xl:top-28 xl:self-start">
                  {(sidebarPosts.length > 0 || visibleCategories.length > 0) && (
                    <div className="border border-[#0D3830]/15 bg-white p-6">
                      {sidebarPosts.length > 0 && (
                        <div>
                          <h2 className="font-serif text-2xl text-[#0D3830]">More from the Vault</h2>
                          <div className="mt-6 space-y-6">
                            {sidebarPosts.map((sidebarPost) => (
                              <Link
                                key={sidebarPost.id}
                                href={generateStoreUrl('store.blog.show', store, { slug: sidebarPost.slug })}
                                className="group grid grid-cols-[72px_1fr] gap-4"
                              >
                                <div className="aspect-[4/3] overflow-hidden bg-[#EAE0CB]">
                                  <img
                                    src={
                                      sidebarPost.featured_image
                                        ? getImageUrl(sidebarPost.featured_image)
                                        : `https://placehold.co/220x165/EAE0CB/0D3830?text=${encodeURIComponent(sidebarPost.title)}`
                                    }
                                    alt={sidebarPost.title}
                                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    onError={(event) => {
                                      (event.target as HTMLImageElement).src = `https://placehold.co/220x165/EAE0CB/0D3830?text=${encodeURIComponent(sidebarPost.title)}`;
                                    }}
                                    loading="lazy"
                                  />
                                </div>
                                <div>
                                  <h3 className="line-clamp-2 font-serif text-lg leading-tight text-[#0D3830] transition-opacity group-hover:opacity-70">
                                    {sidebarPost.title}
                                  </h3>
                                  <p className="mt-2 text-xs font-light text-[#0D3830]/55">
                                    {formatDate(sidebarPost.published_at || sidebarPost.created_at)}
                                  </p>
                                </div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}

                      {visibleCategories.length > 0 && (
                        <div className={sidebarPosts.length > 0 ? 'mt-6 border-t border-[#0D3830]/10 pt-5' : ''}>
                          <h2 className="font-serif text-2xl text-[#0D3830]">Browse Topics</h2>
                          <div className="mt-3">
                            {visibleCategories.map((category) => (
                              <Link
                                key={category.id}
                                href={generateStoreUrl('store.blog', store, { category: category.id })}
                                className="flex items-center justify-between py-1.5 text-sm text-stone-500 transition-colors hover:text-[#0D3830]"
                              >
                                <span className="font-medium">{category.name}</span>
                                <span className="font-serif text-base">{category.posts_count ?? 0}</span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </aside>
              </div>
            </div>
          </section>
        </main>
      </StoreLayout>
    </>
  );
}
