import React from 'react';
import { Head, Link } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface FurnitureCustomPageProps {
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

export default function FurnitureCustomPage({
  page,
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: FurnitureCustomPageProps) {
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
        theme={store?.theme || 'furniture-interior'}
      >
        <main className="min-h-screen bg-white">
          
          {/* Breadcrumb Navigation */}
          <section className="border-b border-[#2C2A28]/5 bg-[#F5F2EC]/50 py-4">
            <div className="container mx-auto px-6 lg:px-12">
              <nav className="flex items-center text-sm font-light overflow-x-auto no-scrollbar">
                <Link href={generateStoreUrl('store.home', store)} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors whitespace-nowrap">
                  Home
                </Link>
                <span className="mx-3 text-[#2C2A28]/30 font-light shrink-0">/</span>
                <span className="text-[#2C2A28] font-light shrink min-w-0">
                  {page?.title ? (page.title.length > 40 ? page.title.substring(0, 40) + '...' : page.title) : 'Page'}
                </span>
              </nav>
            </div>
          </section>

          {/* Banner Section */}
          <section className="bg-[#2C2A28] py-12 lg:py-16">
            <div className="container mx-auto px-6 lg:px-12 text-center">
              <h1 className="text-3xl lg:text-5xl font-serif text-[#F5F2EC] max-w-4xl mx-auto">
                {page?.title || 'Page'}
              </h1>
            </div>
          </section>

          {/* Content Section */}
          <section className="py-16 lg:py-24">
            <div className="container mx-auto px-6 lg:px-12">
              <div className="mx-auto">
                <div 
                  className="prose prose-base lg:prose-lg prose-headings:font-serif prose-headings:text-[#2C2A28] prose-headings:font-normal prose-p:text-[#2C2A28]/70 prose-p:font-light prose-p:leading-relaxed prose-a:text-[#9A7E64] hover:prose-a:text-[#2C2A28] prose-img:rounded-2xl prose-strong:text-[#2C2A28] max-w-none"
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