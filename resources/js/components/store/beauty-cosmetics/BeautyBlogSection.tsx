import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  featured_image?: string;
  published_at: string;
  author?: {
    name: string;
    avatar?: string;
  };
  category?: {
    name: string;
  };
  reading_time?: number;
}

interface BeautyBlogSectionProps {
  posts?: BlogPost[];
  content?: any;
}

export default function BeautyBlogSection({ posts = [], content }: BeautyBlogSectionProps) {
  const { props } = usePage();
  const store = props.store || {};
  const displayPosts = posts;
  const primaryColor = (props as any).storeContent?.theme_colors?.primary || '#EF7B8E';

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <section className="bg-white py-24" style={{ '--primary': primaryColor, '--primary-light': `${primaryColor}1a` } as React.CSSProperties}>
      <div className="container mx-auto px-4 lg:px-8">
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <h2 className="font-serif text-4xl leading-tight text-gray-900 md:text-5xl">
              {content?.title || 'Beauty Journal'}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-gray-500">
              {content?.description || 'Expert tips, tutorials, and insights to help you discover your perfect beauty routine.'}
            </p>
          </div>

          {displayPosts.length > 0 && (
            <Link
              href={generateStoreUrl('store.blog', store)}
              className="inline-flex w-full items-center justify-center rounded-lg border-2 border-[var(--primary)] bg-white px-7 py-4 text-sm font-bold uppercase tracking-widest text-[var(--primary)] transition-colors duration-300 hover:bg-[var(--primary-light)] hover:opacity-90 sm:w-auto"
            >
              {content?.view_all_text || 'View Articles'}
              <svg className="ml-3 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          )}
        </div>

        {displayPosts.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {displayPosts.map((post) => (
              <article
                key={post.id}
                className="group rounded-2xl border border-[var(--primary-light)] bg-white p-3 transition-all duration-500 hover:border-[var(--primary)] hover:shadow-xl"
              >
                <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })} className="block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[var(--primary-light)]">
                    <img
                      src={post.featured_image ? getImageUrl(post.featured_image) : `https://placehold.co/640x480/fdf2f8/be185d?text=${encodeURIComponent(post.title)}`}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://placehold.co/640x480/fdf2f8/be185d?text=${encodeURIComponent(post.title)}`;
                      }}
                    />
                    {post.category && (
                      <span className="absolute left-4 top-4 rounded-md bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--primary)] shadow-sm">
                        {post.category.name}
                      </span>
                    )}
                  </div>
                </Link>

                <div className="px-2 pb-3 pt-5">
                  <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">
                    {post.author?.name && <span>{post.author.name}</span>}
                    {post.author?.name && <span className="h-1 w-1 rounded-full bg-[var(--primary-light)]"></span>}
                    <span>{formatDate(post.published_at)}</span>
                    {post.reading_time && (
                      <>
                        <span className="h-1 w-1 rounded-full bg-[var(--primary-light)]"></span>
                        <span>{post.reading_time} min read</span>
                      </>
                    )}
                  </div>

                  <h3 className="font-serif text-2xl leading-tight text-gray-900 transition-colors duration-300 group-hover:text-[var(--primary)]">
                    <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}>
                      {post.title}
                    </Link>
                  </h3>

                  {post.excerpt && (
                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-500">
                      {post.excerpt}
                    </p>
                  )}

                  <Link
                    href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                    className="mt-5 inline-flex items-center text-sm font-bold uppercase tracking-[0.16em] text-[var(--primary)] transition-colors duration-300 hover:opacity-80"
                  >
                    {content?.read_more_text || 'Read Article'}
                    <svg className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-stone-200 bg-white py-28 text-center rounded-3xl">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-[var(--primary-light)]">
              <svg className="h-10 w-10 text-[var(--primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5S19.832 5.477 21 6.253v13C19.832 18.477 18.246 18 16.5 18s-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h3 className="font-serif text-2xl text-gray-900 mb-2">No Articles Available</h3>
            <p className="text-gray-500">Fresh beauty stories will appear here soon.</p>
          </div>
        )}
      </div>
    </section>
  );
}
