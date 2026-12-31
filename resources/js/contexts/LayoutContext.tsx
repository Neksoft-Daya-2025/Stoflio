import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { getCookie, setCookie, isDemoMode } from '@/utils/cookies';

export type LayoutPosition = 'left' | 'right';

type LayoutContextType = {
    position: LayoutPosition;
    effectivePosition: LayoutPosition;
    updatePosition: (val: LayoutPosition) => void;
    saveLayoutPosition: (position?: LayoutPosition) => void;
    isRtl: boolean;
};

const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

interface LayoutProviderProps {
    children: ReactNode;
    initialPosition?: LayoutPosition;
}

export const LayoutProvider = ({ children, initialPosition }: LayoutProviderProps) => {
    const [position, setPosition] = useState<LayoutPosition>(() => {
        const isDemo = isDemoMode();
        if (isDemo) {
            const cookiePos = (getCookie('layoutPosition') || getCookie('layoutDirection')) as LayoutPosition;
            if (cookiePos === 'left' || cookiePos === 'right') return cookiePos;
        } else {
            if (initialPosition === 'left' || initialPosition === 'right') return initialPosition;
            const globalSettings = typeof window !== 'undefined' ? (window as any).page?.props?.globalSettings : null;
            if (globalSettings?.layoutDirection === 'left' || globalSettings?.layoutDirection === 'right') {
                return globalSettings.layoutDirection;
            }
        }
        return 'left';
    });
    const [isRtl, setIsRtl] = useState<boolean>(false);

    useEffect(() => {
        const isDemo = isDemoMode();
        let storedPosition: LayoutPosition | null = null;

        if (isDemo) {
            // In demo mode, use cookies
            storedPosition = (getCookie('layoutPosition') || getCookie('layoutDirection')) as LayoutPosition;
        } else {
            // In normal mode, get from database via globalSettings or initialPosition
            const globalSettings = (window as any).page?.props?.globalSettings;
            storedPosition = (globalSettings?.layoutDirection || initialPosition) as LayoutPosition;
        }

        if (storedPosition === 'left' || storedPosition === 'right') {
            setPosition(storedPosition);
        }

        // Check if the document is in RTL mode
        const checkRtl = () => {
            const rtl = document.documentElement.dir === 'rtl';
            setIsRtl(false);
        };

        // Initial check
        checkRtl();

        // Set up a mutation observer to detect changes to the dir attribute
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.attributeName === 'dir') {
                    checkRtl();
                }
            });
        });

        observer.observe(document.documentElement, { attributes: true });

        return () => observer.disconnect();
    }, [(window as any).page?.props?.globalSettings, initialPosition]);

    const updatePosition = (val: LayoutPosition) => {
        setPosition(val);
    };

    const saveLayoutPosition = (newPosition?: LayoutPosition) => {
        const isDemo = isDemoMode();
        if (isDemo) {
            const pos = newPosition || position;
            setCookie('layoutPosition', pos);
            setCookie('layoutDirection', pos);
        }
    };

    // Calculate effective position based on RTL mode
    const effectivePosition: LayoutPosition = position === 'right' ? 'right' : 'left';

    return <LayoutContext.Provider value={{ position, effectivePosition, updatePosition, saveLayoutPosition, isRtl }}>{children}</LayoutContext.Provider>;
};

export const useLayout = () => {
    const context = useContext(LayoutContext);
    if (!context) throw new Error('useLayout must be used within LayoutProvider');
    return context;
};
