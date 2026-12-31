import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Sparkles, Heart, Star } from 'lucide-react';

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

interface PerfumeBlogSectionProps {
  posts?: BlogPost[];
  content?: any;
}

const getCategoryIcon = (iconName: string) => {
  const icons: { [key: string]: any } = {
    sparkles: Sparkles,
    heart: Heart,
    star: Star,
  };
  return icons[iconName] || Sparkles;
};

export default function PerfumeBlogSection({ posts = [], content }: PerfumeBlogSectionProps) {
  const { props } = usePage();
  const store = props.store;
  const storeContent = (props as any).storeContent;
  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

  const categories = Array.isArray(content?.categories) ? content.categories : [
    { icon: 'sparkles', title: 'Fragrance Reviews', description: 'In-depth reviews of the latest and classic scents' },
    { icon: 'heart', title: 'Scent Stories', description: 'The inspiration and history behind iconic fragrances' },
    { icon: 'star', title: 'Style Tips', description: 'How to choose and wear fragrances for every occasion' }
  ];

  const displayPosts = posts;

  const formatDate = (date?: string) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <section 
      className="py-24 bg-white"
      style={{ '--primary': primaryColor } as any}
    >
      <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
        <div className="max-w-[1400px] mx-auto">

          {/* ─── HEADER - Centered with Decorative Line ─── */}
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-serif text-[var(--primary)] mb-6">
              {content?.title || 'Fragrance Journal'}
            </h2>
            <p className="text-lg text-gray-600 font-light leading-relaxed max-w-2xl mx-auto">
              {content?.description || 'Dive into the art of perfumery with expert insights, fragrance histories, and styling tips.'}
            </p>
          </div>

          {/* ─── SPLIT LAYOUT: Category Strip (Left Sticky) + Blog Posts (Right) ─── */}
          <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-10 mb-16">
            
            {/* LEFT SIDEBAR - Category Cards Vertical Stack - STICKY */}
            <div className="lg:sticky lg:top-8 lg:self-start space-y-6">
              {categories.map((category, index) => {
                const Icon = getCategoryIcon(category.icon);
                return (
                  <div
                    key={index}
                    className="group relative bg-[#F5EDE6] border-l-4 border-[var(--primary)] rounded-sm p-6 hover:bg-[var(--primary)] transition-all duration-500"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-[var(--primary)] rounded-sm flex items-center justify-center group-hover:bg-white transition-colors duration-500">
                        <Icon className="w-6 h-6 text-white group-hover:text-[var(--primary)] transition-colors duration-500" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-serif text-xl text-[var(--primary)] mb-2 group-hover:text-white transition-colors duration-500">
                          {category.title}
                        </h4>
                        <p className="text-sm text-gray-600 font-light leading-relaxed group-hover:text-white/90 transition-colors duration-500">
                          {category.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* RIGHT SIDE - Blog Posts in Horizontal Cards */}
            <div className="space-y-6">
              {displayPosts.length > 0 ? (
                displayPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                    className="group block bg-[#F5EDE6]/40 border-2 border-[#F5EDE6] rounded-sm overflow-hidden hover:shadow-2xl hover:border-[var(--primary)] transition-all duration-500"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-[300px_1fr] gap-0">
                      {/* Image - Left Side */}
                      <div className="relative aspect-[4/3] sm:aspect-auto overflow-hidden bg-[#F5EDE6]/60">
                        <img
                          src={post.featured_image ? getImageUrl(post.featured_image) : `https://placehold.co/600x450/F5EDE6/B5603E?text=${encodeURIComponent(post.title)}`}
                          alt={post.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://placehold.co/600x450/F5EDE6/B5603E?text=${encodeURIComponent(post.title)}`;
                          }}
                        />
                        {/* Category Badge on Image */}
                        {post.category && (
                          <div className="absolute top-4 left-4">
                            <span className="inline-block bg-[var(--primary)] text-white px-3 py-1.5 text-[10px] font-bold tracking-[0.15em] uppercase rounded-sm">
                              {post.category.name}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Content - Right Side */}
                      <div className="p-8 bg-white flex flex-col justify-center">
                        <time className="block text-xs text-gray-400 font-light mb-3">
                          {formatDate(post.published_at || post.created_at)}
                        </time>
                        <h3 className="font-serif text-2xl lg:text-3xl text-[#1A1A1A] leading-tight mb-4 group-hover:text-[var(--primary)] transition-colors duration-300">
                          {post.title}
                        </h3>
                        {post.excerpt && (
                          <p className="text-base text-gray-600 font-light leading-relaxed line-clamp-2 mb-6">
                            {post.excerpt}
                          </p>
                        )}
                        <div className="inline-flex items-center text-sm font-semibold text-[var(--primary)] group-hover:text-[#E8825A] transition-colors duration-300">
                          <span>{ content?.read_more_text || 'Read Full Article'}</span>
                          <svg className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="text-center py-20 bg-[#F5EDE6]/30 rounded-sm border-2 border-dashed border-gray-200">
                  <div className="w-20 h-20 bg-white rounded-sm flex items-center justify-center mx-auto mb-6">
                    <svg className="w-10 h-10 text-[var(--primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5s3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18s-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-serif text-[var(--primary)] mb-4">No Articles Available</h3>
                  <p className="text-gray-600 font-light max-w-md mx-auto">
                    Our fragrance journal stories will appear here soon.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ─── BOTTOM CTA BUTTON ─── */}
          {posts.length > 0 && (
            <div className="text-center">
              <Link
                href={generateStoreUrl('store.blog', store)}
                className="inline-block px-10 py-4 border-2 border-[var(--primary)] text-[var(--primary)] text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm hover:!bg-[var(--primary)] hover:!text-white transition-all duration-500"
              >
                {content?.view_all_text || 'View All Articles'}
              </Link>
            </div>
          )}

        </div>
      </div>
    </section>
  );
}
