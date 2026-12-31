import React from 'react';
import HeritageHome from './heritage/HeritageHome';
import EnzoHome from './enzo/EnzoHome';
import StoreLayout from '@/layouts/StoreLayout';
import { Head } from '@inertiajs/react';
import storeTheme from '@/config/store-theme';
import { getThemeComponents } from '@/config/theme-registry';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { CartProvider } from '@/contexts/CartContext';
import { useStoreFavicon } from '@/hooks/use-store-favicon';
import StoreFeatures from '@/components/store/StoreFeatures';

export default function StoreHomepage({ store = {}, storeContent = {}, storeSettings = {}, currencies = [], theme = 'default', categories = [], featuredProducts = [], trendingProducts = [], collectorProducts = [], reelProducts = [], saleProducts = [], blogPosts = [], customPages = [], cartCount = 0, wishlistCount = 0, isLoggedIn = false, baseUrl = '' }) {
  useStoreFavicon();
  
  const content = (storeContent && Object.keys(storeContent).length > 0) ? storeContent : storeTheme;
  const actualTheme = store?.theme || theme;
  if (actualTheme === 'enzo') {
    return <>
      <Head title={`${store.name || 'Vicky Fashion'} | Wholesale Clothing`} />
      <StoreLayout store={store} storeName={store.name || 'Vicky Fashion'} logo={store.logo} storeId={store.id} storeContent={content} theme="enzo" customPages={customPages} cartCount={cartCount} wishlistCount={wishlistCount} isLoggedIn={isLoggedIn}>
        <EnzoHome store={store} content={content} categories={categories} featuredProducts={featuredProducts} trendingProducts={trendingProducts} saleProducts={saleProducts} storeSettings={storeSettings} currencies={currencies} />
      </StoreLayout>
    </>;
  }
  if (actualTheme === 'heritage') {
    return (
      <CartProvider storeId={store.id} isLoggedIn={isLoggedIn}>
        <Head title={store.name || 'Heritage Store'} />
        <HeritageHome store={store} content={content} categories={categories} featuredProducts={featuredProducts} trendingProducts={trendingProducts} collectorProducts={collectorProducts} reelProducts={reelProducts} storeSettings={storeSettings} currencies={currencies} />
      </CartProvider>
    );
  }

  const components = getThemeComponents(actualTheme);
  

  
  const {
    HeroSection,
    CategorySection,
    FeaturedProductsSection,
    NewsletterSection,
    TrendingProductsSection,
    BrandLogoSlider,
    InfoBoxesSection,
    CTASection,
    BlogSection,
    Footer,
  } = components as any;

  return (
    <>
      <Head title={`${store.name || storeTheme.store.name} - Store`} />
      
      <CartProvider storeId={store.id} isLoggedIn={isLoggedIn}>
        <WishlistProvider>
          <StoreLayout
            storeName={store.name || content.store?.name || storeTheme.store.name}
            logo={store.logo || content.store?.logo || storeTheme.store.logo}
            cartCount={cartCount}
            wishlistCount={wishlistCount}
            isLoggedIn={isLoggedIn}
            customPages={customPages}
            storeId={store.id}
            storeContent={content}
            store={store}
            customFooter={<Footer storeName={store.name || storeTheme.store.name} logo={store.logo || storeTheme.store.logo} content={content.footer} />}
          >
            <HeroSection content={content.hero} baseUrl={baseUrl} />
            <CategorySection categories={categories} content={content.categories} />
            <FeaturedProductsSection products={featuredProducts} content={content.featured_products} storeSettings={storeSettings} currencies={currencies} />
            {InfoBoxesSection && <InfoBoxesSection content={content.info_boxes} storeSettings={storeSettings} currencies={currencies} />}
            {CTASection && <CTASection content={content.cta_section} ctaBoxes={content.cta_section?.cta_boxes || content.cta_boxes} bottomSection={content.cta_section?.cta_bottom_section || content.cta_bottom_section || content.cta_section?.cta_bottom || content.cta_bottom} />}
            <TrendingProductsSection products={trendingProducts} content={content.trending_products} stats={content.trending_stats} designProcess={content.design_process} storeSettings={storeSettings} currencies={currencies} />
            {content.store_features?.boxes?.length > 0 && <StoreFeatures infoBoxes={content.store_features.boxes} />}
            <BrandLogoSlider content={{...content.brand_logos, stats: content.brand_logos?.stats || content.stats_section?.stats}} />
            <NewsletterSection content={content.newsletter} />
            <BlogSection posts={blogPosts} content={content.blog} storeSlug={store.slug} store={store} />
          </StoreLayout>
        </WishlistProvider>
      </CartProvider>
    </>
  );
}

