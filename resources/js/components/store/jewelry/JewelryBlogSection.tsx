import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { getImageUrl } from '@/utils/image-helper';

interface JewelryBlogSectionProps {
  posts?: any[];
  content?: any;
}

export default function JewelryBlogSection({ posts = [], content }: JewelryBlogSectionProps) {
  const { props } = usePage();
  const store = props.store;
  const featuredPost = posts[0];
  const sidePosts = posts.slice(1);

  const formatDate = (date?: string) => {
    if (!date) return '';

    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };
  
  return (
    <section className="bg-white py-24">
      <div className="container mx-auto px-4 lg:px-12">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <h2 className="mb-5 font-serif text-4xl text-[#0D3830] lg:text-5xl">
            {content?.title || 'Latest Articles'}
          </h2>
          <p className="mx-auto max-w-2xl font-light leading-relaxed text-stone-500">
            {content?.description || 'Discover insights, trends, and stories from the world of luxury jewelry.'}
          </p>
        </div>

        {featuredPost ? (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.3fr_0.8fr]">
            <article className="group grid grid-cols-1 border border-[#0D3830]/15 bg-white lg:grid-cols-[0.9fr_1fr]">
              <Link href={generateStoreUrl('store.blog.show', store, { slug: featuredPost.slug })} className="block overflow-hidden bg-[#EAE0CB]">
                <div className="aspect-[4/3] h-full lg:aspect-auto">
                  <img
                    src={featuredPost.featured_image ? getImageUrl(featuredPost.featured_image) : `https://placehold.co/760x620/EAE0CB/0D3830?text=${encodeURIComponent(featuredPost.title)}`}
                    alt={featuredPost.title}
                    className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://placehold.co/760x620/EAE0CB/0D3830?text=${encodeURIComponent(featuredPost.title)}`;
                    }}
                    loading="lazy"
                  />
                </div>
              </Link>

              <div className="flex flex-col justify-between p-8 lg:p-10">
                <div>
                  <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-light text-[#0D3830]/55">
                    {featuredPost.category?.name && <span>{featuredPost.category.name}</span>}
                    {featuredPost.category?.name && <span className="h-px w-5 bg-[#0D3830]/25"></span>}
                    <span>{formatDate(featuredPost.published_at || featuredPost.created_at)}</span>
                  </div>

                  <h3 className="font-serif text-3xl leading-tight text-[#0D3830] lg:text-4xl">
                    <Link href={generateStoreUrl('store.blog.show', store, { slug: featuredPost.slug })}>
                      {featuredPost.title}
                    </Link>
                  </h3>

                  <p className="mt-5 line-clamp-3 text-sm font-light leading-7 text-stone-500">
                    {featuredPost.excerpt || `${featuredPost.content?.substring(0, 150) || ''}...`}
                  </p>
                </div>

                <Link
                  href={generateStoreUrl('store.blog.show', store, { slug: featuredPost.slug })}
                  className="mt-8 inline-flex items-center text-sm font-medium text-[#0D3830] transition-opacity duration-300 hover:opacity-70"
                >
                  {content?.read_more_text || 'Read Feature'}
                  <svg className="ml-3 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </Link>
              </div>
            </article>

            <div className="flex flex-col justify-center border-y border-[#0D3830]/15">
              {sidePosts.map((post, index) => (
                <article key={post.id} className="group grid grid-cols-[8.5rem_1fr] items-center gap-6 border-b border-[#0D3830]/15 py-5 last:border-b-0">
                  <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })} className="block overflow-hidden bg-[#EAE0CB]">
                    <div className="aspect-[4/3]">
                      <img
                        src={post.featured_image ? getImageUrl(post.featured_image) : `https://placehold.co/320x320/EAE0CB/0D3830?text=${encodeURIComponent(post.title)}`}
                        alt={post.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://placehold.co/320x320/EAE0CB/0D3830?text=${encodeURIComponent(post.title)}`;
                        }}
                        loading="lazy"
                      />
                    </div>
                  </Link>

                  <div>
                    <span className="mb-4 block font-serif text-2xl leading-none text-[#0D3830]/35">
                      {String(index + 2).padStart(2, '0')}
                    </span>
                    <h3 className="font-serif text-xl leading-tight text-[#0D3830] transition-opacity duration-300 group-hover:opacity-70">
                      <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}>
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-3 text-xs font-light text-[#0D3830]/55">
                      {formatDate(post.published_at || post.created_at)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div className="border border-[#0D3830]/15 bg-white py-24 text-center">
            <h3 className="font-serif text-2xl text-[#0D3830]">No Articles Available</h3>
            <p className="mt-2 text-sm text-stone-500">Fresh jewelry stories will appear here soon.</p>
          </div>
        )}

        {posts.length > 0 && (
          <div className="mt-16 text-center">
            <Link
              href={generateStoreUrl('store.blog', store)}
              className="inline-flex items-center justify-center border border-[#0D3830] px-12 py-4 text-sm font-medium tracking-wide text-[#0D3830] transition-colors duration-500 hover:bg-[#0D3830] hover:text-[#EAE0CB]"
            >
              {content?.view_all_text || 'View All Articles'}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
