import React from 'react';
import { usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  featured_image?: string;
  created_at?: string;
  published_at?: string;
  category?: {
    name: string;
  };
}

interface WatchesBlogSectionProps {
  posts: BlogPost[];
  content?: any;
}

export default function WatchesBlogSection({ posts, content }: WatchesBlogSectionProps) {
  if (!posts || posts.length === 0) {
    return null;
  }

  const { props } = usePage();
  const store = props.store;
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

  return (
    <section className="relative overflow-hidden bg-white py-24 lg:py-32">
      <div className="absolute left-0 top-1/2 h-[1px] w-24 bg-[#C39F6F] opacity-30 pointer-events-none"></div>
      <div className="absolute right-0 top-1/4 h-[1px] w-16 bg-[#C39F6F] opacity-30 pointer-events-none"></div>

      <div className="container relative z-10 mx-auto px-4 sm:px-8 lg:px-12">
        <div className="mb-16 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-4">
              <div className="h-[2px] w-8 bg-[#C39F6F]"></div>
              <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#C39F6F]">
                {content?.badge_text || 'Watch Journal'}
              </span>
            </div>
            <h2 className="font-serif text-4xl tracking-tight text-[#0A192F] md:text-5xl">
              {content?.title || 'Horological Journal'}
            </h2>
            <p className="mt-4 max-w-xl text-sm font-light leading-7 text-[#475569]">
              {content?.description || 'Expert insights into watchmaking, collecting tips, and the latest developments in the world of luxury timepieces.'}
            </p>
          </div>

          <div className="hidden md:block">
            <a
              href={generateStoreUrl('store.blog', store)}
              className="inline-flex items-center gap-3 text-xs font-bold tracking-[0.2em] uppercase text-[#0A192F] transition-colors duration-300 hover:text-[#C39F6F] group"
            >
              <span>{content?.view_all_text || 'View All Articles'}</span>
              <div className="relative h-[1px] w-8 bg-[#0A192F] transition-all duration-500 group-hover:w-12 group-hover:bg-[#C39F6F]">
                <div className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#0A192F] transition-colors duration-500 group-hover:border-[#C39F6F]"></div>
              </div>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          {posts.map((post) => (
            <article
              key={post.id}
              className="group flex h-full flex-col overflow-hidden rounded-sm border border-[#CAD5E2] bg-white shadow-[0_14px_36px_rgba(10,25,47,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C39F6F] hover:shadow-[0_22px_48px_rgba(10,25,47,0.12)]"
            >
              <a href={generateStoreUrl('store.blog.show', store, { slug: post.slug })} className="block">
                <div className="relative aspect-[5/4] overflow-hidden bg-[#F0F4F8]">
                  <img
                    src={post.featured_image ? getImageUrl(post.featured_image) : `https://placehold.co/520x390/0A192F/C39F6F?text=${encodeURIComponent(post.title)}`}
                    alt={post.title}
                    className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://placehold.co/520x390/0A192F/C39F6F?text=${encodeURIComponent(post.title)}`;
                    }}
                  />
                  <div className="absolute inset-x-0 bottom-0 h-12 bg-[#0A192F]/75"></div>
                  {formatDate(post.published_at || post.created_at) && (
                    <time className="absolute bottom-4 left-5 text-xs font-semibold text-white">
                      {formatDate(post.published_at || post.created_at)}
                    </time>
                  )}
                </div>
              </a>

              <div className="flex flex-1 flex-col px-6 pb-6 pt-6">
                <div className="mb-4 flex items-center gap-3">
                  {post.category && (
                    <span className="rounded-sm bg-[#F0F4F8] px-3 py-1 text-[10px] font-bold tracking-[0.16em] uppercase text-[#0A192F]">
                      {post.category.name}
                    </span>
                  )}
                  <span className="h-[1px] flex-1 bg-[#CAD5E2]"></span>
                </div>
                <h3 className="font-serif text-2xl leading-tight text-[#0A192F] transition-colors duration-300 group-hover:text-[#C39F6F] line-clamp-2">
                  <a href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}>
                    {post.title}
                  </a>
                </h3>
                {post.excerpt && (
                  <p className="mt-4 text-sm font-light leading-7 text-[#475569] line-clamp-2">
                    {post.excerpt.length > 105 ? `${post.excerpt.substring(0, 105)}...` : post.excerpt}
                  </p>
                )}
                <a
                  href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                  className="mt-auto inline-flex items-center gap-3 pt-6 text-xs font-bold tracking-[0.2em] uppercase text-[#0A192F] transition-colors duration-300 hover:text-[#C39F6F] group/read"
                >
                  <span>{content?.read_more_text || 'Read Article'}</span>
                  <span className="relative h-[1px] w-8 bg-[#0A192F] transition-all duration-500 group-hover/read:w-12 group-hover/read:bg-[#C39F6F]">
                    <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#0A192F] transition-colors duration-500 group-hover/read:border-[#C39F6F]"></span>
                  </span>
                </a>
              </div>
            </article>
          ))}
        </div>

        {posts.length > 0 && (
          <div className="mt-12 text-center md:hidden">
            <a
              href={generateStoreUrl('store.blog', store)}
              className="inline-block rounded-sm border-2 border-[#0A192F] px-10 py-4 text-xs font-bold tracking-[0.2em] uppercase text-[#0A192F] transition-colors duration-300 hover:bg-[#0A192F] hover:text-white"
            >
              {content?.view_all_text || 'View All Articles'}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
