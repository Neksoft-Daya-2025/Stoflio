import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, CalendarDays, UserRound } from 'lucide-react';

interface BlogPost {
    id: number;
    title: string;
    excerpt?: string;
    slug: string;
    featured_image?: string;
    created_at?: string;
    published_at?: string;
    author?: {
        name?: string;
    };
}

interface ElectronicsBlogSectionProps {
    posts?: BlogPost[];
    content?: {
        title?: string;
        description?: string;
        view_all_text?: string;
        read_more_text?: string;
    };
}

interface PageProps {
    store?: {
        id?: number;
        slug?: string;
        theme?: string;
    };
}

const formatDate = (date?: string) => {
    if (!date) return null;

    return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
};

export default function ElectronicsBlogSection({ posts = [], content }: ElectronicsBlogSectionProps) {
    const { props } = usePage<PageProps>();
    const store = props.store;
    const storeContent = (props as any).storeContent;
    const primaryColor = storeContent?.theme_colors?.primary || '#3A86FF';

    if (!posts.length) return null;

    return (
        <section 
            className="bg-white py-16"
            style={{ '--primary': primaryColor } as React.CSSProperties}
        >
            <div className="container mx-auto px-4 lg:px-8">
                <div className="mb-10 max-w-3xl">
                    <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">{content?.title || 'Tech Blog'}</h2>
                    <p className="mt-2 text-base leading-relaxed text-slate-600">
                        {content?.description || 'Latest tech reviews, buying guides, and industry insights from our electronics experts.'}
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {posts.map((post) => {
                        const postDate = formatDate(post.published_at || post.created_at);

                        return (
                            <article
                                key={post.id}
                                className="group flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-all duration-300 hover:border-[var(--primary)] hover:shadow-xl hover:shadow-slate-200/70"
                            >
                                <Link
                                    href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                                    className="block overflow-hidden bg-slate-50"
                                >
                                    <div className="aspect-[16/10]">
                                        <img
                                            src={getImageUrl(post.featured_image)}
                                            alt={post.title}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            onError={(event) => {
                                                (event.target as HTMLImageElement).src =
                                                    `https://placehold.co/640x400/f8fafc/3b82f6?text=${encodeURIComponent(post.title)}`;
                                            }}
                                        />
                                    </div>
                                </Link>

                                <div className="flex flex-1 flex-col border-t border-slate-100 bg-slate-50 p-5">
                                    <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-500">
                                        {postDate && (
                                            <span className="inline-flex items-center">
                                                <CalendarDays className="mr-1.5 h-3.5 w-3.5 text-[var(--primary)]" />
                                                {postDate}
                                            </span>
                                        )}
                                        {post.author?.name && (
                                            <span className="inline-flex items-center">
                                                <UserRound className="mr-1.5 h-3.5 w-3.5 text-[var(--primary)]" />
                                                {post.author.name}
                                            </span>
                                        )}
                                    </div>

                                    <h3 className="line-clamp-2 text-lg leading-snug font-bold text-slate-900 transition-colors group-hover:text-[var(--primary)]">
                                        <Link href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}>{post.title}</Link>
                                    </h3>

                                    {post.excerpt && <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">{post.excerpt}</p>}

                                    <Link
                                        href={generateStoreUrl('store.blog.show', store, { slug: post.slug })}
                                        className="mt-auto inline-flex items-center pt-5 text-sm font-bold text-[var(--primary)] transition-all hover:opacity-80"
                                    >
                                        {content?.read_more_text || 'Read More'}
                                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                                    </Link>
                                </div>
                            </article>
                        );
                    })}
                </div>

                <div className="mt-10 text-center">
                    <Link
                        href={generateStoreUrl('store.blog', store)}
                        className="inline-flex items-center gap-2 rounded bg-[var(--primary)] px-8 py-3.5 font-semibold text-white shadow-lg transition-all duration-200 hover:opacity-90 hover:shadow-xl"
                    >
                        {content?.view_all_text || 'View All Articles'}
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
