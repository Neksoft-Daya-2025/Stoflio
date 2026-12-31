import { getStoreWhatsApp, applyStoreWhatsAppLinks } from '@/pages/store/heritage/store-whatsapp';
import React, { useEffect } from 'react';
import Header from '@/components/store/Header';
import HeritageHeader from '@/pages/store/heritage/HeritageHeader';
import WelcomePopup from '@/pages/store/heritage/WelcomePopup';
import HeritageFooter from '@/pages/store/heritage/HeritageFooter';
import BobbyEditorialHeader from '@/pages/store/heritage/BobbyEditorialHeader';
import BobbyEditorialFooter from '@/pages/store/heritage/BobbyEditorialFooter';
import { EnzoHeader, EnzoFooter } from '@/pages/store/enzo/EnzoChrome';
import storeTheme from '@/config/store-theme';
import { CartProvider } from '@/contexts/CartContext';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { StoreContentProvider, useStoreContent } from '@/contexts/StoreContentContext';
import { getThemeComponents } from '@/config/theme-registry';
import { useStoreFavicon } from '@/hooks/use-store-favicon';
import PWAProvider from '@/components/pwa/PWAProvider';
import WhatsAppWidget from '@/components/WhatsAppWidget';
import { usePage } from '@inertiajs/react';

interface StoreLayoutProps {
  children: React.ReactNode;
  storeName?: string;
  logo?: string;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  userName?: string;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
  storeId?: number;
  storeContent?: any;
  customFooter?: React.ReactNode;
  theme?: string;
  store?: any;
}

function StoreLayoutContent({
  children,
  storeName,
  logo,
  cartCount,
  wishlistCount,
  isLoggedIn,
  userName,
  customPages,
  customFooter,
  theme,
  store
}: Omit<StoreLayoutProps, 'storeId' | 'storeContent'> & { store?: any }) {
  // Set store-specific favicon
  useStoreFavicon();
  
  const { storeContent } = useStoreContent();
  const content = Object.keys(storeContent).length > 0 ? storeContent : storeTheme;
  
  // Inject custom CSS and JavaScript
  useEffect(() => {
    if (!store) return;
    
    // Inject custom CSS
    if (store.custom_css) {
      const existingStyle = document.getElementById('store-custom-css');
      if (existingStyle) {
        existingStyle.remove();
      }
      
      const style = document.createElement('style');
      style.id = 'store-custom-css';
      style.textContent = store.custom_css;
      document.head.appendChild(style);
    }
    
    // Inject custom JavaScript
    if (store.custom_javascript) {
      const existingScript = document.getElementById('store-custom-js');
      if (existingScript) {
        existingScript.remove();
      }
      
      const script = document.createElement('script');
      script.id = 'store-custom-js';
      script.textContent = store.custom_javascript;
      document.head.appendChild(script);
    }
    
    // Cleanup function
    return () => {
      const customStyle = document.getElementById('store-custom-css');
      const customScript = document.getElementById('store-custom-js');
      if (customStyle) customStyle.remove();
      if (customScript) customScript.remove();
    };
  }, [store?.custom_css, store?.custom_javascript]);
  
  // Get theme-specific footer component
  const components = getThemeComponents(theme || 'default');
  const ThemeFooter = components.Footer;

  const page = usePage<any>();
  const { globalSettings, store: pageStore } = page.props;
  const headerStore = store || pageStore;
  const heritage = (headerStore?.theme || theme) === 'heritage';
  const enzo = (headerStore?.theme || theme) === 'enzo';
  const bobby = headerStore?.slug === 'bobby-suthars-store';
  const navigationCategories = Array.isArray(page.props.navigationCategories) && page.props.navigationCategories.length
    ? page.props.navigationCategories
    : Array.isArray(page.props.categories) ? page.props.categories : [];
  useEffect(() => { if (heritage) applyStoreWhatsAppLinks(document, content); }, [heritage, content, page.url]);

  return (
    <div className={`min-h-screen flex flex-col${enzo ? ' enzo-theme' : ''}${enzo && headerStore?.slug === 'vicky-fashion' ? ' vicky-editorial-text' : ''}${page.props.catalogMode ? ' catalog-mode' : ''}`}>
      {bobby ? <BobbyEditorialHeader store={headerStore} categories={navigationCategories} /> : enzo ? <EnzoHeader store={headerStore || { name: storeName, logo }} customPages={customPages} content={{ ...content.header, show_retailer_link: content.retailer_section?.enabled !== false }} categories={Array.isArray(page.props.navigationCategories) ? page.props.navigationCategories : Array.isArray(page.props.categories) ? page.props.categories : []} /> : (headerStore?.theme || theme) === 'heritage' ? <HeritageHeader store={headerStore || { name: storeName, logo }} content={content} /> : <Header 
        storeName={storeName}
        logo={logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        userName={userName}
        customPages={customPages}
        content={content.header}
        theme={theme}
      />}
      
      <main className="flex-grow">
        {children}
      </main>
      
      {bobby ? <BobbyEditorialFooter store={headerStore} content={content} /> : enzo ? <EnzoFooter store={headerStore || { name: storeName }} customPages={customPages} content={content.footer} whatsappPhone={content.whatsapp_contact?.phone} /> : customFooter || ((headerStore?.theme || theme) === 'heritage' ? <HeritageFooter store={headerStore || { name: storeName }} content={content} /> : (
        <ThemeFooter 
          storeName={storeName}
          logo={logo}
          content={content.footer}
        />
      ))}
      {heritage && <WelcomePopup store={headerStore || { name: storeName, logo }} content={content} />}
      <WhatsAppWidget 
        enabled={globalSettings?.whatsapp_widget_enabled === true || globalSettings?.whatsapp_widget_enabled === 'true' || globalSettings?.whatsapp_widget_enabled === '1'}
        phone={heritage ? getStoreWhatsApp(content).phone : globalSettings?.whatsapp_widget_phone || ''}
        message={globalSettings?.whatsapp_widget_message}
        position={globalSettings?.whatsapp_widget_position}
        color={globalSettings?.whatsapp_widget_color}
        showOnMobile={globalSettings?.whatsapp_widget_show_on_mobile !== false && globalSettings?.whatsapp_widget_show_on_mobile !== 'false' && globalSettings?.whatsapp_widget_show_on_mobile !== '0'}
        showOnDesktop={globalSettings?.whatsapp_widget_show_on_desktop !== false && globalSettings?.whatsapp_widget_show_on_desktop !== 'false' && globalSettings?.whatsapp_widget_show_on_desktop !== '0'}
      />
    </div>
  );
}

export default function StoreLayout({
  children,
  storeName = storeTheme.store.name,
  logo = storeTheme.store.logo,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  userName = "",
  customPages = [],
  storeId = 1,
  storeContent = {},
  customFooter,
  theme = 'default',
  store
}: StoreLayoutProps) {
  return (
    <PWAProvider store={store}>
      <CartProvider storeId={storeId} isLoggedIn={isLoggedIn}>
        <WishlistProvider>
          <StoreContentProvider 
            initialContent={storeContent}
            storeId={storeId}
          >
            <StoreLayoutContent
              storeName={storeName}
              logo={logo}
              cartCount={cartCount}
              wishlistCount={wishlistCount}
              isLoggedIn={isLoggedIn}
              userName={userName}
              customPages={customPages}
              customFooter={customFooter}
              theme={theme}
              store={store}
            >
              {children}
            </StoreLayoutContent>
          </StoreContentProvider>
        </WishlistProvider>
      </CartProvider>
    </PWAProvider>
  );
}
