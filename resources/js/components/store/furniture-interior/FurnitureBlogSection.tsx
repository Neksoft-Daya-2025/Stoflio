import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface FurnitureBlogSectionProps {
  posts?: any[];
  content?: any;
}

function FurnitureBlogSection({ posts = [], content }: FurnitureBlogSectionProps) {
  const { props } = usePage();
  const store = props.store || {};

  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="container mx-auto px-6 lg:px-12">

        {/* Header - Centered */}
        <div className="text-center mb-16 lg:mb-20">
          <h2 className="text-4xl lg:text-5xl font-serif text-[#2C2A28] leading-[1.1] mb-5">
            {content?.title || 'Design Journal'}
          </h2>
          <p className="text-lg text-[#2C2A28]/60 font-light leading-relaxed max-w-2xl mx-auto">
            {content?.description || 'Curated stories, styling tips, and inside looks at modern furniture craftsmanship.'}
          </p>
        </div>

        {/* Overlay Editorial Layout (Large Images, Integrated Content) */}
        {posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 xl:gap-10 mb-12">
            {posts.map((post) => (
              <article key={post.id} className="group relative w-full aspect-[4/5] rounded-[2rem] overflow-hidden cursor-pointer">

                {/* Full Card Image */}
                <img
                  src={getImageUrl(post.featured_image) || `/storage/blog/furniture-${post.id || 'default'}.jpg`}
                  alt={post.title}
                  className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-[1.5s] ease-out"
                />

                {/* Gradient Overlay for Text Readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1817]/95 via-[#1A1817]/40 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-500"></div>

                {/* Floating Category Pill */}
                {post.category && (
                  <div className="absolute top-6 left-6 bg-white/95 text-[#2C2A28] px-5 py-2 text-xs font-medium rounded-full shadow-lg backdrop-blur-md">
                    {post.category.name}
                  </div>
                )}

                {/* Content Overlay */}
                <div className="absolute bottom-0 left-0 w-full p-8 lg:p-10 flex flex-col justify-end">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9A7E64]"></span>
                    <span className="text-[#F5F2EC]/80 text-sm font-light">
                      {new Date(post.created_at || Date.now()).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>

                  <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })} className="block">
                    <h3 className="text-2xl lg:text-3xl font-serif text-white mb-6 leading-tight group-hover:text-[#9A7E64] transition-colors duration-500 line-clamp-2">
                      {post.title}
                    </h3>
                  </Link>

                  <div>
                    <Link
                      href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                      className="inline-flex items-center gap-2 text-white text-sm font-medium hover:text-[#9A7E64] transition-colors duration-500"
                    >
                      <span>{content?.read_more_text || 'Read Article'}</span>
                      <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </Link>
                  </div>
                </div>

              </article>
            ))}
          </div>
        ) : (
          /* Placeholder Layout */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 xl:gap-10 mb-12">
            {[
              {
                title: 'The Art of Minimalist Layouts',
                category: 'Interior Design',
                excerpt: 'Discover the latest wooden furniture trends and expert tips for creating beautiful interior spaces.'
              },
              {
                title: 'Choosing the Right Wood Finish',
                category: 'Materials',
                excerpt: 'Transform your bedroom into a peaceful retreat with our expert tips on color schemes and lighting.'
              },
              {
                title: '5 Ways to Style Your Dining Table',
                category: 'Styling',
                excerpt: 'Learn how to choose eco-friendly furniture options that don\'t compromise on style or quality.'
              }
            ].map((post, index) => (
              <article key={index} className="group relative w-full aspect-[4/5] rounded-[2rem] overflow-hidden cursor-pointer bg-[#2C2A28]">
                <div className="absolute inset-0 flex items-center justify-center opacity-20">
                  <svg className="w-24 h-24 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1817]/95 via-[#1A1817]/40 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-500"></div>

                <div className="absolute top-6 left-6 bg-white/95 text-[#2C2A28] px-5 py-2 text-xs font-medium rounded-full shadow-lg backdrop-blur-md">
                  {post.category}
                </div>

                <div className="absolute bottom-0 left-0 w-full p-8 lg:p-10 flex flex-col justify-end">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9A7E64]"></span>
                    <span className="text-[#F5F2EC]/80 text-sm font-light">May 24, 2024</span>
                  </div>
                  <h3 className="text-2xl lg:text-3xl font-serif text-white mb-6 leading-tight group-hover:text-[#9A7E64] transition-colors duration-500 line-clamp-2">
                    {post.title}
                  </h3>
                  <div>
                    <span className="inline-flex items-center gap-2 text-white text-sm font-medium hover:text-[#9A7E64] transition-colors duration-500">
                      <span>{content?.read_more_text || 'Read Article'}</span>
                      <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* View All Button */}
        <div className="mt-12 text-center">
          <Link
            href={generateStoreUrl('store.blog', store)}
            className="inline-flex px-10 py-4 border border-[#2C2A28]/20 text-[#2C2A28] text-sm font-medium rounded-full hover:bg-[#2C2A28] hover:text-[#F5F2EC] transition-colors duration-500"
          >
            {content?.view_all_text || 'View All Articles'}
          </Link>
        </div>

      </div>
    </section>
  );
}

export default FurnitureBlogSection;