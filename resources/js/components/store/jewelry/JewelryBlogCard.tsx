import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface JewelryBlogCardProps {
  post: {
    id: number;
    title: string;
    slug: string;
    excerpt?: string;
    content?: string;
    featured_image?: string;
    created_at?: string;
    published_at?: string;
    author?: {
      id: number;
      name: string;
    };
    category?: {
      id: number;
      name: string;
    };
  };
}

function JewelryBlogCard({ post }: JewelryBlogCardProps) {
  const { props } = usePage();
  const store = props.store;
  const postDate = new Date(post.published_at || post.created_at).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
  
  return (
    <article className="group border-b border-[#0D3830]/15 pb-8">
      <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })} className="block">
        <div className="relative mb-7 aspect-[4/3] overflow-hidden bg-[#EAE0CB]">
          <img
            src={post.featured_image ? getImageUrl(post.featured_image) : `https://placehold.co/640x480/EAE0CB/0D3830?text=${encodeURIComponent(post.title)}`}
            alt={post.title}
            className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).src = `https://placehold.co/640x480/EAE0CB/0D3830?text=${encodeURIComponent(post.title)}`;
            }}
            loading="lazy"
          />
          {post.category && (
            <span className="absolute bottom-4 left-4 bg-white px-4 py-2 text-xs font-medium text-[#0D3830]">
              {post.category.name}
            </span>
          )}
        </div>
      </Link>

      <div>
        <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-light text-[#0D3830]/55">
          {post.author?.name && <span>{post.author.name}</span>}
          {post.author?.name && <span className="h-px w-5 bg-[#0D3830]/25"></span>}
          <span>{postDate}</span>
        </div>

        <h3 className="mb-3 font-serif text-2xl leading-tight text-[#0D3830] transition-opacity duration-300 group-hover:opacity-70">
          <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}>
            {post.title}
          </Link>
        </h3>

        <p className="mb-5 line-clamp-2 text-sm font-light leading-6 text-stone-500">
          {post.excerpt || post.content?.substring(0, 120) + '...'}
        </p>

        <Link
          href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
          className="inline-flex items-center text-sm font-medium text-[#0D3830] transition-opacity duration-300 hover:opacity-70"
        >
          Read Article
          <svg className="ml-3 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </Link>
      </div>
    </article>
  );
}

export default JewelryBlogCard;
