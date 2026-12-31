import React from 'react';
import { Head, Link } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface BabyKidsCustomPageProps {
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

export default function BabyKidsCustomPage({
  page = {},
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: BabyKidsCustomPageProps) {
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
        <main className="min-h-screen bg-white">
          
          {/* Breadcrumb Section - Light Background */}
          <section className="bg-[#EFECF3] border-b border-[#EAE4F2]">
            <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-3">
              <nav className="flex items-center gap-2.5 text-sm" aria-label="Breadcrumb">
                <Link 
                  href={generateStoreUrl('store.home', store)} 
                  className="text-[#837398] hover:text-[#917EAD] transition-colors duration-300 font-medium"
                >
                  Home
                </Link>
                <svg className="w-4 h-4 text-[#917EAD]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                </svg>
                <span className="text-[#342A45] font-bold truncate">
                  {page?.title ? (page.title.length > 50 ? page.title.substring(0, 50) + '...' : page.title) : 'Page'}
                </span>
              </nav>
            </div>
          </section>

          {/* Banner Section - Theme Primary Color */}
          <section className="bg-[#917EAD] py-12 lg:py-16">
            <div className="container mx-auto px-4 sm:px-6 lg:px-12">
              <div className="text-center max-w-3xl mx-auto">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.1] tracking-tight">
                  {page?.title || 'Page'}
                </h1>
              </div>
            </div>
          </section>

          {/* Content Section */}
          <section className="bg-white py-16 lg:py-20">
            <div className="container mx-auto px-4 sm:px-6 lg:px-12">
              <div>
                <div 
                  className="prose prose-base lg:prose-lg max-w-none prose-headings:text-[#342A45] prose-headings:font-extrabold prose-p:text-[#837398] prose-p:font-medium prose-p:leading-relaxed prose-a:text-[#917EAD] hover:prose-a:text-[#7A6894] prose-a:font-bold prose-strong:text-[#342A45] prose-strong:font-extrabold prose-ul:text-[#837398] prose-ol:text-[#837398] prose-li:font-medium prose-img:rounded-2xl"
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