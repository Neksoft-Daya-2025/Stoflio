import React from 'react';
import { Link } from '@inertiajs/react';
import { Calendar, User, ChevronRight } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  featured_image?: string;
  created_at: string;
  author?: {
    name: string;
  };
}

interface BlogContent {
  title?: string;
  description?: string;
  read_more_text?: string;
  view_all_text?: string;
}

interface CarsBlogSectionProps {
  posts: BlogPost[];
  content?: BlogContent;
  store?: any;
}

export default function CarsBlogSection({ posts, content, store }: CarsBlogSectionProps) {
  const blogContent = content || {};

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString || Date.now());
      if (isNaN(date.getTime())) {
        return new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
      }
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    }
  };

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        
        {/* Header Section - Same Layout as Featured/Trending */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          {/* Left Side (Title & Subtitle) */}
          <div className="md:w-[65%] lg:w-[70%]">
            <h2 className="text-4xl lg:text-5xl font-black text-[#111827] uppercase tracking-tight mb-4">
            {blogContent.title || 'Latest Updates'}
            </h2>
            <p className="text-base text-[#5A5A5A] max-w-2xl leading-relaxed">
              {blogContent.description || 'Expert insights, installation guides, performance tips, and the latest automotive trends from industry professionals.'}
            </p>
          </div>

          {/* Right Side (Button) */}
          <div className="md:w-[35%] lg:w-[30%] flex md:justify-end shrink-0">
              <Link
                href={generateStoreUrl('store.blog', store)}
                className="inline-flex items-center px-8 py-4 bg-[#CC0000] hover:bg-[#A30000] text-white font-bold text-sm tracking-[0.1em] uppercase transition-colors rounded-none group w-full md:w-auto justify-center"
              >
                {blogContent.view_all_text || 'VIEW ALL ARTICLES'}
                <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
              </Link>
            </div>
        </div>

        {/* Blog Posts Grid */}
        {posts.length > 0 ? (
          <div>
            {/* First Blog - Horizontal 6-6 Split (Image Left, Content Right) */}
            {posts[0] && (
              <Link 
                href={generateStoreUrl('store.blog.show', store, { slug: posts[0].slug })}
                className="group block mb-4"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white border border-gray-200 hover:border-[#CC0000] overflow-hidden rounded-none transition-all duration-300 hover:shadow-lg">
                  
                  {/* Left Side - Image (6 cols) */}
                  <div className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto overflow-hidden bg-[#F4F5F7]">
                    <img
                      src={getImageUrl(posts[0].featured_image) || `https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=800&q=80`}
                      alt={posts[0].title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://placehold.co/800x500/F4F5F7/111827?text=${encodeURIComponent(posts[0].title)}`;                      }}
                    />
                  </div>

                  {/* Right Side - Content (6 cols) */}
                  <div className="lg:col-span-6 p-8 lg:p-12 flex flex-col justify-center">
                    {/* Meta */}
                    <div className="flex items-center text-[#5A5A5A] text-xs mb-4">
                      <Calendar className="w-3.5 h-3.5 mr-1.5" strokeWidth={2} />
                      <span className="font-medium">{formatDate(posts[0].created_at)}</span>
                      {posts[0].author && (
                        <>
                          <span className="mx-2">•</span>
                          <User className="w-3.5 h-3.5 mr-1.5" strokeWidth={2} />
                          <span className="font-medium">{posts[0].author.name}</span>
                        </>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="text-3xl lg:text-4xl font-black text-[#111827] uppercase tracking-tight leading-tight mb-4 group-hover:text-[#CC0000] transition-colors">
                      {posts[0].title}
                    </h3>

                    {/* Excerpt */}
                    {posts[0].excerpt && (
                      <p className="text-base text-[#5A5A5A] leading-relaxed mb-6">
                        {posts[0].excerpt}
                      </p>
                    )}

                    {/* Read More */}
                    <div className="flex items-center text-[#CC0000] text-sm font-bold tracking-[0.1em] uppercase">
                      {blogContent.read_more_text || 'READ FULL ARTICLE'}
                      <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
                    </div>
                  </div>
                </div>
              </Link>
            )}

            {/* Bottom 2 Blogs - Vertical 6-6 Split - Balanced Height */}
            {posts.length >= 2 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {posts.slice(1, 3).map((post) => (
                  <Link
                    key={post.id}
                    href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                    className="group bg-white border border-gray-200 hover:border-[#CC0000] overflow-hidden rounded-none transition-all duration-300 hover:shadow-lg"
                  >
                    {/* Image - Balanced Height */}
                    <div className="relative aspect-[12/5] overflow-hidden bg-[#F4F5F7]">
                      <img
                        src={getImageUrl(post.featured_image) || `https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=600&q=80`}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://placehold.co/600x338/F4F5F7/111827?text=${encodeURIComponent(post.title)}`;
                        }}
                      />
                    </div>

                    {/* Content - Balanced Padding */}
                    <div className="p-5">
                      {/* Meta */}
                      <div className="flex items-center text-[#5A5A5A] text-xs mb-2">
                        <Calendar className="w-3.5 h-3.5 mr-1.5" strokeWidth={2} />
                        <span className="font-medium">{formatDate(post.created_at)}</span>
                      </div>

                      {/* Title */}
                      <h4 className="text-lg font-black text-[#111827] uppercase tracking-tight leading-tight mb-3 line-clamp-2 group-hover:text-[#CC0000] transition-colors">
                        {post.title}
                      </h4>

                      {/* Excerpt - Short */}
                      {post.excerpt && (
                        <p className="text-sm text-[#5A5A5A] leading-relaxed line-clamp-2 mb-3">
                          {post.excerpt}
                        </p>
                      )}

                      {/* Read More */}
                      <div className="flex items-center text-[#CC0000] text-xs font-bold tracking-wide uppercase">
                        {blogContent.read_more_text || 'READ ARTICLE'}
                        <ChevronRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="bg-[#F4F5F7] border border-gray-200 p-12 rounded-none">
              <div className="text-gray-400 mb-4">
                <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
              </div>
              <h3 className="text-lg font-black text-[#111827] uppercase tracking-tight mb-2">No Blog Posts</h3>
              <p className="text-sm text-gray-500">Blog posts will appear here once they are published.</p>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
