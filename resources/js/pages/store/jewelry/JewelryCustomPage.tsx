import { Head, Link } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface JewelryCustomPageProps {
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

export default function JewelryCustomPage({
  page = {},
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: JewelryCustomPageProps) {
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
          <div className="border-b border-[#0D3830]/10 bg-[#EAE0CB] py-4">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#0D3830]/60">
                <Link href={generateStoreUrl('store.home', store)} className="font-semibold transition-colors hover:text-[#0D3830]">
                  Home
                </Link>
                <span className="h-px w-5 bg-[#0D3830]/25" />
                <span className="max-w-[320px] truncate font-semibold text-[#0D3830]">{pageTitle}</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[#0D3830]/10 bg-[#0D3830] py-10 lg:py-14">
            <div className="container mx-auto px-4 lg:px-12">
              <h1 className="text-center font-serif text-4xl leading-tight text-[#EAE0CB] md:text-5xl">
                {pageTitle}
              </h1>
            </div>
          </section>

          <section className="py-16 lg:py-24">
            <div className="container mx-auto px-4 lg:px-12">
              {/*
                Custom-page content is rendered from database-stored HTML (see dangerouslySetInnerHTML
                below). Tailwind's build only generates CSS for classes it can find in this repo's
                source files, so it never sees classes that exist only inside that stored HTML. This
                hidden block references every utility class used by the Jewelry theme's custom-page
                templates (about/contact/faq/shipping/return) purely so Tailwind generates the CSS for
                them - it is never shown to users. Keep it in sync with the stored HTML.
              */}
              <div aria-hidden="true" className="hidden">
                <span
                  className="absolute aspect-[4/5] aspect-square bg-[#0D3830] bg-[#0D3830]/30 bg-[#0D3830]/40 bg-[#EAE0CB] bg-stone-100 bg-transparent block border border-0 border-[#0D3830] border-[#0D3830]/10 border-[#0D3830]/20 border-[#0D3830]/30 border-[#1F4C43] border-[#EAE0CB] border-[#EAE0CB]/30 border-[10px] border-b border-l-2 border-t border-white border-y bottom-0 cursor-pointer duration-500 flex flex-col font-bold font-light font-medium font-normal font-semibold font-serif gap-12 gap-2 gap-3 gap-4 gap-5 gap-6 gap-8 grid group group-hover:translate-x-1 group-open:block group-open:hidden h-10 h-12 h-16 h-2 h-4 h-5 h-6 h-7 h-8 h-9 h-full h-px hidden hover:bg-[#0D3830] hover:bg-[#1F4C43] hover:bg-[#EAE0CB] hover:bg-white hover:text-[#0D3830] hover:text-[#1F4C43] hover:text-[#EAE0CB] inline-flex inset-0 items-center items-start items-stretch justify-between justify-center justify-end leading-6 leading-7 leading-8 leading-snug leading-tight left-0 lg:border-b-0 lg:border-l lg:border-r lg:border-t-0 lg:col-span-2 lg:col-span-3 lg:flex-row lg:flex-shrink-0 lg:gap-16 lg:grid-cols-2 lg:grid-cols-5 lg:items-center lg:items-end lg:justify-between lg:justify-self-end lg:min-h-0 lg:ml-auto lg:mx-0 lg:p-12 lg:p-14 lg:px-12 lg:px-14 lg:px-16 lg:py-12 lg:py-14 lg:py-16 lg:space-y-16 lg:space-y-20 list-none m-0 max-w-2xl max-w-3xl max-w-4xl max-w-7xl max-w-md max-w-xl max-w-xs mb-5 md:border-l md:border-t-0 md:grid-cols-3 md:grid-cols-4 md:pl-8 md:pr-6 md:pr-8 md:px-6 md:px-8 md:py-3 md:text-2xl md:text-4xl md:text-5xl min-h-80 min-h-[440px] min-w-0 mt-1 mt-10 mt-12 mt-2 mt-3 mt-4 mt-5 mt-6 mt-7 mt-8 mt-9 mx-auto no-underline not-italic not-prose object-center object-cover overflow-hidden p-3 p-8 pb-1 pb-6 pl-5 pr-12 px-10 px-6 py-10 py-12 py-3 py-4 py-5 py-6 py-7 py-8 py-9 relative right-0 rounded-t-full shrink-0 sm:border-[14px] sm:border-l sm:border-t-0 sm:flex-row sm:flex-wrap sm:gap-6 sm:grid-cols-3 sm:min-h-96 sm:min-h-[500px] sm:p-10 sm:p-4 sm:pl-6 sm:pr-6 sm:px-10 sm:px-6 sm:px-8 sm:py-12 space-y-14 space-y-16 space-y-4 text-2xl text-3xl text-4xl text-[#0D3830] text-[#0D3830]/50 text-[#0D3830]/60 text-[#0D3830]/70 text-[#EAE0CB] text-[#EAE0CB]/60 text-[#EAE0CB]/70 text-[#EAE0CB]/75 text-[#EAE0CB]/80 text-base text-center text-left text-lg text-right text-sm text-stone-600 text-xl text-xs top-0 tracking-wide transition-colors transition-transform w-10 w-12 w-16 w-2 w-24 w-4 w-5 w-6 w-7 w-8 w-9 w-[46%] w-[68%] w-full whitespace-nowrap z-10"
                ></span>
              </div>
              <article
                className="prose prose-stone prose-lg max-w-none font-light leading-8 text-stone-600 prose-headings:font-serif prose-headings:font-normal prose-headings:text-[#0D3830] prose-a:text-[#0D3830] prose-strong:text-[#0D3830] prose-blockquote:border-l-[#0D3830] prose-blockquote:text-[#0D3830] prose-img:bg-[#EAE0CB]"
                dangerouslySetInnerHTML={{ __html: page?.content || '' }}
              />
            </div>
          </section>
        </main>
      </StoreLayout>
    </>
  );
}
