import '../css/app.css';
import '../css/dark-mode.css';

import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { lazy, Suspense } from 'react';
import { LayoutProvider } from './contexts/LayoutContext';
import { SidebarProvider } from './contexts/SidebarContext';
import { BrandProvider } from './contexts/BrandContext';
import { ModalStackProvider } from './contexts/ModalStackContext';
import { initializeTheme } from './hooks/use-appearance';
import { CustomToast } from './components/custom-toast';
import { initializeGlobalSettings } from './utils/globalSettings';
import { initPerformanceMonitoring, lazyLoadImages } from './utils/performance';
import { setupFlashMessages } from './utils/flash-messages';
import './i18n'; // Import i18n configuration
import './utils/axios-config'; // Import axios configuration
import { getCookie, isDemoMode } from './utils/cookies';

// Initialize performance monitoring
initPerformanceMonitoring();

// Initialize lazy loading of images when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    lazyLoadImages();
});

// Open native date/time/datetime picker automatically on click
if (typeof document !== 'undefined') {
    document.addEventListener('click', (e) => {
        const target = e.target as HTMLElement | null;
        if (!target) return;

        // If target itself is a date/time/datetime-local input
        if (target instanceof HTMLInputElement) {
            const inputType = target.type;
            if ((inputType === 'date' || inputType === 'time' || inputType === 'datetime-local') && !target.disabled && !target.readOnly) {
                try {
                    (target as HTMLInputElement & { showPicker?: () => void }).showPicker?.();
                } catch {}
            }
            return;
        }

        // If user clicked an icon (e.g. svg or calendar icon) inside a date/time container
        if (target.tagName?.toLowerCase() === 'svg' || target.closest('svg')) {
            const container = target.closest('div');
            if (container) {
                const input = container.querySelector<HTMLInputElement>('input[type="date"], input[type="time"], input[type="datetime-local"]');
                if (input && !input.disabled && !input.readOnly) {
                    try {
                        (input as HTMLInputElement & { showPicker?: () => void }).showPicker?.();
                        input.focus();
                    } catch {}
                }
            }
        }
    }, true);
}

// Add event listener for theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    // Re-apply theme when system preference changes
    const isDemo = isDemoMode();
    const savedTheme = isDemo ? getCookie('themeSettings') : (typeof localStorage !== 'undefined' ? localStorage.getItem('themeSettings') : null);
    if (savedTheme) {
        try {
            const themeSettings = JSON.parse(savedTheme);
            if (themeSettings.appearance === 'system') {
                initializeTheme();
            }
        } catch (e) {}
    }
});

const appName = import.meta.env.VITE_APP_NAME || 'STOFLIO';

createInertiaApp({
    title: (title) => {
        // Get dynamic title text from shared props or store props
        const dynamicTitle = (window as any).page?.props?.dynamicTitleText || (window as any).page?.props?.store?.dynamicTitleText || appName;
        return title ? `${title} - ${dynamicTitle}` : dynamicTitle;
    },    
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);
        
        // Make page data globally available for axios interceptor
        try {
            (window as any).page = props.initialPage;
        } catch (e) {
            console.warn('Could not set global page data:', e);
        }
        
        // Set demo mode globally
        try {
            (window as any).isDemo = props.initialPage.props?.is_demo || false;
        } catch (e) {
            // Ignore errors
        }
        
        // Initialize global settings from shared data
        const globalSettings = props.initialPage.props.globalSettings || {};
        if (Object.keys(globalSettings).length > 0) {
            initializeGlobalSettings(globalSettings);
            
            // Set initial document title using dynamic title text
            const pageProps = props.initialPage.props as any;
            const dynamicTitle = pageProps.dynamicTitleText || pageProps.store?.dynamicTitleText || (globalSettings as any).titleText || appName;
            document.title = dynamicTitle;
        }
        
        // Always initialize theme with available settings
        initializeTheme(globalSettings);
        
        // Initialize flash message handling
        setupFlashMessages();

        // Create a memoized render function to prevent unnecessary re-renders
        const resolveComponent = props.resolveComponent;
        const renderApp = (appProps: any) => {
            const currentGlobalSettings = appProps.initialPage.props.globalSettings || {};
            const user = appProps.initialPage.props.auth?.user;
            
            return (
                <ModalStackProvider>
                    <LayoutProvider initialPosition={currentGlobalSettings.layoutDirection}>
                        <SidebarProvider>
                            <BrandProvider
                                globalSettings={currentGlobalSettings}
                                user={user}
                                superadminSettings={appProps.initialPage.props.superadminSettings}
                                store={appProps.initialPage.props.store}
                            >
                                <Suspense fallback={<div className="flex h-screen w-full items-center justify-center">Loading...</div>}>
                                    <App {...appProps} resolveComponent={resolveComponent} />
                                </Suspense>
                                <CustomToast />
                            </BrandProvider>
                        </SidebarProvider>
                    </LayoutProvider>
                </ModalStackProvider>
            );
        };
        
        // Initial render
        root.render(renderApp(props));
        
        // Update global page data on navigation and re-render with new settings
        router.on('navigate', (event) => {
            try {
                (window as any).page = event.detail.page;
                
                // Re-initialize global settings with updated data
                const updatedGlobalSettings = event.detail.page.props.globalSettings || {};
                if (Object.keys(updatedGlobalSettings).length > 0) {
                    initializeGlobalSettings(updatedGlobalSettings);
                    
                    // Update document title using dynamic title text
                    const pageProps = event.detail.page.props as any;
                    const dynamicTitle = pageProps.dynamicTitleText || pageProps.store?.dynamicTitleText || (updatedGlobalSettings as any).titleText || appName;
                    document.title = dynamicTitle;
                }
                
                // Force dark mode check on navigation
                const isDemo = isDemoMode();
                const savedTheme = isDemo ? getCookie('themeSettings') : (typeof localStorage !== 'undefined' ? localStorage.getItem('themeSettings') : null);
                if (savedTheme) {
                    try {
                        const themeSettings = JSON.parse(savedTheme);
                        const isDark = themeSettings.appearance === 'dark' || 
                            (themeSettings.appearance === 'system' && 
                             window.matchMedia('(prefers-color-scheme: dark)').matches);
                        document.documentElement.classList.toggle('dark', isDark);
                        document.body.classList.toggle('dark', isDark);
                    } catch (e) {}
                }
            } catch (e) {
                console.error('Navigation error:', e);
            }
        });
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();

// Direction initialization is now handled by LayoutProvider and landing page
