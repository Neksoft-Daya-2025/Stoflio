import React from 'react';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { Link, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface BlogPost {
  id: number;
  title: string;
  slug: string;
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
}

interface BlogSectionProps {
  title?: string;
  subtitle?: string;
  posts?: BlogPost[];
  content?: any;
}

export default function BlogSection({
  title = "Latest from Our Blog",
  subtitle = "Read our latest articles and get inspired",
  posts = [],
  content
}: BlogSectionProps) {
  const { props } = usePage();
  const store = props.store;
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <section className="py-24 bg-white border-t border-gray-100">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 mb-4">{content?.title || title}</h2>
            <p className="text-gray-500 text-lg">
              {content?.description || subtitle}
            </p>
          </div>
          {posts.length > 0 && (
            <Link 
              href={generateStoreUrl('store.blog', store)}
              className="hidden md:inline-flex items-center text-sm font-semibold uppercase tracking-widest text-gray-900 hover:text-gray-600 transition-colors border-b-2 border-gray-900 pb-1"
            >
              {content?.view_all_text || 'View All Articles'}
            </Link>
          )}
        </div>
        
        {posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <article 
                key={post.id} 
                className="group flex flex-col"
              >
                <Link 
                  href={generateStoreUrl('store.blog.show', store, {slug: post.slug})} 
                  className="block aspect-[4/3] overflow-hidden bg-gray-100 mb-6"
                >
                  <img 
                    src={post.featured_image ? getImageUrl(post.featured_image) : `https://placehold.co/800x600?text=${encodeURIComponent(post.title)}`}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-in-out"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://placehold.co/800x600?text=${encodeURIComponent(post.title)}`;
                    }}
                  />
                </Link>
              
              <div className="flex flex-col flex-grow">
                {post.category && (
                  <span className="text-xs text-gray-500 uppercase tracking-widest mb-3">
                    {post.category.name}
                  </span>
                )}
                
                <h3 className="text-xl font-bold mb-3 line-clamp-2">
                  <Link 
                    href={generateStoreUrl('store.blog.show', store, {slug: post.slug})}
                    className="text-gray-900 group-hover:text-gray-600 transition-colors"
                  >
                    {post.title}
                  </Link>
                </h3>
                
                <p className="text-gray-500 mb-6 line-clamp-2 flex-grow">
                  {post.excerpt}
                </p>
                
                <div className="flex items-center text-sm text-gray-400 mt-auto pt-4 border-t border-gray-100">
                  <div className="flex items-center mr-4">
                    <span>{formatDate(post.published_at)}</span>
                  </div>
                </div>
              </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border border-gray-100 bg-gray-50">
            <p className="text-gray-500">No blog posts available at the moment.</p>
          </div>
        )}
        
        {posts.length > 0 && (
          <div className="text-center mt-12 md:hidden">
            <Link 
              href={generateStoreUrl('store.blog', store)}
              className="inline-flex items-center text-sm font-semibold uppercase tracking-widest text-gray-900 hover:text-gray-600 transition-colors border-b-2 border-gray-900 pb-1"
            >
              {content?.view_all_text || 'View All Articles'}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}