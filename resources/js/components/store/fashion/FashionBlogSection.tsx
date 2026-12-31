import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { usePage } from '@inertiajs/react';

interface BlogPost {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    featured_image?: string;
    published_at: string;
    author: {
        name: string;
    };
}

interface FashionBlogSectionProps {
    posts?: BlogPost[];
    content?: any;
}

export default function FashionBlogSection({ posts = [], content }: FashionBlogSectionProps) {
    const { props } = usePage();
    const store = props.store;

    // Theme Colors
    const primaryColor = '#9A3B52';
    const textDark = '#4A2A33';

    return (
        <section className="bg-[#FCFAF8] py-20 lg:py-32">
            <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                {/* Section Header - Centered Layout */}
                <div className="mx-auto mb-16 flex max-w-3xl flex-col items-center text-center">
                    <div className="mb-6 h-1 w-16 rounded-full" style={{ backgroundColor: primaryColor }}></div>
                    <h2 className="mb-4 text-3xl font-light tracking-tight md:text-5xl" style={{ color: textDark }}>
                        {content?.title || 'Style Journal'}
                    </h2>
                    <p className="mx-auto max-w-xl text-base font-light text-gray-500 md:text-lg">
                        {content?.description || 'Fashion insights, styling tips, and trend forecasts from industry experts.'}
                    </p>
                </div>

                {posts.length > 0 ? (
                    <>
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                        {posts.map((post) => (
                            <article key={post.id} className="group">
                                {/* Image */}
                                <div className="mb-6 aspect-[4/3] overflow-hidden rounded-[2rem] bg-[#FCFAF8]">
                                    <img
                                        src={getImageUrl(post.featured_image)}
                                        alt={post.title}
                                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src =
                                                `https://placehold.co/600x450/fcfaf8/9A3B52?text=${encodeURIComponent(post.title)}`;
                                        }}
                                    />
                                </div>
                                {/* Content */}
                                <div className="space-y-3 px-1">
                                    <p className="text-xs font-medium" style={{ color: primaryColor }}>
                                        {new Date(post.published_at).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                        })}
                                    </p>
                                    <h3 className="text-xl leading-snug font-medium transition-colors duration-300" style={{ color: textDark }}>
                                        <a
                                            href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                                            className="transition-opacity hover:opacity-70"
                                        >
                                            {post.title}
                                        </a>
                                    </h3>
                                    <p className="line-clamp-2 text-sm leading-relaxed font-light text-gray-500">{post.excerpt}</p>
                                    <div className="pt-2">
                                        <a
                                            href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                                            className="group/link inline-flex items-center gap-2 text-sm font-medium transition-all duration-300"
                                            style={{ color: primaryColor }}
                                        >
                                            {content?.read_more_text || 'Read More'}
                                            <svg
                                                className="h-3.5 w-3.5 transform transition-transform duration-300 group-hover/link:translate-x-1"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                            </svg>
                                        </a>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                    <div className="mt-12 flex justify-center">
                        <a
                            href={generateStoreUrl('store.blog', store)}
                            className="inline-flex items-center justify-center gap-3 rounded-full bg-[#9A3B52] px-8 py-4 text-sm text-white shadow-sm transition-colors duration-300 hover:bg-[#7D2E41]"
                        >
                            {content?.view_all_text || 'View All Articles'}
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </a>
                    </div>
                    </>
                ) : (
                    <div className="rounded-[2rem] border border-gray-100 bg-[#FCFAF8] py-24 text-center shadow-sm">
                        <p className="text-lg font-light text-gray-400">No blog posts available.</p>
                    </div>
                )}
            </div>
        </section>
    );
}
