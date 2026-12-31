import React from 'react';
import { Head, Link } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface WatchesCustomPageProps {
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

export default function WatchesCustomPage({
  page = {},
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: WatchesCustomPageProps) {
  const pageTitle = page?.title || 'Page';

  return (
    <>
      <Head>
        <title>{`${page?.meta_title || pageTitle} - ${store?.name || 'Store'}`}</title>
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
        <main className="min-h-screen bg-white">
          <section className="border-b border-[#CAD5E2] bg-[#F0F4F8]">
            <div className="container mx-auto px-4 py-4 sm:px-8 lg:px-12">
              <nav className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#64748B]" aria-label="Breadcrumb">
                <Link href={generateStoreUrl('store.home', store)} className="transition-colors duration-300 hover:text-[#0A192F]">
                  Home
                </Link>
                <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
                  <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]"></span>
                </span>
                <span className="max-w-[320px] truncate font-medium text-[#0A192F]">{pageTitle}</span>
              </nav>
            </div>
          </section>

          <section className="bg-[#0A192F] py-16 text-white lg:py-20">
            <div className="container mx-auto px-4 sm:px-8 lg:px-12">
              <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
                <h1 className="font-serif text-5xl leading-tight tracking-tight text-[#C39F6F] md:text-6xl">
                  {pageTitle}
                </h1>
              </div>
            </div>
          </section>

          <section className="bg-white py-14 lg:py-20">
            <div className="container mx-auto px-4 sm:px-8 lg:px-12">
              <article
                className="prose prose-slate max-w-none prose-headings:font-serif prose-headings:text-[#0A192F] prose-p:text-[#475569] prose-p:font-light prose-p:leading-8 prose-a:text-[#C39F6F] prose-strong:text-[#0A192F] prose-blockquote:border-l-[#C39F6F] prose-blockquote:text-[#0A192F] prose-img:rounded-sm prose-img:bg-[#F0F4F8]"
                dangerouslySetInnerHTML={{ __html: page?.content || '' }}
              />
            </div>
          </section>
        </main>
      </StoreLayout>
    </>
  );
}
