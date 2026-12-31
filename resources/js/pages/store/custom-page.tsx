import React from 'react';
import { Head, Link } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import HeritageAbout from './heritage/HeritageAbout';
import { ChevronRight } from 'lucide-react';
import { generateStoreUrl } from '@/utils/store-url-helper';


interface CustomPageProps {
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
    created_at: string;
    updated_at: string;
  };
  store?: any;
  storeContent?: any;
  theme?: string;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  userName?: string;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

export default function CustomPage({
  page,
  store = {},
  storeContent,
  theme = 'default',
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  userName = '',
  customPages = [],
}: CustomPageProps) {
  // Get theme-specific components
  const actualTheme = store?.theme || theme;

  // Use dynamic imports for theme-specific custom pages to avoid circular dependencies
  const [ThemeCustomPage, setThemeCustomPage] = React.useState<React.ComponentType<any> | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const loadThemeCustomPage = async () => {
      if (actualTheme === 'default' || actualTheme === 'home-accessories') {
        setThemeCustomPage(null);
        setIsLoading(false);
        return;
      }

      try {
        let customPageModule;
        switch (actualTheme) {
          case 'beauty-cosmetics':
            customPageModule = await import('@/pages/store/beauty-cosmetics/BeautyCustomPage');
            break;
          case 'fashion':
            customPageModule = await import('@/pages/store/fashion/FashionCustomPage');
            break;
          case 'electronics':
            customPageModule = await import('@/pages/store/electronics/ElectronicsCustomPage');
            break;
          case 'jewelry':
            customPageModule = await import('@/pages/store/jewelry/JewelryCustomPage');
            break;
          case 'watches':
            customPageModule = await import('@/pages/store/watches/WatchesCustomPage');
            break;
          case 'furniture-interior':
            customPageModule = await import('@/pages/store/furniture-interior/FurnitureCustomPage');
            break;
          case 'cars-automotive':
            customPageModule = await import('@/pages/store/cars-automotive/CarsCustomPage');
            break;
          case 'baby-kids':
            customPageModule = await import('@/pages/store/baby-kids/BabyKidsCustomPage');
            break;
          case 'perfume-fragrances':
            customPageModule = await import('@/pages/store/perfume-fragrances/PerfumeCustomPage');
            break;
          default:
            setThemeCustomPage(null);
            setIsLoading(false);
            return;
        }
        setThemeCustomPage(() => customPageModule.default);
      } catch (error) {
        console.error('Failed to load theme custom page:', error);
        setThemeCustomPage(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadThemeCustomPage();
  }, [actualTheme]);

  // Show loading or wait for theme to load
  if (isLoading) {
    return null;
  }

  // If theme has a specific custom page, use it
  if (ThemeCustomPage) {
    return (
      <ThemeCustomPage
        page={page || {}}
        store={store || {}}
        storeContent={storeContent || {}}
        cartCount={cartCount || 0}
        wishlistCount={wishlistCount || 0}
        isLoggedIn={isLoggedIn || false}
        customPages={customPages || []}
        userName={userName || ''}
      />
    );
  }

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
        userName={userName}
        customPages={customPages}
        storeContent={storeContent}
        storeId={store?.id}
        theme={store?.theme}
      >
        {actualTheme === 'heritage' && store?.slug === 'bobby-suthars-store' ? (
          <HeritageAbout title={page.title} content={page.content} store={store} storeContent={storeContent} />
        ) : <>
        {/* Breadcrumb */}
        <div className="bg-gray-50 border-b border-gray-100 py-4">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center text-[10px] font-bold uppercase tracking-widest">
              <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 hover:text-gray-900 transition-colors">Home</Link>
              <ChevronRight className="h-3 w-3 mx-2 text-gray-300" />
              <span className="text-gray-900">{page?.title || 'Page'}</span>
            </div>
          </div>
        </div>

        {/* Page Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-3">Information</span>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">{page?.title || 'Page'}</h1>
          </div>
        </div>

        {/* Content */}
        <div dangerouslySetInnerHTML={{ __html: page?.content || '' }} />
        </>}
      </StoreLayout>
    </>
  );
}
