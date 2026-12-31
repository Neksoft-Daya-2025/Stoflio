import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getBrandSettings, type BrandSettings } from '@/pages/settings/components/brand-settings';
import { initializeTheme } from '@/hooks/use-appearance';
import { router } from '@inertiajs/react';

interface BrandContextType extends BrandSettings {
  updateBrandSettings: (settings: Partial<BrandSettings>) => void;
}

const BrandContext = createContext<BrandContextType | undefined>(undefined);

export function BrandProvider({ children, globalSettings: initialGlobalSettings, user: initialUser, superadminSettings: initialSuperadminSettings, store: initialStore }: { children: ReactNode; globalSettings?: any; user?: any; superadminSettings?: any; store?: any }) {
  const [pageBranding, setPageBranding] = useState(() => ({
    globalSettings: initialGlobalSettings,
    user: initialUser,
    superadminSettings: initialSuperadminSettings,
    store: initialStore,
  }));
  const { globalSettings, user, superadminSettings, store } = pageBranding;

  useEffect(() => {
    setPageBranding({ globalSettings: initialGlobalSettings, user: initialUser, superadminSettings: initialSuperadminSettings, store: initialStore });
  }, [initialGlobalSettings, initialUser, initialSuperadminSettings, initialStore]);

  // This provider sits outside Inertia's page tree, so its initial props do not
  // change when logging in, impersonating a company, or returning to admin.
  useEffect(() => router.on('navigate', ({ detail }) => {
    const props = detail.page.props as any;
    setPageBranding({
      globalSettings: props.globalSettings,
      user: props.auth?.user,
      superadminSettings: props.superadminSettings,
      store: props.store,
    });
  }), []);
  // Determine which settings to use based on user role and route
  const getEffectiveSettings = () => {
    const isDemo = globalSettings?.is_demo || false;

    // In demo mode, prioritize cookies over database settings (matching HRM SaaS)
    if (isDemo) {
      return null; // This will force getBrandSettings to use cookies
    }

    // Storefront branding follows the resolved store, even when an admin visits.
    if (store) return globalSettings;

    const role = user?.type || user?.role;
    if (role === 'superadmin' || role === 'super admin' || !user) {
      return superadminSettings || globalSettings;
    }

    const currentPath = window.location.pathname;

    // Check if the current path is the landing page or a known public route
    // The app is hosted in /product/STOFLIO/STOFLIO-saas/main_file/ so we check if the path ends with /main_file or /main_file/
    const isPublicRoute = 
      currentPath === '/' || 
      currentPath.endsWith('/main_file') ||
      currentPath.endsWith('/main_file/') ||
      currentPath.includes('/public/') || 
      currentPath.includes('/auth/');
      
    
    // For public routes (landing page, auth pages), always use superadmin settings
    if (isPublicRoute) {
      return superadminSettings || globalSettings;
    }
    
    // For authenticated routes, use user's own settings if company role
    if (role === 'company' && user?.globalSettings) {
      return user.globalSettings;
    }
    
    // Default to global settings (superadmin)
    return globalSettings;
  };
  
  const [brandSettings, setBrandSettings] = useState<BrandSettings>(() => {
    const effectiveSettings = getEffectiveSettings();
    const settings = getBrandSettings(effectiveSettings, globalSettings);
    return settings;
  });

  // Apply theme immediately on mount
  useEffect(() => {
    const effectiveSettings = getEffectiveSettings();
    const currentSettings = getBrandSettings(effectiveSettings, globalSettings);
    if (currentSettings?.themeMode && typeof window !== 'undefined') {
      const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = currentSettings.themeMode === 'dark' ||
        (currentSettings.themeMode === 'system' && systemDark);

      document.documentElement.classList.toggle('dark', isDark);
      document.body.classList.toggle('dark', isDark);
    }
  }, []);

  // Listen for changes in settings
  useEffect(() => {
    const effectiveSettings = getEffectiveSettings();
    const updatedSettings = getBrandSettings(effectiveSettings, globalSettings);
    setBrandSettings(updatedSettings);

    if (updatedSettings) {
      // Apply theme color globally
      const color = updatedSettings.themeColor === 'custom' ? updatedSettings.customColor : {
        blue: '#3b82f6',
        green: '#10b77f',
        purple: '#8b5cf6',
        orange: '#f97316',
        red: '#ef4444'
      }[updatedSettings.themeColor] || '#10b77f';

      document.documentElement.style.setProperty('--theme-color', color);
      document.documentElement.style.setProperty('--primary', color);
      // Keep opacity utilities in sync with the selected brand colour on Chrome 109.
      const hex = color.replace('#', '');
      const fullHex = hex.length === 3 ? hex.split('').map(c => c + c).join('') : hex;
      if (/^[0-9a-f]{6}$/i.test(fullHex)) {
        document.documentElement.style.setProperty('--compat-rgb-primary', [0, 2, 4].map(offset => parseInt(fullHex.slice(offset, offset + 2), 16)).join(', '));
      }

      // Apply theme mode
      const isDark = updatedSettings.themeMode === 'dark' ||
        (updatedSettings.themeMode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.classList.toggle('dark', isDark);
      document.body.classList.toggle('dark', isDark);

      // Apply layout direction (RTL/LTR)
      if (updatedSettings.layoutDirection) {
        document.documentElement.dir = updatedSettings.layoutDirection;
        document.documentElement.setAttribute('dir', updatedSettings.layoutDirection);
      }
    }
  }, [globalSettings, user, superadminSettings, store]);

  const updateBrandSettings = (newSettings: Partial<BrandSettings>) => {
    setBrandSettings(prev => {
      const updated = { ...prev, ...newSettings };
      if (newSettings.themeMode) {
        const isDark = newSettings.themeMode === 'dark' ||
          (newSettings.themeMode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
        document.documentElement.classList.toggle('dark', isDark);
        document.body.classList.toggle('dark', isDark);
      }
      if (newSettings.layoutDirection) {
        document.documentElement.dir = newSettings.layoutDirection;
        document.documentElement.setAttribute('dir', newSettings.layoutDirection);
      }
      return updated;
    });
  };

  return (
    <BrandContext.Provider value={{ ...brandSettings, updateBrandSettings }}>
      {children}
    </BrandContext.Provider>
  );
}

export function useBrand() {
  const context = useContext(BrandContext);
  if (context === undefined) {
    throw new Error('useBrand must be used within a BrandProvider');
  }
  return context;
}
