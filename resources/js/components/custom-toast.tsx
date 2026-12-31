import { Toaster } from '@/components/ui/sonner';
import { router } from '@inertiajs/react';
import { toast as sonnerToast } from 'sonner';

const isDemoMode = (): boolean => {
    // Check both window.isDemo and page props for demo mode
    return (window as any).isDemo || (window as any).page?.props?.is_demo || false;
};

const demoModeMessage = 'This action is disabled in demo mode. You can only create new data, not modify existing demo data.';

// Override router methods
const originalPut = router.put;
const originalDelete = router.delete;
const originalPatch = router.patch;

router.put = function (url: string, data?: any, options?: any) {
    if (isDemoMode()) {
        sonnerToast.error(demoModeMessage, { duration: 5000 });
        return;
    }
    return originalPut.call(this, url, data, options);
};

router.delete = function (url: string, options?: any) {
    if (isDemoMode()) {
        sonnerToast.error(demoModeMessage, { duration: 5000 });
        return;
    }
    return originalDelete.call(this, url, options);
};

router.patch = function (url: string, data?: any, options?: any) {
    if (isDemoMode()) {
        sonnerToast.error(demoModeMessage, { duration: 5000 });
        return;
    }
    return originalPatch.call(this, url, data, options);
};

let lastToastTime = 0;
let lastToastMessage = '';
let lastToastType = '';

export const toast = {
    ...sonnerToast,
    success: (message: string, options?: any) => {
        const msgStr = typeof message === 'string' ? message : '';
        const now = Date.now();
        if (msgStr && msgStr === lastToastMessage && lastToastType === 'success' && now - lastToastTime < 1000) {
            return;
        }
        lastToastMessage = msgStr;
        lastToastType = 'success';
        lastToastTime = now;
        return sonnerToast.success(message, { id: options?.id || (msgStr || undefined), duration: 5000, ...options });
    },
    error: (message: string, options?: any) => {
        const msgStr = typeof message === 'string' ? message : '';
        const now = Date.now();
        if (msgStr && msgStr === lastToastMessage && lastToastType === 'error' && now - lastToastTime < 1000) {
            return;
        }
        lastToastMessage = msgStr;
        lastToastType = 'error';
        lastToastTime = now;
        return sonnerToast.error(message, { id: options?.id || (msgStr || undefined), duration: 6000, ...options });
    },
    loading: (message: string, options?: any) => {
        if (
            isDemoMode() &&
            (message.includes('Delet') ||
                message.includes('Updat') ||
                message.includes('Reset') ||
                message.includes('Modif') ||
                message.includes('Activ') ||
                message.includes('Deactiv'))
        ) {
            return;
        }
        return sonnerToast.loading(message, options);
    },
};

import { useEffect, useState } from 'react';

export const CustomToast = () => {
    const [isStorefront, setIsStorefront] = useState(false);

    useEffect(() => {
        // Initial check
        const page = (window as any).page;
        setIsStorefront(!!page?.props?.store);

        // Listen for navigation to update
        const removeListener = router.on('navigate', (event) => {
            setIsStorefront(!!event.detail.page.props.store);
        });

        return removeListener;
    }, []);

    return <Toaster position="top-right" duration={5000} richColors closeButton theme={isStorefront ? 'light' : 'system'} />;
};
