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
  created_at?: string;
  published_at?: string;
  category?: {
    name: string;
  };
}

interface BabyKidsBlogSectionProps {
  posts?: BlogPost[];
  content?: any;
  storeContent?: any;
}

export default function BabyKidsBlogSection({ posts = [], content, storeContent }: BabyKidsBlogSectionProps) {
  const { props } = usePage();
  const store = props.store;
  const primaryColor = (storeContent || (props as any).storeContent)?.theme_colors?.primary || '#917EAD';
  const displayPosts = posts;

  const formatDate = (date?: string) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (!posts || posts.length === 0) {
    return null;
  }

  return (
    <section
      className="py-20 lg:py-28 bg-white"
      style={{ '--primary': primaryColor } as React.CSSProperties}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-12">
        
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#342A45] leading-[1.1] tracking-tight mb-5">
            {content?.title || 'Parenting Corner'}
          </h2>
          <p className="text-base sm:text-lg text-[#837398] font-medium leading-relaxed">
            {content?.description || 'Helpful tips, expert advice, and heartwarming stories for every stage of parenting.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayPosts.map((post, index) => (
            <article 
              key={post.id}
              className="group flex flex-col bg-white rounded-[2rem] overflow-hidden shadow-[0_4px_20px_rgba(90,139,156,0.08)] hover:shadow-[0_12px_32px_rgba(90,139,156,0.15)] transition-all duration-500"
            >
              <Link 
                href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                className="relative aspect-[4/3] overflow-hidden bg-[#EFECF3]"
              >
                <img
                  src={post.featured_image ? getImageUrl(post.featured_image) : `https://placehold.co/600x450/F5F8F9/5A8B9C?text=${encodeURIComponent(post.title)}`}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://placehold.co/600x450/F5F8F9/5A8B9C?text=${encodeURIComponent(post.title)}`;
                  }}
                />

                {post.category && (
                  <div className="absolute top-4 right-4">
                    <span className="inline-block bg-white/95 backdrop-blur-sm text-[var(--primary)] px-3 py-1.5 rounded-full text-xs font-bold shadow-sm">
                      {post.category.name}
                    </span>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[var(--primary)]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </Link>

              <div className="flex-1 px-5 py-5">
                <h3 className="text-xl font-extrabold text-[#342A45] leading-tight mb-3 line-clamp-2 group-hover:text-[var(--primary)] transition-colors duration-300">
                  <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}>
                    {post.title}
                  </Link>
                </h3>

                {post.excerpt && (
                  <p className="text-sm text-[#837398] leading-relaxed font-medium line-clamp-3 mb-5">
                    {post.excerpt}
                  </p>
                )}

                <div className="flex items-center justify-between">
                  <time className="text-xs text-[#837398] font-medium">
                    {formatDate(post.published_at || post.created_at)}
                  </time>

                  <Link
                    href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                    className="inline-flex items-center text-sm font-bold text-[var(--primary)] hover:opacity-80 transition-opacity duration-300 group/link"
                  >
                    <span>{content?.read_more_text || 'Read Article'}</span>
                    <svg className="w-4 h-4 ml-2 transition-transform duration-300 group-hover/link:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {posts.length > 0 && (
          <div className="mt-12 flex justify-center">
            <Link
              href={generateStoreUrl('store.blog', store)}
              className="inline-flex items-center justify-center bg-[var(--primary)] hover:opacity-90 text-white px-8 py-4 rounded-2xl font-semibold text-sm transition-all duration-300 shadow-md hover:shadow-lg"
            >
              <span>{content?.view_all_text || 'View All Articles'}</span>
              <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        )}

      </div>
    </section>
  );
}
