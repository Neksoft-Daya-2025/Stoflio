import React from 'react';
import { usePage, Head } from '@inertiajs/react';
import Header from './components/Header';
import Footer from './components/Footer';
import { useFavicon } from '@/hooks/use-favicon';
import { getImageUrl } from '@/utils/image-helper';
import { useTranslation } from 'react-i18next';

interface CustomPage {
  id: number;
  title: string;
  slug: string;
  content: string;
  meta_title?: string;
  meta_description?: string;
  is_active: boolean;
}

interface CustomPageData {
  id: number;
  title: string;
  slug: string;
}

interface PageProps {
  page: CustomPage;
  customPages: CustomPageData[];
  settings: {
    company_name: string;
    contact_email?: string;
    contact_phone?: string;
    contact_address?: string;
    config_sections?: {
      sections?: Array<{
        key: string;
        [key: string]: any;
      }>;
    };
    [key: string]: any;
  };
}

export default function CustomPage() {
  // Custom CSS to fix styling issues
  const customCSS = `
    /* Fix form inputs */
    .custom-page-content input:focus, 
    .custom-page-content textarea:focus {
      --tw-ring-color: var(--primary-color) !important;
      border-color: var(--primary-color) !important;
    }
    
    /* Fix color issues */
    .custom-page-content .bg-blue-50 { background-color: rgba(var(--primary-color-rgb), 0.1) !important; }
    .custom-page-content .bg-purple-50 { background-color: rgba(var(--secondary-color-rgb), 0.1) !important; }
    .custom-page-content .bg-green-50 { background-color: rgba(var(--accent-color-rgb), 0.1) !important; }
    .custom-page-content .bg-red-50 { background-color: rgba(var(--accent-color-rgb), 0.1) !important; }
    
    .custom-page-content .text-blue-600 { color: var(--primary-color) !important; }
    .custom-page-content .text-purple-600 { color: var(--secondary-color) !important; }
    .custom-page-content .text-green-600 { color: var(--accent-color) !important; }
    .custom-page-content .text-red-600 { color: var(--accent-color) !important; }
    
    .custom-page-content .border-blue-500 { border-color: var(--primary-color) !important; }
    .custom-page-content .border-purple-500 { border-color: var(--secondary-color) !important; }
    .custom-page-content .border-green-500 { border-color: var(--accent-color) !important; }
    .custom-page-content .border-red-500 { border-color: var(--accent-color) !important; }
    
    .custom-page-content .bg-blue-600 { background-color: var(--primary-color) !important; }
    .custom-page-content .bg-purple-600 { background-color: var(--secondary-color) !important; }
    .custom-page-content .bg-green-600 { background-color: var(--accent-color) !important; }
    .custom-page-content .bg-red-500 { background-color: var(--accent-color) !important; }
    
    /* Fix border colors */
    .custom-page-content .border-blue-200 { border-color: rgba(var(--primary-color-rgb), 0.2) !important; }
    .custom-page-content .border-green-200 { border-color: rgba(var(--accent-color-rgb), 0.2) !important; }
    
    /* Fix hover states */
    .custom-page-content .hover\:bg-blue-700:hover { background-color: var(--primary-color) !important; opacity: 0.9; }
    
    /* Fix form button */
    .custom-page-content .bg-blue-600 { background-color: var(--primary-color) !important; }
    
    /* Cursor pointer for interactive elements */
    .custom-page-content a,
    .custom-page-content button,
    .custom-page-content select,
    .custom-page-content [role="button"],
    .custom-page-content input[type="submit"],
    .custom-page-content input[type="button"],
    .custom-page-content input[type="checkbox"],
    .custom-page-content input[type="radio"] {
      cursor: pointer !important;
    }
  `;
  const pageProps = usePage<PageProps>();
  const { page, customPages = [], settings } = pageProps.props;
  const { auth, superadminSettings } = pageProps.props as any;
  const globalSettings = (pageProps.props as any).globalSettings;
  const userLanguage = (pageProps.props as any).userLanguage;
  const { i18n } = useTranslation();

  // Initialize i18n with default language
  React.useEffect(() => {
    if (userLanguage && i18n.language !== userLanguage) {
      i18n.changeLanguage(userLanguage);
    }
  }, [userLanguage, i18n]);

  // RTL Support for custom pages
  React.useEffect(() => {
    const isDemo = globalSettings?.is_demo || false;
    const currentLang = userLanguage || globalSettings?.defaultLanguage || 'en';
    const isRTLLanguage = ['ar', 'he'].includes(currentLang);
    let storedPosition = 'left';

    const getCookie = (name: string): string | null => {
      if (typeof document === 'undefined') return null;
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) {
        const cookieValue = parts.pop()?.split(';').shift();
        return cookieValue ? decodeURIComponent(cookieValue) : null;
      }
      return null;
    };

    if (isDemo) {
      const stored = getCookie('layoutPosition');
      if (stored === 'left' || stored === 'right') {
        storedPosition = stored;
      }
    } else {
      const stored = globalSettings?.layoutDirection;
      if (stored === 'left' || stored === 'right') {
        storedPosition = stored;
      }
    }

    const dir = (isRTLLanguage || storedPosition === 'right') ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.setAttribute('dir', dir);
    document.body.dir = dir;

    setTimeout(() => {
      const actualDir = document.documentElement.getAttribute('dir');
      if (actualDir !== dir) {
        document.documentElement.dir = dir;
        document.documentElement.setAttribute('dir', dir);
        document.body.dir = dir;
      }
    }, 1);
  }, [userLanguage, globalSettings?.defaultLanguage, globalSettings?.is_demo, globalSettings?.layoutDirection]);

  // Use Superadmin Settings from the 'settings' table for SEO
  const pageTitle = superadminSettings?.metaTitle || superadminSettings?.titleText || 'STOFLIO - Create Your Fashion Store';
  const metaDescription = superadminSettings?.metaDescription || 'Create branded fashion and clothing stores with STOFLIO. Manage products, inventory, orders, and payments from one platform.';
  const metaKeywords = superadminSettings?.metaKeywords || '';
  const metaImage = superadminSettings?.metaImage ? getImageUrl(superadminSettings.metaImage) : '';

  const primaryColor = settings?.config_sections?.theme?.primary_color || '#3b82f6';
  const secondaryColor = settings?.config_sections?.theme?.secondary_color || '#8b5cf6';
  const accentColor = settings?.config_sections?.theme?.accent_color || '#10b77f';
  useFavicon();
  return (
    <>
      <Head>
        <title>{page.meta_title || page.title}</title>
        {page.meta_description && (
          <meta name="description" content={page.meta_description} />
        )}
        {metaKeywords && <meta name="keywords" content={metaKeywords} />}
        {metaImage && <meta property="og:image" content={metaImage} />}
        {metaImage && <meta name="twitter:image" content={metaImage} />}
        <style>{customCSS}</style>
      </Head>

      <div
        className="min-h-screen bg-white"
        style={{
          '--primary-color': primaryColor,
          '--secondary-color': secondaryColor,
          '--accent-color': accentColor,
          '--primary-color-rgb': primaryColor.replace('#', '').match(/.{2}/g)?.map(x => parseInt(x, 16)).join(', ') || '59, 130, 246',
          '--secondary-color-rgb': secondaryColor.replace('#', '').match(/.{2}/g)?.map(x => parseInt(x, 16)).join(', ') || '139, 92, 246',
          '--accent-color-rgb': accentColor.replace('#', '').match(/.{2}/g)?.map(x => parseInt(x, 16)).join(', ') || '16, 185, 129'
        } as React.CSSProperties}
      >
        <Header
          settings={settings}
          customPages={customPages}
          sectionData={settings?.config_sections?.sections?.find(s => s.key === 'header') || {}}
          brandColor={primaryColor}
          user={auth?.user}
        />

        <main className="pt-16">
          <div className="container mx-auto px-4 py-12">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-4xl font-bold mb-8 text-gray-900">{page.title}</h1>
              <div
                className="custom-page-content prose prose-lg max-w-none"
                dangerouslySetInnerHTML={{ __html: page.content }}
              />
            </div>
          </div>
        </main>

        <Footer
          settings={settings}
          sectionData={settings?.config_sections?.sections?.find(s => s.key === 'footer') || {}}
          brandColor={primaryColor}
        />
      </div>
    </>
  );
}