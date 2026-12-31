import { SidebarProvider } from '@/components/ui/sidebar';
import { useLayout } from '@/contexts/LayoutContext';
import { FloatingChatGpt } from '@/components/FloatingChatGpt';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';

interface AppShellProps {
    children: React.ReactNode;
    variant?: 'header' | 'sidebar';
}

export function AppShell({ children, variant = 'header' }: AppShellProps) {
    const [isOpen, setIsOpen] = useState(() => (typeof window !== 'undefined' ? localStorage.getItem('sidebar') !== 'false' : true));

    const handleSidebarChange = (open: boolean) => {
        setIsOpen(open);

        if (typeof window !== 'undefined') {
            localStorage.setItem('sidebar', String(open));
        }
    };

    if (variant === 'header') {
        return (
            <div className="app-shell flex min-h-screen w-full flex-col">
                {children}
                <FloatingChatGpt />
            </div>
        );
    }

    const { position } = useLayout();
    const [isRtl, setIsRtl] = useState(() => (typeof document !== 'undefined' ? document.documentElement.dir === 'rtl' : false));

    useEffect(() => {
        const updateRtl = () => {
            setIsRtl(document.documentElement.dir === 'rtl');
        };

        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'dir') {
                    updateRtl();
                }
            });
        });

        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['dir'],
        });

        return () => observer.disconnect();
    }, []);

    // In LTR: position === 'left' is normal flex-row, position === 'right' is flex-row-reverse
    // In RTL: flex-row naturally starts at right, so position === 'right' is flex-row, position === 'left' is flex-row-reverse
    const isSidebarAtStart = isRtl ? position === 'right' : position === 'left';

    return (
        <SidebarProvider defaultOpen={isOpen} open={isOpen} onOpenChange={handleSidebarChange}>
            <div className={cn('app-shell flex w-full', isSidebarAtStart ? 'flex-row' : 'flex-row-reverse')}>
                {children}
                <FloatingChatGpt />
            </div>
        </SidebarProvider>
    );
}
