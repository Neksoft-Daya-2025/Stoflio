import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';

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
    [key: string]: unknown;
}

interface FashionCustomPageProps {
    page: CustomPage;
    store: StoreData;
    storeContent?: Record<string, unknown>;
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
    customPages?: Array<{
        id: number;
        name: string;
        href: string;
    }>;
}

export default function FashionCustomPage({
    page,
    store = {},
    storeContent = {},
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    customPages = [],
}: FashionCustomPageProps) {
return (
        <>
            <Head>
                <title>{(page.meta_title || page.title || 'Page') + ' - ' + (store.name || 'Store')}</title>
                {page.meta_description && <meta name="description" content={page.meta_description} />}
                {page.meta_keywords && <meta name="keywords" content={page.meta_keywords} />}
                {page.canonical_url && <link rel="canonical" href={page.canonical_url} />}
                {page.index_in_search === false && <meta name="robots" content="noindex,nofollow" />}
            </Head>

            <StoreLayout
                storeName={store.name || 'Store'}
                logo={store.logo}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                isLoggedIn={isLoggedIn}
                customPages={customPages.length > 0 ? customPages : undefined}
                storeContent={storeContent}
                storeId={store.id}
                store={store}
                theme={store.theme || 'fashion'}
            >
                <main className="min-h-screen bg-[#FCFAF8]">
                    <section className="border-b border-[#F1E8EB] bg-[#FCFAF8] py-4">
                        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                            <nav className="flex min-w-0 items-center text-sm font-light">
                                <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 transition-colors hover:text-[#9A3B52]">
                                    Home
                                </Link>
                                <ChevronRight className="mx-3 h-3.5 w-3.5 flex-shrink-0 text-[#D8C6CD]" />
                                <span className="min-w-0 truncate text-[#4A2A33]">{page.title}</span>
                            </nav>
                        </div>
                    </section>

                    <section className="pt-12 lg:pt-20">
                        <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                            <div className="mb-8 flex flex-col justify-between gap-3 border-b border-[#F1E8EB] pb-5 sm:flex-row sm:items-end">
                                <div>
                                    <p className="mb-2 text-xs font-medium text-[#9A3B52]">Information</p>
                                    <h1 className="text-3xl font-light tracking-tight text-[#4A2A33]">{page.title}</h1>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="pb-16 lg:pb-24">
                        <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                            <div className="mx-auto">
                                <div
                                    className="prose prose-lg prose-headings:font-light prose-headings:text-[#4A2A33] prose-p:font-light prose-p:leading-relaxed prose-a:text-[#9A3B52] prose-strong:text-[#4A2A33] prose-img:rounded-[1.5rem] prose-img:border prose-img:border-[#F1E8EB] prose-blockquote:border-l-[#9A3B52] max-w-none"
                                    dangerouslySetInnerHTML={{ __html: page.content || '' }}
                                />
                            </div>
                        </div>
                    </section>
                </main>
            </StoreLayout>
        </>
    );
}
