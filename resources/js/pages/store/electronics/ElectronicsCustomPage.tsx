import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link } from '@inertiajs/react';

interface CustomPage {
    id: number;
    title: string;
    content: string;
    slug: string;
    meta_title?: string;
    meta_description?: string;
    meta_keywords?: string;
    canonical_url?: string;
    index_in_search?: boolean;
}

interface StoreData {
    id?: number;
    name?: string;
    logo?: string | null;
    theme?: string;
    slug?: string;
    [key: string]: unknown;
}

interface ElectronicsCustomPageProps {
    store: StoreData;
    page: CustomPage;
    storeContent?: Record<string, unknown>;
    customPages?: Array<{
        id: number;
        name: string;
        href: string;
    }>;
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
}

export default function ElectronicsCustomPage({
    store = {},
    page,
    storeContent = {},
    customPages = [],
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
}: ElectronicsCustomPageProps) {
    const primaryColor = storeContent?.theme_colors?.primary || '#3A86FF';
    return (
        <>
            <Head>
                <title>{`${page?.meta_title || page?.title || 'Page'} - ${store?.name || 'Store'}`}</title>
                {page?.meta_description && <meta name="description" content={page.meta_description} />}
                {page?.meta_keywords && <meta name="keywords" content={page.meta_keywords} />}
                {page?.canonical_url && <link rel="canonical" href={page.canonical_url} />}
                {page?.index_in_search === false && <meta name="robots" content="noindex,nofollow" />}
            </Head>

            <StoreLayout
                storeName={store?.name || 'Store'}
                logo={store?.logo || undefined}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                isLoggedIn={isLoggedIn}
                customPages={customPages}
                storeContent={storeContent}
                storeId={store?.id}
                theme={store?.theme}
            >
                <main 
                    className="min-h-screen bg-white"
                    style={{ 
                        '--primary': primaryColor,
                        '--primary-light': `${primaryColor}1a`
                    } as React.CSSProperties}
                >
                    <div className="border-b border-slate-200 bg-slate-50 py-4">
                        <div className="container mx-auto px-4">
                            <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
                                <Link
                                    href={generateStoreUrl('store.home', store)}
                                    className="font-medium text-slate-500 transition-colors hover:text-[var(--primary)]"
                                >
                                    Home
                                </Link>
                                <span className="text-slate-300">/</span>
                                <span className="max-w-[320px] truncate font-semibold text-slate-900">{page?.title || 'Page'}</span>
                            </div>
                        </div>
                    </div>

                    <section className="border-b border-slate-100 bg-slate-50 py-10 md:py-12">
                        <div className="container mx-auto px-4">
                            <div className="max-w-4xl">
                                <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">{page?.title || 'Page'}</h1>
                            </div>
                        </div>
                    </section>

                    <section className="py-12 lg:py-16">
                        <div className="container mx-auto px-4">
                            <div className="mx-auto">
                                <div
                                    className="prose prose-slate prose-lg prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-slate-900 prose-a:text-[var(--primary)] prose-strong:text-slate-900 prose-img:rounded-lg prose-img:border prose-img:border-slate-200 prose-blockquote:border-l-[var(--primary)] max-w-none"
                                    dangerouslySetInnerHTML={{ __html: page?.content || '' }}
                                />
                            </div>
                        </div>
                    </section>
                </main>
            </StoreLayout>
        </>
    );
}
