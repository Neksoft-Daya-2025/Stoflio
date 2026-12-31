import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, useSidebar } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, Search } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from '@/components/ui/dropdown-menu';
import { useTranslation } from 'react-i18next';

// Store expanded menu state in localStorage
const STORAGE_KEY = 'nav_expanded_items';

export function NavMain({ items = [], position, searchQuery = '' }: { items: NavItem[]; position: 'left' | 'right'; searchQuery?: string }) {
    const page = usePage();
    const { state } = useSidebar();
    const { t } = useTranslation();
    const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
    
    // Reset and update expanded state when URL changes or items change
    useEffect(() => {
        // Start with a clean slate - close all menus
        const newExpandedItems: Record<string, boolean> = {};
        
        // Only expand menus that contain the active page
        const expandActiveMenus = (menuItems: NavItem[], parentKey?: string) => {
            menuItems.forEach(item => {
                // If this is the active item or contains the active item
                const isItemActive = isActive(item.href);
                const hasActiveChild = item.children && isChildActive(item.children);
                
                // If this item or its children are active, expand it
                if (parentKey && (isItemActive || hasActiveChild)) {
                    newExpandedItems[parentKey] = true;
                }
                
                // If this item has children and is active, has active children, or defaultOpen is true, expand it
                if (item.children && (isItemActive || hasActiveChild || item.defaultOpen === true)) {
                    newExpandedItems[item.title] = true;
                    
                    // Recursively check children
                    expandActiveMenus(item.children, item.title);
                }
                
                // Check nested children with their own keys
                if (item.children) {
                    checkNestedChildren(item.children, 1, newExpandedItems);
                }
            });
        };
        
        expandActiveMenus(items);
        
        // Update state and save to localStorage
        setExpandedItems(newExpandedItems);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(newExpandedItems));
        } catch (e) {
            console.error('Error saving navigation state:', e);
        }
    }, [page.url, items]); // Re-run when URL changes or items change
    
    // Helper function to check nested children for active items
    const checkNestedChildren = (
        children: NavItem[], 
        level: number, 
        newExpandedItems: Record<string, boolean>
    ) => {
        children.forEach(child => {
            const childKey = `${level}-${child.title}`;
            const isChildItemActive = isActive(child.href, child.activePaths);
            const hasActiveChild = child.children && isChildActive(child.children);
            
            if (child.children && (isChildItemActive || hasActiveChild)) {
                newExpandedItems[childKey] = true;
                checkNestedChildren(child.children, level + 1, newExpandedItems);
            }
        });
    };
    
    const toggleExpand = (title: string) => {
        const newExpandedItems = {
            ...expandedItems,
            [title]: !expandedItems[title]
        };
        
        setExpandedItems(newExpandedItems);
        
        // Save to localStorage
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(newExpandedItems));
        } catch (e) {
            console.error('Error saving navigation state:', e);
        }
    };

    const isActive = (href?: string, activePaths?: string[]): boolean => {
        const currentPath = page.url.split('?')[0]; // Ignore query string

        // Match active paths
        if (activePaths && activePaths.length > 0) {
            for (const path of activePaths) {
                // exact match or child path
                if (currentPath === path || currentPath.startsWith(path + '/')) {
                    return true;
                }
            }
        }

        if (!href) return false;
        
        // Extract pathname from href if it's a full URL
        const hrefPath = href.startsWith('http') ? new URL(href).pathname : href;
        // Exact match
        if (currentPath === hrefPath) return true;
        
        // Special case: prevent /stores from being active when on /stores/content
        if (hrefPath.includes('/stores') && !hrefPath.includes('/stores/content') && currentPath.includes('/stores/content')) {
            return false;
        }

        // Special case: prevent /blogs from being active when on /blogs/categories
        if (hrefPath.includes('/blogs') && !hrefPath.includes('/blogs/categories') && currentPath.includes('/blogs/categories')) {
            return false;
        }
        
        // Check if current path starts with href path followed by a slash
        const active = currentPath.startsWith(hrefPath + '/');
        return active;
    };
    const isChildActive = (children?: NavItem[]): boolean => {
        if (!children) return false;
        return children.some(child => isActive(child.href, child.activePaths) || isChildActive(child.children));
    };
    
    const renderSubMenu = (children: NavItem[], level: number = 1) => {
        return (
            <SidebarMenuSub>
                {children.map(child => (
                    <div key={child.title}>
                        {child.children ? (
                            // Nested submenu item with children
                            <>
                                <SidebarMenuSubItem>
                                    <SidebarMenuSubButton 
                                        isActive={isChildActive(child.children)}
                                        data-current={false}
                                        onClick={() => toggleExpand(`${level}-${child.title}`)}
                                    >
                                        <div className={`flex items-center gap-2 ${position === 'right' ? 'justify-end text-right' : 'justify-start text-left'}`}>
                                            <span>{child.title}</span>
                                            {state !== "collapsed" && (
                                                expandedItems[`${level}-${child.title}`] ? 
                                                    <ChevronDown className="h-3 w-3 ml-auto" /> : 
                                                    <ChevronRight className="h-3 w-3 ml-auto" />
                                            )}
                                        </div>
                                    </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                                
                                {/* Render nested children */}
                                {expandedItems[`${level}-${child.title}`] && renderSubMenu(child.children, level + 1)}
                            </>
                        ) : (
                            // Regular submenu item
                            <SidebarMenuSubItem>
                                <SidebarMenuSubButton asChild isActive={isActive(child.href, child.activePaths)} data-current={isActive(child.href, child.activePaths)}>
                                    <Link
                                        href={child.href || '#'}
                                        prefetch
                                        target={child.target}
                                        className={`flex items-center gap-2 ${position === 'right' ? 'justify-end text-right' : 'justify-start text-left'}`}
                                    >
                                        <span>{child.title}</span>
                                    </Link>
                                </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                        )}
                    </div>
                ))}
            </SidebarMenuSub>
        );
    };
    
    // Group items by their group label
    const groups: { label: string | null; items: NavItem[] }[] = [];
    let currentGroup: { label: string | null; items: NavItem[] } | null = null;

    items.forEach(item => {
        const groupLabel = item.group || null;
        if (!currentGroup || currentGroup.label !== groupLabel) {
            currentGroup = { label: groupLabel, items: [] };
            groups.push(currentGroup);
        }
        currentGroup.items.push(item);
    });

    return (
        <>
            {searchQuery && items.length === 0 && state !== 'collapsed' ? (
                <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
                    <Search className="h-8 w-8 text-gray-300 dark:text-gray-600 mb-3" />
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('No menu found')}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">"{searchQuery}"</p>
                </div>
            ) : (
                groups.map((group, groupIndex) => (
                    <SidebarGroup key={groupIndex} className={`px-1.5 py-0 ${groupIndex > 0 ? 'mt-3' : ''}`}>
                        {group.label && state !== 'collapsed' && (
                            <SidebarGroupLabel
                                className={`flex w-full px-2 pt-2 pb-1.5 ${position === 'right' ? 'justify-end' : 'justify-start'}`}
                            >
                                <span className="text-[13px] font-bold capitalize tracking-wide text-gray-500 dark:text-gray-400 leading-none">
                                    {group.label}
                                </span>
                            </SidebarGroupLabel>
                        )}
                        <SidebarMenu>
                            {group.items.map((item) => (
                                <div key={item.title}>
                                    {item.children ? (
                                        // Parent item with children
                                        <>
                                            <SidebarMenuItem>
                                                {state === "collapsed" ? (
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <SidebarMenuButton
                                                                isActive={isChildActive(item.children)}
                                                                data-current={false}
                                                                tooltip={{ children: item.title }}
                                                            >
                                                                {item.icon && <item.icon className="h-4 w-4" />}
                                                            </SidebarMenuButton>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent side="right" align="start" className="w-48">
                                                            {item.children.map(child => (
                                                                child.children ? (
                                                                    <DropdownMenuSub key={child.title}>
                                                                        <DropdownMenuSubTrigger>
                                                                            {child.title}
                                                                        </DropdownMenuSubTrigger>
                                                                        <DropdownMenuSubContent>
                                                                            {child.children.map(subChild => (
                                                                                <DropdownMenuItem key={subChild.title} asChild>
                                                                                    <Link href={subChild.href || '#'} prefetch>
                                                                                        {subChild.title}
                                                                                    </Link>
                                                                                </DropdownMenuItem>
                                                                            ))}
                                                                        </DropdownMenuSubContent>
                                                                    </DropdownMenuSub>
                                                                ) : (
                                                                    <DropdownMenuItem key={child.title} asChild>
                                                                        <Link href={child.href || '#'} prefetch>
                                                                            {child.title}
                                                                        </Link>
                                                                    </DropdownMenuItem>
                                                                )
                                                            ))}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                ) : (
                                                    <SidebarMenuButton
                                                        isActive={isChildActive(item.children)}
                                                        data-current={false}
                                                        tooltip={{ children: item.title }}
                                                        onClick={() => toggleExpand(item.title)}
                                                    >
                                                        <div className={`flex items-center gap-2 w-full ${position === 'right' ? 'justify-end text-right' : 'justify-start text-left'}`}>
                                                            {position === 'right' ? (
                                                                <>
                                                                    <span>{item.title}</span>
                                                                    {item.icon && <item.icon className="h-4 w-4" />}
                                                                    {expandedItems[item.title] ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                                                                </>
                                                            ) : (
                                                                <>
                                                                    {item.icon && <item.icon className="h-4 w-4" />}
                                                                    <span>{item.title}</span>
                                                                    {expandedItems[item.title] ? <ChevronDown className="h-3 w-3 ml-auto" /> : <ChevronRight className="h-3 w-3 ml-auto" />}
                                                                </>
                                                            )}
                                                        </div>
                                                    </SidebarMenuButton>
                                                )}
                                            </SidebarMenuItem>
                                            
                                            {/* Child items */}
                                            {state !== "collapsed" && expandedItems[item.title] && renderSubMenu(item.children)}
                                        </>
                                    ) : (
                                        // Regular item without children
                                        <SidebarMenuItem>
                                            <SidebarMenuButton asChild isActive={isActive(item.href, item.activePaths)} data-current={false} tooltip={{ children: item.title }}>
                                                {item.target === '_blank' ? (
                                                    <a
                                                        href={item.href || '#'}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className={`flex items-center gap-2 ${position === 'right' ? 'justify-end text-right' : 'justify-start text-left'}`}
                                                    >
                                                        {position === 'right' ? (
                                                            <>
                                                                <span>{item.title}</span>
                                                                {item.icon && <item.icon className="h-4 w-4" />}
                                                            </>
                                                        ) : (
                                                            <>
                                                                {item.icon && <item.icon className="h-4 w-4" />}
                                                                <span>{item.title}</span>
                                                            </>
                                                        )}
                                                    </a>
                                                ) : (
                                                    <Link
                                                        href={item.href || '#'}
                                                        prefetch
                                                        className={`flex items-center gap-2 ${position === 'right' ? 'justify-end text-right' : 'justify-start text-left'}`}
                                                    >
                                                        {position === 'right' ? (
                                                            <>
                                                                <span>{item.title}</span>
                                                                {item.icon && <item.icon className="h-4 w-4" />}
                                                            </>
                                                        ) : (
                                                            <>
                                                                {item.icon && <item.icon className="h-4 w-4" />}
                                                                <span>{item.title}</span>
                                                            </>
                                                        )}
                                                    </Link>
                                                )}
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    )}
                                </div>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                ))
            )}
        </>
    );
}