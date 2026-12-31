import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useLayout } from '@/contexts/LayoutContext';
import { type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { ProfileMenu } from '@/components/profile-menu';
import { LanguageSwitcher } from '@/components/language-switcher';
import { usePage, router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { StoreSwitcher } from '@/components/store-switcher';
import { LogOut } from 'lucide-react';
import { useState, useEffect } from 'react';

export function AppSidebarHeader({ breadcrumbs = [] }: { breadcrumbs?: BreadcrumbItemType[] }) {
    const { t } = useTranslation();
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

    const isSidebarAtStart = isRtl ? position === 'right' : position === 'left';

    return (
        <>
            <header className="border-sidebar-border/50 flex h-14 shrink-0 items-center gap-2 border-b px-3 px-[10px] lg:px-[50px] transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 sm:px-4 md:px-3">
                <div className="flex w-full min-w-0 items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                        {<SidebarTrigger className="-ml-1" />}
                        <div className="hidden text-sm font-medium md:block">
                            <Breadcrumbs items={breadcrumbs.map(b => ({ label: b.title, href: b.href }))} />
                        </div>
                    </div>
                    <div className="flex min-w-0 items-center gap-1.5 sm:gap-2 md:gap-3">
                        {/* Store Switcher - Hide for superadmin */}
                        {(usePage().props as any).auth?.user?.type !== 'superadmin' && (usePage().props as any).auth?.user?.type !== 'super admin' && (
                            <StoreSwitcher
                                items={(usePage().props as any).stores || []}
                                currentStore={((usePage().props as any).stores || []).find(store => String(store.id) === String((usePage().props as any).auth?.user?.current_store)) || ((usePage().props as any).stores?.length > 0 ? (usePage().props as any).stores[0] : null)}
                            />
                        )}

                        {(usePage().props as any).isImpersonating && (
                            <button
                                onClick={() => router.post(route('impersonate.leave'))}
                                className="flex shrink-0 items-center gap-1 rounded bg-red-500 px-1.5 py-1 text-xs text-white hover:bg-red-600 sm:px-2"
                                title={t("Return Back")}
                            >
                                <LogOut className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">{t("Return Back")}</span>
                            </button>
                        )}
                        <div className="shrink-0">
                            <LanguageSwitcher />
                        </div>
                        <div className="shrink-0">
                            <ProfileMenu />
                        </div>
                        {/* {!isSidebarAtStart && <SidebarTrigger className="-mr-1 rtl:-ml-1 shrink-0" />} */}
                    </div>
                </div>
            </header>
        </>
    );
}