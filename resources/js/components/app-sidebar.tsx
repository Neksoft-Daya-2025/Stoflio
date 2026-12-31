import { NavMain } from '@/components/nav-main';

import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from '@/components/ui/sidebar';

import { useBrand } from '@/contexts/BrandContext';

import { useLayout } from '@/contexts/LayoutContext';

import { useSidebarSettings } from '@/contexts/SidebarContext';

import { type NavItem } from '@/types';

import { hasPermission } from '@/utils/authorization';

import { getImageUrl } from '@/utils/image-helper';

import { Link, router, usePage } from '@inertiajs/react';

import {

    BarChart,

    BookOpen,

    Briefcase,

    Building2,

    ChevronRight,

    CreditCard,

    DollarSign,

    FileType,

    Gift,

    Globe2,

    Image,

    LayoutGrid,

    LogOut,

    Mail,

    Megaphone,

    MessageSquare,

    Package,

    Palette,

    Percent,

    Search,

    Settings,

    ShoppingCart,

    Smartphone,

    Star,

    Truck,

    UserCheck,

    Users,

    X,

    Zap,

} from 'lucide-react';

import { useEffect, useRef, useState } from 'react';

import { useTranslation } from 'react-i18next';



const WhatsAppIcon = ({className, ...props}: React.SVGProps<SVGSVGElement>) => <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}><path d="M20.52 3.48A11.9 11.9 0 0 0 12.05 0C5.46 0 .1 5.36.1 11.95c0 2.1.55 4.15 1.6 5.95L0 24l6.25-1.64a11.95 11.95 0 0 0 5.8 1.48h.01C18.65 23.84 24 18.48 24 11.9c0-3.19-1.24-6.18-3.48-8.42ZM12.06 21.82a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.71.97.99-3.62-.24-.38a9.9 9.9 0 1 1 8.35 4.62Zm5.43-7.41c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.18-.3-.02-.46.13-.61l.45-.53c.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.68-1.63-.93-2.23-.24-.58-.49-.5-.68-.51h-.58c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.1 4.49.71.3 1.27.48 1.7.61.71.23 1.36.2 1.87.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z"/></svg>;

export function AppSidebar() {

    const { t } = useTranslation();

    const { auth, globalSettings } = usePage().props as any;

    const userRole = auth.user?.type || auth.user?.role;

    const permissions = auth?.permissions || [];

    const stores = auth.user?.stores || [];

    const currentStore = stores.find((s: any) => s.id === auth.user?.current_store) || stores[0];



    const handleBusinessSwitch = (businessId: number) => {

        // Prevent superadmin from switching stores/businesses

        if (userRole === 'superadmin' || userRole === 'super admin') {

            return;

        }



        // Check if user has permission to switch stores (company users always have this ability)

        if (userRole !== 'company' && !hasPermission(permissions, 'switch-stores')) {

            return;

        }



        router.post(route('switch-store'), { store_id: businessId });

    };



    const getSuperAdminNavItems = (): NavItem[] => [

        {title:'WhatsApp',href:'/whatsapp',icon:WhatsAppIcon},
        // Overview

        {

            title: t('Dashboard'),

            href: route('dashboard'),

            icon: LayoutGrid,

            group: t('Overview'),

        },



        // Platform Management

        { title: t('Integrations'), icon: Zap, group: t('Platform Management'), children: [{ title: 'Orderchamp', href: '/integrations/orderchamp' }, { title: 'Ankorstore', href: '/integrations/ankorstore' }] },

        {

            title: t('Companies'),

            href: route('companies.index'),

            icon: Briefcase,

            group: t('Platform Management'),

        },

        {

            title: t('Marketplace'),

            href: '/admin/marketplace',

            icon: Globe2,

            group: t('Platform Management'),

        },

        {

            title: t('Plans'),

            icon: CreditCard,

            group: t('Platform Management'),

            children: [

                {

                    title: t('Plan'),

                    href: route('plans.index'),

                },

                {

                    title: t('Plan Request'),

                    href: route('plan-requests.index'),

                },

                {

                    title: t('Plan Orders'),

                    href: route('plan-orders.index'),

                },

            ],

        },

        {

            title: t('Coupons'),

            href: route('coupons.index'),

            icon: Settings,

            group: t('Platform Management'),

        },

        {

            title: t('Currency'),

            href: route('currencies.index'),

            icon: DollarSign,

            group: t('Platform Management'),

        },

        {

            title: t('Location Management'),

            icon: Globe2,

            group: t('Platform Management'),

            children: [

                {

                    title: t('Countries'),

                    href: route('countries.index'),

                },

                {

                    title: t('States'),

                    href: route('states.index'),

                },

                {

                    title: t('Cities'),

                    href: route('cities.index'),

                },

            ],

        },

        {

            title: t('Referral Program'),

            href: route('referral.index'),

            icon: Gift,

            group: t('Platform Management'),

        },



        // CMS & Communication

        {

            title: t('Landing Page'),

            icon: Palette,

            group: t('CMS & Communication'),

            children: [

                {

                    title: t('Landing Page'),

                    href: route('landing-page'),

                },

                {

                    title: t('Custom Pages'),

                    href: route('landing-page.custom-pages.index'),

                },

                {

                    title: t('Subscribers'),

                    href: route('landing-page.subscribers.index'),

                },

                {

                    title: t('Contact Inquiries'),

                    href: route('landing-page.contacts.index'),

                },

            ],

        },

        {

            title: t('Media Library'),

            href: route('media-library'),

            icon: Image,

            group: t('CMS & Communication'),

        },

        {

            title: t('Email Templates'),

            href: route('email-templates.index'),

            icon: Mail,

            group: t('CMS & Communication'),

        },

        {

            title: t('Notification Templates'),

            href: route('notification-templates.index'),

            icon: MessageSquare,

            group: t('CMS & Communication'),

        },



        // System Control

        {

            title: t('Settings'),

            href: route('settings'),

            icon: Settings,

            group: t('System Control'),

        },

    ];



    const getCompanyNavItems = (): NavItem[] => {

        const items: NavItem[] = [];

        if (userRole === 'company') items.push({title:'WhatsApp',href:'/whatsapp',icon:WhatsAppIcon});
        const user = auth.user;

        const plan = user?.plan;

        if (userRole === 'company') {

            items.push({ title: t('Marketplace'), href: '/seller/marketplace', icon: Globe2, group: t('Store & Catalog') });

        }



        // Helper function to check feature access

        const hasFeatureAccess = (feature: string) => {

            // Always allow for superadmin

            if (userRole === 'superadmin') return true;



            // If no plan, allow by default (for backward compatibility)

            if (!plan) return true;



            const featureMap: { [key: string]: string } = {

                blog: 'enable_blog',

                custom_pages: 'enable_custom_pages',

                shipping_method: 'enable_shipping_method',

            };

            const planFeature = featureMap[feature];

            return planFeature ? plan[planFeature] === 'on' : true;

        };



        // ==========================================

        // 1. Overview

        // ==========================================



        // Dashboard

        if (userRole === 'company' || hasPermission(permissions, 'manage-dashboard')) {

            items.push({

                title: t('Dashboard'),

                href: route('dashboard'),

                icon: LayoutGrid,

                group: t('Overview'),

            });

        }



        // Analytics & Reporting

        if (hasPermission(permissions, 'view-analytics') || hasPermission(permissions, 'manage-analytics')) {

            items.push({

                title: t('Analytics & Reporting'),

                href: route('analytics.index'),

                icon: BarChart,

                group: t('Overview'),

            });

        }



        // ==========================================

        // 2. Store & Catalog

        // ==========================================



        // Store Management

        if (

            userRole === 'company' ||

            hasPermission(permissions, 'manage-stores') ||

            hasPermission(permissions, 'view-stores') ||

            hasPermission(permissions, 'view-store-content')

        ) {

            const storeChildren = [];



            if (userRole === 'company' || hasPermission(permissions, 'manage-stores') || hasPermission(permissions, 'view-stores')) {

                storeChildren.push({

                    title: t('Stores'),

                    href: route('stores.index'),

                });

            }



            if (userRole === 'company' || hasPermission(permissions, 'view-store-content')) {

                storeChildren.push({

                    title: t('Store Content'),

                    href: route('stores.content.index'),

                });
                if ((auth.stores || stores).some((store: any) => store.slug === 'bobby-suthars-store')) {
                    storeChildren.push({ title: 'Customer Testimonials', href: '/customer-testimonials' });
                }


            }



            if (storeChildren.length > 0) {

                items.push({

                    title: t('Store Management'),

                    icon: Building2,

                    group: t('Store & Catalog'),

                    children: storeChildren,

                });

            }

        }



        // Product Management

        if (

            hasPermission(permissions, 'manage-products') ||

            hasPermission(permissions, 'manage-categories') ||

            hasPermission(permissions, 'manage-tax')

        ) {

            const productChildren = [];



            if (hasPermission(permissions, 'manage-products')) {

                productChildren.push({

                    title: t('Products'),

                    href: route('products.index'),

                });

            }



            if (hasPermission(permissions, 'manage-categories')) {

                productChildren.push({

                    title: t('Categories'),

                    href: route('categories.index'),

                });

            }



            if (hasPermission(permissions, 'manage-tax')) {

                productChildren.push({

                    title: t('Tax'),

                    href: route('tax.index'),

                });

            }



            if (productChildren.length > 0) {

                items.push({

                    title: t('Product Management'),

                    icon: Package,

                    group: t('Store & Catalog'),

                    children: productChildren,

                });

            }

        }



        // Shipping Management - Check plan feature access

        if (hasPermission(permissions, 'manage-shipping') && hasFeatureAccess('shipping_method')) {

            items.push({

                title: t('Shipping Management'),

                href: route('shipping.index'),

                icon: Truck,

                group: t('Store & Catalog'),

            });

        }



        // Express Checkout

        if (hasPermission(permissions, 'view-express-checkout') || hasPermission(permissions, 'manage-express-checkout')) {

            items.push({

                title: t('Express Checkout'),

                href: route('express-checkout.index'),

                icon: Zap,

                group: t('Store & Catalog'),

            });

        }



        // ==========================================

        // 3. Sales & POS

        // ==========================================



        // Order Management

        if (hasPermission(permissions, 'manage-orders')) {

            items.push({

                title: t('Order Management'),

                href: route('orders.index'),

                icon: ShoppingCart,

                group: t('Sales & POS'),

            });

        }



        if (userRole === 'company') {

            items.push({ title: t('Invoices'), href: '/business/invoice', icon: FileType, group: t('Sales & POS') });

        }



        // POS System

        if (hasPermission(permissions, 'manage-pos')) {

            items.push({

                title: t('POS System'),

                href: route('pos.index'),

                icon: Smartphone,

                group: t('Sales & POS'),

            });

        }



        // ==========================================

        // 4. Customers & Growth

        // ==========================================



        // Customer Management

        if (hasPermission(permissions, 'manage-customers')) {

            items.push({

                title: t('Customer Management'),

                href: route('customers.index'),

                icon: UserCheck,

                group: t('Customers & Growth'),

            });

        }



        // Rating & Reviews

        if (hasPermission(permissions, 'manage-reviews')) {

            items.push({

                title: t('Rating & Reviews'),

                href: route('reviews.index'),

                icon: Star,

                group: t('Customers & Growth'),

            });

        }



        // Coupon System

        if (hasPermission(permissions, 'manage-coupon-system')) {

            items.push({

                title: t('Coupon System'),

                href: route('coupon-system.index'),

                icon: Percent,

                group: t('Customers & Growth'),

            });

        }



        // ==========================================

        // 5. Marketing & Content

        // ==========================================



        // Blog System - Check plan feature access

        if (hasPermission(permissions, 'manage-blog') && hasFeatureAccess('blog')) {

            const blogChildren = [];



            if (hasPermission(permissions, 'manage-blog') || hasPermission(permissions, 'view-blog')) {

                blogChildren.push({

                    title: t('Blogs'),

                    href: route('blog.index'),

                });

                blogChildren.push({

                    title: t('Blog Categories'),

                    href: route('blog.categories.index'),

                });

            }



            if (blogChildren.length > 0) {

                items.push({

                    title: t('Blog System'),

                    icon: BookOpen,

                    group: t('Marketing & Content'),

                    children: blogChildren,

                });

            }

        }



        // Custom Pages - Check plan feature access

        if (hasPermission(permissions, 'manage-custom-pages') && hasFeatureAccess('custom_pages')) {

            items.push({

                title: t('Custom Pages'),

                href: route('custom-pages.index'),

                icon: FileType,

                group: t('Marketing & Content'),

            });

        }



        if (userRole === 'company') {

            items.push({ title: t('Vendor management'), href: '/business/vendor', icon: Briefcase, group: t('Store Management') });

            items.push({ title: t('Content management'), href: '/business/faq', icon: BookOpen, group: t('Store Management') });

            

            items.push({ title: t('Accounting'), href: '/business-accounting', icon: BarChart, group: t('Store Management') });

            items.push({ title: t('Imported business records'), href: '/business-records', icon: BookOpen, group: t('Store Management') });

            items.push({ title: t('B2B orders'), href: '/b2b-orders', icon: ShoppingCart, group: t('Store Management') });
            items.push({ title: t('Product enquiries'), href: '/product-enquiries', icon: MessageSquare, group: t('Store Management') });

        }



        // Newsletter Subscribers

        if (hasPermission(permissions, 'manage-newsletter-subscribers')) {

            items.push({

                title: t('Newsletter Subscribers'),

                href: route('newsletter-subscribers.index'),

                icon: Megaphone,

                group: t('Marketing & Content'),

            });

        }



        // Media Library

        if (hasPermission(permissions, 'manage-media') || hasPermission(permissions, 'view-media')) {

            items.push({

                title: t('Media Library'),

                href: route('media-library'),

                icon: Image,

                group: t('Marketing & Content'),

            });

        }



        // ==========================================

        // 6. System Control

        // ==========================================



        // Staff Management

        if (hasPermission(permissions, 'manage-users') || hasPermission(permissions, 'manage-roles')) {

            const staffChildren = [];

            if (hasPermission(permissions, 'manage-users')) {

                staffChildren.push({

                    title: t('Users'),

                    href: route('users.index'),

                });

            }

            if (hasPermission(permissions, 'manage-roles')) {

                staffChildren.push({

                    title: t('Roles'),

                    href: route('roles.index'),

                });

            }

            if (staffChildren.length > 0) {

                items.push({

                    title: t('Staff Management'),

                    icon: Users,

                    group: t('System Control'),

                    children: staffChildren,

                });

            }

        }



        // Plans

        const planChildren = [];



        // Main Plans page - check for view-plans permission

        if (hasPermission(permissions, 'view-plans') || hasPermission(permissions, 'manage-plans')) {

            planChildren.push({

                title: t('Plan'),

                href: route('plans.index'),

            });

        }



        // Plan Requests - check for plan requests permissions

        if (hasPermission(permissions, 'manage-plan-requests') || hasPermission(permissions, 'view-plan-requests')) {

            planChildren.push({

                title: t('My Plan Request'),

                href: route('plan-requests.index'),

            });

        }



        // Plan Orders - check for plan orders permissions

        if (hasPermission(permissions, 'manage-plan-orders') || hasPermission(permissions, 'view-plan-orders')) {

            planChildren.push({

                title: t('My Plan Orders'),

                href: route('plan-orders.index'),

            });

        }



        if (planChildren.length > 0) {

            items.push({

                title: t('Plans'),

                icon: CreditCard,

                group: t('System Control'),

                children: planChildren,

            });

        }



        // Referral Program

        if (hasPermission(permissions, 'manage-referral')) {

            items.push({

                title: t('Referral Program'),

                href: route('referral.index'),

                icon: Gift,

                group: t('System Control'),

            });

        }



        if (userRole === 'company' || hasPermission(permissions, 'manage-settings')) {

            items.push({ title: t('Integrations'), icon: Zap, group: t('System Control'), children: [{ title: 'Orderchamp', href: '/integrations/orderchamp' }, { title: 'Ankorstore', href: '/integrations/ankorstore' }] });

        }



        // Settings - Only show if user has any settings permissions

        if (

            hasPermission(permissions, 'manage-settings') ||

            hasPermission(permissions, 'manage-system-settings') ||

            hasPermission(permissions, 'manage-email-settings') ||

            hasPermission(permissions, 'manage-brand-settings') ||

            hasPermission(permissions, 'manage-company-settings') ||

            hasPermission(permissions, 'manage-storage-settings') ||

            hasPermission(permissions, 'manage-payment-settings') ||

            hasPermission(permissions, 'manage-currency-settings') ||

            hasPermission(permissions, 'manage-recaptcha-settings') ||

            hasPermission(permissions, 'manage-chatgpt-settings') ||

            hasPermission(permissions, 'manage-cookie-settings') ||

            hasPermission(permissions, 'manage-seo-settings') ||

            hasPermission(permissions, 'manage-cache-settings') ||

            hasPermission(permissions, 'manage-account-settings') ||

            hasPermission(permissions, 'manage-webhook-settings')

        ) {

            items.push({

                title: t('Settings'),

                href: route('settings'),

                icon: Settings,

                group: t('System Control'),

            });

        }



        return items;

    };



    const mainNavItems = userRole === 'superadmin' ? getSuperAdminNavItems() : getCompanyNavItems();



    const { position, effectivePosition } = useLayout();

    const { variant, collapsible, style } = useSidebarSettings();

    const { logoLight, logoDark, favicon, updateBrandSettings } = useBrand();

    const [sidebarStyle, setSidebarStyle] = useState({});

    const [searchQuery, setSearchQuery] = useState('');

    const [userMenuOpen, setUserMenuOpen] = useState(false);

    const userMenuRef = useRef<HTMLDivElement>(null);



    useEffect(() => {

        const handler = (e: MouseEvent) => {

            if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {

                setUserMenuOpen(false);

            }

        };

        document.addEventListener('mousedown', handler);

        return () => document.removeEventListener('mousedown', handler);

    }, []);



    useEffect(() => {

        // Apply styles based on sidebar style

        if (style === 'colored') {

            setSidebarStyle({ backgroundColor: 'var(--primary)', color: 'white' });

        } else if (style === 'gradient') {

            setSidebarStyle({

                background: 'linear-gradient(to bottom, var(--primary), color-mix(in srgb, var(--primary), transparent 20%))',

                color: 'white',

            });

        } else {

            setSidebarStyle({});

        }

    }, [style]);



    const filterNavItems = (items: NavItem[], query: string): NavItem[] => {

        if (!query.trim()) return items;

        const q = query.toLowerCase();

        const result: NavItem[] = [];

        items.forEach((item) => {

            if (item.children) {

                const matchedChildren = item.children.filter((child) => child.title.toLowerCase().includes(q));

                if (item.title.toLowerCase().includes(q)) {

                    result.push(item);

                } else if (matchedChildren.length > 0) {

                    result.push({ ...item, children: matchedChildren, defaultOpen: true });

                }

            } else {

                if (item.title.toLowerCase().includes(q)) {

                    result.push(item);

                }

            }

        });

        return result;

    };



    const filteredNavItems = filterNavItems(mainNavItems, searchQuery);



    // Get the first available menu item's href for logo link

    const getFirstAvailableHref = () => {

        if (filteredNavItems.length === 0) return route('dashboard');



        const firstItem = filteredNavItems[0];

        if (firstItem.href) {

            return firstItem.href;

        } else if (firstItem.children && firstItem.children.length > 0) {

            return firstItem.children[0].href || route('dashboard');

        }

        return route('dashboard');

    };



    return (

        <Sidebar

            side={effectivePosition}

            collapsible={collapsible}

            variant={variant}

            className={style !== 'plain' ? 'sidebar-custom-style' : ''}

            data-sidebar-style={style}

        >

            <SidebarHeader className={style !== 'plain' ? 'sidebar-styled' : ''} style={sidebarStyle}>

                <div className="flex items-center justify-center p-2">

                    <Link href={getFirstAvailableHref()} prefetch className="flex cursor-pointer items-center justify-center">

                        {/* Logo for expanded sidebar */}

                        <div className="flex items-center group-data-[collapsible=icon]:hidden">

                            {(() => {

                                const isDark = document.documentElement.classList.contains('dark');

                                const currentLogo = isDark ? logoLight : logoDark;

                                const displayUrl = currentLogo

                                    ? currentLogo.startsWith('http')

                                        ? currentLogo

                                        : currentLogo.startsWith('/storage/')

                                          ? `${window.appSettings?.baseUrl || window.location.origin}${currentLogo}`

                                          : currentLogo.startsWith('/')

                                            ? `${window.appSettings?.baseUrl || window.location.origin}${currentLogo}`

                                            : currentLogo

                                    : '';



                                return displayUrl ? (

                                    <img

                                        key={`${currentLogo}-${Date.now()}`}

                                        src={displayUrl}

                                        alt="Logo"

                                        className="w-auto transition-all duration-200"

                                        onError={() => updateBrandSettings({ [isDark ? 'logoLight' : 'logoDark']: '' })}

                                    />

                                ) : (

                                    <div className="flex h-12 items-center text-lg font-semibold tracking-tight text-inherit">STOFLIO</div>

                                );

                            })()}

                        </div>



                        {/* Icon for collapsed sidebar */}

                        <div className="hidden h-8 w-8 group-data-[collapsible=icon]:block">

                            {(() => {

                                const displayFavicon = favicon

                                    ? favicon.startsWith('http')

                                        ? favicon

                                        : favicon.startsWith('/storage/')

                                          ? `${window.appSettings?.baseUrl || window.location.origin}${favicon}`

                                          : favicon.startsWith('/')

                                            ? `${window.appSettings?.baseUrl || window.location.origin}${favicon}`

                                            : favicon

                                    : '';



                                return displayFavicon ? (

                                    <img

                                        key={`${favicon}-${Date.now()}`}

                                        src={displayFavicon}

                                        alt="Icon"

                                        className="h-8 w-8 transition-all duration-200"

                                        onError={() => updateBrandSettings({ favicon: '' })}

                                    />

                                ) : (

                                    <div className="bg-primary flex h-8 w-8 items-center justify-center rounded font-bold text-white shadow-sm">

                                        W

                                    </div>

                                );

                            })()}

                        </div>

                    </Link>

                </div>



                {/* Search Input */}

                <div className="px-2 pb-2 group-data-[collapsible=icon]:hidden">

                    <div className="relative">

                        <Search className="absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-gray-400 rtl:right-2.5 rtl:left-auto" />

                        <input

                            type="text"

                            value={searchQuery}

                            onChange={(e) => setSearchQuery(e.target.value)}

                            placeholder={t('Search menu...')}

                            className="focus:border-primary focus:ring-primary w-full rounded-md border-1 border-gray-300 bg-gray-50 py-1.5 pr-7 pl-8 text-sm text-gray-700 placeholder-gray-400 transition-all outline-none focus:ring-1 rtl:pr-8 rtl:pl-7 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:placeholder-gray-500"

                        />

                        {searchQuery && (

                            <button

                                onClick={() => setSearchQuery('')}

                                className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-600 rtl:right-auto rtl:left-2 dark:hover:text-gray-300"

                            >

                                <X className="h-3.5 w-3.5" />

                            </button>

                        )}

                    </div>

                </div>

            </SidebarHeader>



            <SidebarContent>

                <div style={sidebarStyle} className={`h-full ${style !== 'plain' ? 'sidebar-styled' : ''}`}>

                    <NavMain items={filteredNavItems} position={effectivePosition} searchQuery={searchQuery} />

                </div>

            </SidebarContent>



            <SidebarFooter className={userRole === 'company' ? 'border-sidebar-border border-t' : ''}>

                {/* Plan Active UI — Company only */}

                {userRole === 'company' &&

                    (() => {

                        const user = auth.user;

                        const plan = user?.plan;

                        const isActive = user?.plan_is_active === 1;

                        const isTrial = user?.is_trial == 1;



                        const expireDate =

                            isTrial == 1

                                ? user?.trial_expire_date

                                : user?.plan_expire_date || globalSettings?.planExirationDate || globalSettings?.planExpirationDate;



                        const daysLeft = expireDate ? Math.ceil((new Date(expireDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null;

                        const isExpired = expireDate ? daysLeft !== null && daysLeft <= 0 : !plan || !isActive;



                        let subText = '';

                        if (isExpired) subText = t('Plan expired');

                        else if (!plan) subText = t('No Plan');

                        else if (isTrial) subText = daysLeft !== null ? t('Trial · {{n}} days left', { n: daysLeft }) : t('Trial');

                        else if (daysLeft !== null && daysLeft <= 7) subText = t('Expires in {{n}} days', { n: daysLeft });

                        else subText = plan.name;



                        const defaultAvatar = getImageUrl('/storage/media/avatars/avatar.png');

                        const avatarSrc = user?.avatar ? getImageUrl(user.avatar) : defaultAvatar;



                        return (

                            <div

                                ref={userMenuRef}

                                className="relative group-data-[collapsible=icon]:hidden"

                                dir={position === 'right' ? 'rtl' : 'ltr'}

                            >

                                {/* Popup panel — expands above */}

                                {userMenuOpen && (

                                    <div

                                        id="active-plan-popup-menu"

                                        className="absolute right-0 bottom-full left-0 z-50 mb-2 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900"

                                    >

                                        {/* User info row */}

                                        <Link

                                            id="active-plan-profile-link"

                                            href={route('profile')}

                                            onClick={() => setUserMenuOpen(false)}

                                            className="flex cursor-pointer items-center gap-3 border-b border-gray-100 px-3 py-3 transition-colors hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800"

                                        >

                                            <div className="relative shrink-0">

                                                <img

                                                    src={avatarSrc}

                                                    alt={user?.name || 'Avatar'}

                                                    className="h-9 w-9 rounded-full object-cover"

                                                    onError={(e) => {

                                                        const target = e.currentTarget;

                                                        if (target.src !== defaultAvatar) {

                                                            target.src = defaultAvatar;

                                                        }

                                                    }}

                                                />

                                            </div>

                                            <div className="min-w-0 flex-1">

                                                <p className="line-clamp-1 truncate text-sm font-semibold text-gray-900 dark:text-white">

                                                    {user?.name}

                                                </p>

                                                <p className="line-clamp-1 truncate text-xs text-gray-500 dark:text-gray-400">{user?.email}</p>

                                            </div>

                                            <ChevronRight className="h-4 w-4 shrink-0 text-gray-400 rtl:rotate-180" />

                                        </Link>



                                        {/* Actions */}

                                        <div className="py-1">

                                            <Link

                                                id="active-plan-referral-link"

                                                href={route('referral.index')}

                                                onClick={() => setUserMenuOpen(false)}

                                                className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"

                                            >

                                                <Gift className="h-4 w-4 text-gray-400" />

                                                {t('Referral Program')}

                                            </Link>

                                            <Link

                                                id="active-plan-plans-link"

                                                href={route('plans.index')}

                                                onClick={() => setUserMenuOpen(false)}

                                                className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"

                                            >

                                                <CreditCard className="h-4 w-4 text-gray-400" />

                                                {t('Plans')}

                                            </Link>

                                            <Link

                                                id="active-plan-settings-link"

                                                href={route('settings')}

                                                onClick={() => setUserMenuOpen(false)}

                                                className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"

                                            >

                                                <Settings className="h-4 w-4 text-gray-400" />

                                                {t('Settings')}

                                            </Link>

                                        </div>



                                        <div className="border-t border-gray-100 py-1 dark:border-gray-800">

                                            <Link

                                                id="active-plan-logout-link"

                                                href={route('logout')}

                                                method="post"

                                                as="button"

                                                onClick={() => setUserMenuOpen(false)}

                                                className="flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"

                                            >

                                                <LogOut className="h-4 w-4 text-gray-400" />

                                                {t('Log out')}

                                            </Link>

                                        </div>

                                    </div>

                                )}



                                {/* Trigger card */}

                                <div

                                    id="active-plan-card-btn"

                                    role="button"

                                    tabIndex={0}

                                    onClick={() => setUserMenuOpen((v) => !v)}

                                    onKeyDown={(e) => {

                                        if (e.key === 'Enter' || e.key === ' ') {

                                            e.preventDefault();

                                            setUserMenuOpen((v) => !v);

                                        }

                                    }}

                                    className="flex w-full cursor-pointer items-center gap-3 rounded-xl bg-black/10 px-3 py-2.5 transition-colors select-none dark:bg-white/10"

                                >

                                    <div className="shrink-0">

                                        <img

                                            src={avatarSrc}

                                            alt={user?.name || 'Avatar'}

                                            className="h-8 w-8 rounded-full object-cover"

                                            onError={(e) => {

                                                const target = e.currentTarget;

                                                if (target.src !== defaultAvatar) {

                                                    target.src = defaultAvatar;

                                                }

                                            }}

                                        />

                                    </div>

                                    <div className="min-w-0 flex-1 text-left rtl:text-right">

                                        <p className="text-sidebar-foreground line-clamp-1 truncate text-sm font-medium">{user?.name}</p>

                                        <p

                                            className={`line-clamp-1 truncate text-xs ${isExpired ? 'text-red-400' : daysLeft !== null && daysLeft <= 7 ? 'text-orange-500' : 'text-sidebar-foreground/60'}`}

                                        >

                                            {subText}

                                        </p>

                                    </div>

                                    <Link

                                        id="active-plan-upgrade-link"

                                        href={route('plans.index')}

                                        onClick={(e) => e.stopPropagation()}

                                        className="shrink-0 cursor-pointer rounded-lg border border-gray-300 bg-white px-2.5 py-1 text-xs font-semibold text-gray-900 hover:bg-gray-100 hover:!text-gray-900"

                                    >

                                        {t('Upgrade')}

                                    </Link>

                                </div>

                            </div>

                        );

                    })()}

            </SidebarFooter>

        </Sidebar>

    );

}



