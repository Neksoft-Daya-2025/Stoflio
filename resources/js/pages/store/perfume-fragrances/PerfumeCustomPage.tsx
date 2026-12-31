import React from 'react';
import { Head, Link } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface PerfumeCustomPageProps {
  page: {
    id: number;
    title: string;
    content: string;
    slug: string;
    excerpt?: string;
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

export default function PerfumeCustomPage({
  page,
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: PerfumeCustomPageProps) {
  // Theme Colors
  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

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
        theme={store?.theme || 'perfume-fragrances'}
      >
        <main 
          className="min-h-screen bg-white"
          style={{ '--primary': primaryColor } as any}
        >
          
          {/* Breadcrumb Navigation */}
          <section className="border-b border-[var(--primary)]/10 bg-[#F5EDE6] py-4">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <nav className="flex items-center text-sm font-light w-full">
                  <Link 
                    href={generateStoreUrl('store.home', store)} 
                    className="text-gray-600 hover:text-[var(--primary)] transition-colors shrink-0"
                  >
                    Home
                  </Link>
                  <span className="mx-2 sm:mx-3 text-gray-400 shrink-0">/</span>
                  <span className="text-[var(--primary)] font-medium truncate min-w-0">
                    {page?.title || 'Page'}
                  </span>
                </nav>
              </div>
            </div>
          </section>

          {/* Banner Section */}
          <section className="bg-[var(--primary)] py-16 lg:py-20">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto text-center">
                <h1 className="text-4xl lg:text-5xl font-serif text-[#F5EDE6] max-w-4xl mx-auto">
                  {page?.title || 'Page'}
                </h1>
              </div>
            </div>
          </section>

          {/* Content Section */}
          <section className="py-20 lg:py-28">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="container mx-auto">
                {page.content ? (
                  <div 
                    className="prose prose-base lg:prose-lg prose-headings:font-serif prose-headings:text-[var(--primary)] prose-headings:font-normal prose-p:text-gray-700 prose-p:font-light prose-p:leading-relaxed prose-a:text-[var(--primary)] hover:prose-a:text-[#E8825A] prose-img:rounded-sm prose-strong:text-[var(--primary)] prose-li:text-gray-700 max-w-none"
                    dangerouslySetInnerHTML={{ __html: page?.content || '' }}
                  />
                ) : (
                  <div className="text-center py-20">
                    <div className="w-24 h-24 bg-[#F5EDE6] rounded-sm flex items-center justify-center mx-auto mb-8">
                      <svg className="w-12 h-12 text-[var(--primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <h3 className="text-3xl font-serif text-[var(--primary)] mb-4">Content Coming Soon</h3>
                    <p className="text-gray-600 font-light max-w-md mx-auto">
                      This page is being prepared with exclusive content. Please check back soon.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

        </main>
      </StoreLayout>
    </>
  );
}