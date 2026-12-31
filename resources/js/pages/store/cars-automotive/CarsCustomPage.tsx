import React from 'react';
import { Head, Link } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { ChevronRight } from 'lucide-react';

interface CarsCustomPageProps {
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

export default function CarsCustomPage({
  page = {},
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: CarsCustomPageProps) {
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
        storeName={store.name}
        logo={store.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
        storeContent={storeContent}
        storeId={store.id}
        theme={store.theme}
      >
        {/* Banner & Breadcrumbs - Matching Blog Pages */}
        <section className="bg-[#111827]">
          <div className="container mx-auto px-4 py-8 lg:py-12">
            <nav className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] uppercase text-white/50 mb-8" aria-label="Breadcrumb">
              <Link href={generateStoreUrl('store.home', store)} className="hover:text-white transition-colors">
                HOME
              </Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white line-clamp-1">{page?.title || 'PAGE'}</span>
            </nav>

            <div>
              <h1 className="text-3xl lg:text-5xl font-black text-white uppercase tracking-tight leading-tight">
                {page?.title || 'Page'}
              </h1>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section className="bg-white py-16 lg:py-24">
          <div className="container mx-auto px-4">
            <div
              className="prose prose-lg max-w-none prose-headings:font-black prose-headings:text-[#111827] prose-headings:uppercase prose-headings:tracking-tight prose-p:text-[#5A5A5A] prose-p:leading-relaxed prose-a:text-[#CC0000] prose-a:font-bold prose-a:no-underline hover:prose-a:underline prose-img:rounded-none prose-img:border prose-img:border-gray-200 prose-blockquote:border-l-4 prose-blockquote:border-[#CC0000] prose-blockquote:bg-[#F5F5F5] prose-blockquote:p-6 prose-blockquote:not-italic prose-blockquote:text-[#111827] prose-blockquote:font-medium prose-ul:text-[#5A5A5A] prose-ol:text-[#5A5A5A] marker:text-[#CC0000]"
              dangerouslySetInnerHTML={{ __html: page?.content || '' }}
            />
          </div>
        </section>
      </StoreLayout>
    </>
  );
}