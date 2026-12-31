import React from 'react';
import { Head, Link } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface BeautyCustomPageProps {
  page: {
    id: number;
    title: string;
    content: string;
    slug: string;
    meta_title?: string;
    meta_description?: string;
    meta_keywords?: string;
    canonical_url?: string;
    index_in_search?: boolean;
  };
  store: any;
  storeContent?: any;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

export default function BeautyCustomPage({
  page = {},
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: BeautyCustomPageProps) {
  return (
    <>
      <Head>
        <title>{(page?.meta_title || page?.title || 'Page') + ' - ' + (store?.name || 'Store')}</title>
        {page?.meta_description && <meta name="description" content={page.meta_description} />}
        {page?.meta_keywords && <meta name="keywords" content={page.meta_keywords} />}
        {page?.canonical_url && <link rel="canonical" href={page.canonical_url} />}
        {page?.index_in_search === false && <meta name="robots" content="noindex,nofollow" />}
      </Head>

      <StoreLayout
        storeName={store?.name || 'Store'}
        logo={store?.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages.length > 0 ? customPages : undefined}
        storeContent={storeContent}
        storeId={store?.id}
        theme={store?.theme}
      >
        <main className="min-h-screen bg-white" style={{ '--primary': storeContent?.theme_colors?.primary || '#EF7B8E', '--primary-light': `${storeContent?.theme_colors?.primary || '#EF7B8E'}1a` } as React.CSSProperties}>
          <div className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-4">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
                <Link href={generateStoreUrl('store.home', store)} className="font-medium text-gray-500 transition-colors hover:text-[var(--primary)]">
                  Home
                </Link>
                <span className="text-[var(--primary-light)]">/</span>
                <span className="max-w-[280px] truncate font-semibold text-gray-900">{page?.title || 'Page'}</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-5 lg:py-6">
            <div className="container mx-auto px-4 lg:px-8">
              <h1 className="font-serif text-4xl leading-tight text-gray-900 md:text-5xl">{page?.title || 'Page'}</h1>
            </div>
          </section>

          <section className="bg-white py-14 lg:py-20">
            <div className="container mx-auto px-4 lg:px-8">
              <article
                className="prose max-w-none text-gray-700 prose-headings:font-serif prose-headings:font-normal prose-headings:text-gray-900 prose-p:text-gray-600 prose-p:leading-7 prose-a:text-[var(--primary)] prose-strong:text-gray-900 prose-ul:text-gray-600 prose-ol:text-gray-600 prose-li:marker:text-[var(--primary)] prose-img:rounded-2xl"
                dangerouslySetInnerHTML={{ __html: page?.content || '' }}
              />
            </div>
          </section>
        </main>
      </StoreLayout>
    </>
  );
}
