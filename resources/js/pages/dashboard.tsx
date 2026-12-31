import React, { useState, useEffect, useMemo } from 'react';
import { PageTemplate, type PageAction } from '@/components/page-template';
import {
  RefreshCw,
  BarChart3,
  Download,
  Building2,
  ShoppingCart,
  Users,
  DollarSign,
  Package,
  PackagePlus,
  PackageCheck,
  Calculator,
  Percent,
  Truck,
  Clock,
  Timer,
  Navigation,
  Settings,
  Zap,
  TrendingUp,
  QrCode,
  Copy,
  Check,
  CreditCard,
  FileText,
  Tag,
  Activity,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  ExternalLink,
  AlertCircle,
  Store,
  CheckCircle2,
  ShoppingBag,
  Layers,
  ChevronRight,
  TrendingDown,
  Target,
  Flame,
  Banknote,
  Gift,
  Globe,
  PieChart as PieChartIcon
} from 'lucide-react';
import QRCode from 'react-qr-code';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTranslation } from 'react-i18next';
import { Link, router, usePage } from '@inertiajs/react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  ComposedChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList
} from 'recharts';

import { formatCurrency } from '@/utils/helpers';
import { useBrand } from '@/contexts/BrandContext';
import { THEME_COLORS } from '@/hooks/use-appearance';
import BadgeUI from '@/components/badge-ui';
import UserInitials from '@/components/user-initials';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getImageUrl } from '@/utils/image-helper';

interface Props {
  dashboardData: {
    metrics: {
      orders?: number;
      products?: number;
      customers?: number;
      revenue?: number;
      thisMonthRevenue?: number;
      revenueGrowth?: number;
      thisMonthOrders?: number;
      orderGrowth?: number;
      totalCompanies?: number;
      totalActivePlanCompanies?: number;
      totalStores?: number;
      activeStores?: number;
      totalPlans?: number;
      activePlans?: number;
      totalRevenue?: number;
      monthlyRevenue?: number;
      monthlyGrowth?: number;
      pendingRequests?: number;
      pendingOrders?: number;
      approvedOrders?: number;
      totalOrders?: number;
      activeCoupons?: number;
      totalCoupons?: number;
      formattedTotalRevenue?: string;
    };
    recentOrders: Array<{
      id: number;
      order_number: string;
      product_id?: number;
      customer: string;
      customer_email?: string;
      amount: number;
      status: string;
      payment_status?: string;
      payment_method?: string;
      date: string;
      created_at_formatted?: string;
      product_name?: string;
      product_sku?: string;
      product_image?: string | null;
      total_items?: number;
    }>;
    recentActivity?: any[];
    recentCompanies?: any[];
    topProducts?: Array<{
      id: number;
      name: string;
      sku?: string;
      image?: string | null;
      sold: number;
      price: number;
      revenue: number;
    }>;
    topPlans?: any[];
    monthlyRevenue?: Array<{ month: string; short: string; revenue: number; orders?: number }>;
    salesYear?: number;
    availableYears?: number[];
    orderStatusDistribution?: Array<{ name: string; status: string; value: number; color: string }>;
    chartMonthlyRevenue?: Array<{ month: string; short: string; revenue: number }>;
    chartMonthlyCompanies?: Array<{ month: string; short: string; count: number }>;
    revenueYear?: number;
    companiesYear?: number;
    systemStats?: {
      totalUsers?: number;
      activeUsers?: number;
      totalStores?: number;
      activeStores?: number;
    };
    salesPerformance?: {
      rate: number;
      completedOrders: number;
      totalOrders: number;
      fulfillmentRate: number;
      monthlyRevenue: number;
      revenueGrowth: number;
      orderGrowth: number;
    };
    salesByCategory?: Array<{
      name: string;
      revenue: number;
      sold: number;
    }>;
    totalCategoryRevenue?: number;
    categoryYear?: number;
    categoryMonth?: string | number;
    dispatchHealth?: {
      score: number;
      onTimeRate: number;
      awaitingDispatch: number;
      avgDispatchTime: string;
      trackedRate: number;
      totalDispatched?: number;
      status: string;
      message: string;
      targetWindow?: string;
      benchmarkDiff?: string;
    };
  };
  currentStore: any;
  storeUrl?: string;
  isSuperAdmin: boolean;
  hasPermission?: boolean;
}

function SalesPerformanceGauge({
  rate = 80,
  primaryColor = '#3b82f6',
  label = 'Order Fulfillment',
}: {
  rate: number;
  primaryColor?: string;
  label?: string;
}) {
  const totalBars = 24;
  const cx = 145;
  const cy = 120;
  const rInner = 84;
  const rOuter = 112;

  const bars = Array.from({ length: totalBars }, (_, i) => {
    // Angle runs from Math.PI (left, 180 deg) down to 0 (right, 0 deg)
    const angle = Math.PI - (i / (totalBars - 1)) * Math.PI;
    const x1 = cx + rInner * Math.cos(angle);
    const y1 = cy - rInner * Math.sin(angle);
    const x2 = cx + rOuter * Math.cos(angle);
    const y2 = cy - rOuter * Math.sin(angle);
    const isFilled = ((i + 1) / totalBars) * 100 <= rate;

    return (
      <line
        key={i}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={isFilled ? primaryColor : 'currentColor'}
        className={isFilled ? '' : 'text-slate-100 dark:text-slate-800'}
        strokeWidth={6.5}
        strokeLinecap="round"
      />
    );
  });

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg viewBox="0 0 290 135" className="w-64 sm:w-72 h-auto max-w-full">
        {bars}
      </svg>
      {/* Centered Goal Overlay */}
      <div className="absolute top-[44px] flex flex-col items-center text-center pointer-events-none px-2">
        <span className="text-3xl font-extrabold text-foreground tracking-tight">{rate}%</span>
        <span className="text-[10px] font-bold text-muted-foreground mt-0.5 tracking-wider uppercase max-w-[155px] leading-tight text-center">
          {label}
        </span>
      </div>
    </div>
  );
}

function formatCompactCurrency(val: number | string): string {
  const num = Number(val) || 0;
  const abs = Math.abs(num);
  let shortVal = '';
  if (abs >= 1000000) {
    shortVal = `${(num / 1000000).toFixed(abs % 1000000 === 0 ? 0 : 1)}M`;
  } else if (abs >= 1000) {
    shortVal = `${(num / 1000).toFixed(abs % 1000 === 0 ? 0 : 1)}k`;
  } else {
    shortVal = `${num}`;
  }
  const sample = formatCurrency(1);
  return sample.replace(/1(\.0+)?/, shortVal);
}

function SalesOverviewTooltip({
  active,
  payload,
  label,
  primaryColor,
  salesYear,
}: {
  active?: boolean;
  payload?: any[];
  label?: string;
  primaryColor: string;
  salesYear: number;
}) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0]?.payload || {};
  const monthName = data.month || label || '';
  const revenue = data.revenue ?? 0;
  const orders = data.orders ?? 0;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-3 min-w-[210px]">
      <div className="flex items-center justify-between border-b border-border/50 pb-2 mb-2">
        <span className="text-xs font-bold text-foreground">{monthName}</span>
        <span className="text-[11px] text-muted-foreground font-mono">{salesYear}</span>
      </div>
      <div className="space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: primaryColor }} />
            <span className="text-muted-foreground text-[11px]">Revenue (Completed):</span>
          </div>
          <span className="font-bold font-mono text-foreground">{formatCurrency(revenue)}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full shrink-0 bg-indigo-500" />
            <span className="text-muted-foreground text-[11px]">Orders:</span>
          </div>
          <span className="font-bold font-mono text-foreground">
            {orders} {orders === 1 ? 'order' : 'orders'}
          </span>
        </div>
      </div>
    </div>
  );
}

function CategoryTooltip({
  active,
  payload,
  label,
  primaryColor,
}: {
  active?: boolean;
  payload?: any[];
  label?: string;
  primaryColor: string;
}) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0]?.payload || {};
  const catName = data.name || label || '';
  const revenue = data.revenue ?? 0;
  const sold = data.sold ?? 0;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-3 min-w-[190px]">
      <div className="border-b border-border/50 pb-1.5 mb-2">
        <span className="text-xs font-bold text-foreground truncate block max-w-[220px]">{catName}</span>
      </div>
      <div className="space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: primaryColor }} />
            <span className="text-muted-foreground text-[11px]">Revenue:</span>
          </div>
          <span className="font-bold font-mono text-foreground">{formatCurrency(revenue)}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full shrink-0 bg-indigo-500" />
            <span className="text-muted-foreground text-[11px]">Units Sold:</span>
          </div>
          <span className="font-bold font-mono text-foreground">{sold}</span>
        </div>
      </div>
    </div>
  );
}

function SuperAdminCompaniesTooltip({
  active,
  payload,
  label,
  primaryColor,
  year,
  isRtl,
  t,
}: {
  active?: boolean;
  payload?: any[];
  label?: string;
  primaryColor: string;
  year: number;
  isRtl?: boolean;
  t?: (key: string) => string;
}) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0]?.payload || {};
  const monthName = data.month || label || '';
  const count = Number(data.count ?? payload[0]?.value ?? 0);
  const translate = t || ((k: string) => k);

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-3 min-w-[190px] z-50 pointer-events-none text-start"
    >
      <div className="flex items-center justify-between border-b border-border/60 pb-1.5 mb-2 gap-2">
        <span className="text-xs font-semibold text-foreground">{monthName}</span>
        <span className="text-[11px] text-muted-foreground font-mono">{year}</span>
      </div>
      <div className="flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: primaryColor }} />
          <span className="text-muted-foreground text-[11px]">{translate('New Companies')}:</span>
        </div>
        <span className="font-bold font-mono text-foreground">{count}</span>
      </div>
    </div>
  );
}

function SuperAdminRevenueTooltip({
  active,
  payload,
  label,
  primaryColor,
  year,
  isRtl,
  t,
}: {
  active?: boolean;
  payload?: any[];
  label?: string;
  primaryColor: string;
  year: number;
  isRtl?: boolean;
  t?: (key: string) => string;
}) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0]?.payload || {};
  const monthName = data.month || label || '';
  const revenue = Number(data.revenue ?? payload[0]?.value ?? 0);
  const translate = t || ((k: string) => k);

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-3 min-w-[210px] z-50 pointer-events-none text-start"
    >
      <div className="flex items-center justify-between border-b border-border/60 pb-1.5 mb-2 gap-2">
        <span className="text-xs font-semibold text-foreground">{monthName}</span>
        <span className="text-[11px] text-muted-foreground font-mono">{year}</span>
      </div>
      <div className="flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: primaryColor }} />
          <span className="text-muted-foreground text-[11px]">{translate('Revenue')}:</span>
        </div>
        <span className="font-bold font-mono text-foreground">{formatCurrency(revenue)}</span>
      </div>
    </div>
  );
}

export default function Dashboard({ dashboardData, currentStore, storeUrl, isSuperAdmin }: Props) {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { auth, globalSettings } = usePage().props as any;
  const permissions = auth?.permissions || [];
  const { themeColor, customColor } = useBrand();

  const isRtl = globalSettings?.layoutDirection === 'right';

  // Dynamic Year states
  const currentYear = new Date().getFullYear();
  const [salesYear, setSalesYear] = useState<number>(() => dashboardData?.salesYear ?? currentYear);
  const [saasRevenueYear, setSaasRevenueYear] = useState<number>(() => dashboardData?.revenueYear ?? currentYear);
  const [saasCompaniesYear, setSaasCompaniesYear] = useState<number>(() => dashboardData?.companiesYear ?? currentYear);

  // Dynamic Theme Color
  const primaryColor = useMemo(() => {
    if (themeColor === 'custom' && customColor) return customColor;
    return (THEME_COLORS as any)[themeColor] || '#3b82f6';
  }, [themeColor, customColor]);

  const monthsList = useMemo(
    () => [
      { value: 'all', label: t('All Months') },
      { value: '1', label: t('January') },
      { value: '2', label: t('February') },
      { value: '3', label: t('March') },
      { value: '4', label: t('April') },
      { value: '5', label: t('May') },
      { value: '6', label: t('June') },
      { value: '7', label: t('July') },
      { value: '8', label: t('August') },
      { value: '9', label: t('September') },
      { value: '10', label: t('October') },
      { value: '11', label: t('November') },
      { value: '12', label: t('December') },
    ],
    [t]
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    router.reload({ only: ['dashboardData'] });
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const [categoryYear, setCategoryYear] = useState<number>(() => dashboardData?.categoryYear ?? currentYear);
  const [categoryMonth, setCategoryMonth] = useState<string>(() => String(dashboardData?.categoryMonth ?? '10'));

  useEffect(() => {
    if (dashboardData?.categoryYear) setCategoryYear(dashboardData.categoryYear);
    if (dashboardData?.categoryMonth !== undefined) setCategoryMonth(String(dashboardData.categoryMonth));
    if (dashboardData?.salesYear) setSalesYear(dashboardData.salesYear);
  }, [dashboardData?.categoryYear, dashboardData?.categoryMonth, dashboardData?.salesYear]);

  const handleSalesYearChange = (year: number) => {
    setSalesYear(year);
    router.reload({
      data: { salesYear: year, categoryYear, categoryMonth },
      only: ['dashboardData'],
      preserveState: true,
    });
  };

  const handleCategoryFilterChange = (newYear: number, newMonth: string) => {
    setCategoryYear(newYear);
    setCategoryMonth(newMonth);
    router.reload({
      data: { categoryYear: newYear, categoryMonth: newMonth, salesYear },
      only: ['dashboardData'],
      preserveState: true,
    });
  };

  const handleSaasRevenueYearChange = (year: number) => {
    setSaasRevenueYear(year);
    router.reload({
      data: { revenueYear: year, companiesYear: saasCompaniesYear },
      only: ['dashboardData'],
      preserveState: true,
    });
  };

  const handleSaasCompaniesYearChange = (year: number) => {
    setSaasCompaniesYear(year);
    router.reload({
      data: { revenueYear: saasRevenueYear, companiesYear: year },
      only: ['dashboardData'],
      preserveState: true,
    });
  };

  const [copied, setCopied] = useState(false);
  const copyToClipboard = async () => {
    try {
      const urlToCopy = currentStore?.visit_store_url || currentStore?.store_url || storeUrl;
      if (!urlToCopy) return;
      await navigator.clipboard.writeText(urlToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return t('Good morning');
    if (h < 17) return t('Good afternoon');
    return t('Good evening');
  };

  const fadeUp = (delay = 0) =>
    `transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}` +
    (delay ? ` delay-${delay}` : '');

  const getOrderStatusBadgeClass = (status: string) => {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'delivered':
      case 'completed':
      case 'approved':
      case 'paid':
        return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400 dark:ring-emerald-500/30';
      case 'processing':
      case 'shipped':
        return 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/40 dark:text-blue-400 dark:ring-blue-500/30';
      case 'pending':
        return 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-400 dark:ring-amber-500/30';
      case 'cancelled':
      case 'refunded':
      case 'rejected':
        return 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/40 dark:text-rose-400 dark:ring-rose-500/30';
      default:
        return 'bg-slate-50 text-slate-700 ring-slate-600/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700';
    }
  };

  const getPlanBadgeClass = (planName: string) => {
    const p = (planName || '').toLowerCase().trim();
    if (p.includes('enterprise')) {
      return 'bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/15 dark:text-violet-400 dark:ring-violet-500/35 font-medium';
    }
    if (p.includes('pro') || p.includes('premium')) {
      return 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/35 font-medium';
    }
    if (p.includes('business') || p.includes('growth')) {
      return 'bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/15 dark:text-indigo-400 dark:ring-indigo-500/35 font-medium';
    }
    if (p.includes('free') || p.includes('basic') || p.includes('starter')) {
      return 'bg-slate-100 text-slate-700 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700 font-medium';
    }
    return 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/35 font-medium';
  };

  const pageActions: PageAction[] = isSuperAdmin
    ? [
        {
          label: t('Export CSV'),
          icon: <Download className="h-4 w-4" />,
          variant: 'outline',
          onClick: () => window.open(route('dashboard.export'), '_blank'),
        },
        {
          label: t('Refresh'),
          icon: <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />,
          variant: 'outline',
          onClick: handleRefresh,
        },
      ]
    : [
        ...(currentStore?.id && permissions.includes('edit-stores') ? [{
          label: t('Choose theme'),
          icon: <Layers className="h-4 w-4" />,
          variant: 'default' as const,
          onClick: () => router.visit(route('stores.edit', currentStore.id) + '?section=theme'),
        }] : []),
        ...(currentStore?.id && permissions.includes('view-store-content') ? [{
          label: t('Customize theme'),
          icon: <Settings className="h-4 w-4" />,
          variant: 'outline' as const,
          onClick: () => router.visit(route('stores.content.show', currentStore.id) + '?theme=' + encodeURIComponent(currentStore.theme)),
        }] : []),
        {
          label: t('Refresh'),
          icon: <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />,
          variant: 'outline',
          onClick: handleRefresh,
        },
        ...(permissions.includes('view-analytics')
          ? [
              {
                label: t('Analytics'),
                icon: <BarChart3 className="h-4 w-4" />,
                variant: 'outline' as const,
                onClick: () => (window.location.href = route('analytics.index')),
              },
            ]
          : []),
        ...(permissions.includes('export-dashboard')
          ? [
              {
                label: t('Export CSV'),
                icon: <Download className="h-4 w-4" />,
                variant: 'default' as const,
                onClick: () => window.open(route('dashboard.export'), '_blank'),
              },
            ]
          : []),
      ];

  // ==========================================
  // SUPER ADMIN DASHBOARD
  // ==========================================
  if (isSuperAdmin) {
    const superMetrics = dashboardData?.metrics || {};
    const recentCompanies = dashboardData?.recentCompanies || dashboardData?.recentActivity || [];
    const topPlans = dashboardData?.topPlans || [];
    const monthlyRevenue = dashboardData?.monthlyRevenue || dashboardData?.chartMonthlyRevenue || [];
    const monthlyCompanies = dashboardData?.monthlyCompanies || dashboardData?.chartMonthlyCompanies || [];
    const availableYears = (dashboardData?.availableYears && dashboardData.availableYears.length > 0)
      ? dashboardData.availableYears
      : Array.from({ length: 7 }, (_, i) => currentYear + 3 - i);

    const superAdminQuickActions = [
      {
        title: t('Manage Companies'),
        description: t('View, add, edit, and monitor all tenant companies across the platform'),
        icon: Building2,
        href: route('companies.index'),
        tag: t('Companies'),
        tagClass: 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/35',
        actionLabel: t('Manage'),
      },
      {
        title: t('Subscription Plans'),
        description: t('Configure pricing tiers, features, storage limits, and module access'),
        icon: CreditCard,
        href: route('plans.index'),
        tag: t('Pricing'),
        tagClass: 'bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/15 dark:text-violet-400 dark:ring-violet-500/35',
        actionLabel: t('Configure'),
      },
      {
        title: t('Plan Upgrade Requests'),
        description: t('Review and approve manual plan upgrade requests from store owners'),
        icon: CheckCircle2,
        href: route('plan-requests.index'),
        tag: t('Approval'),
        tagClass: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/35',
        actionLabel: t('Review'),
      },
      {
        title: t('Plan Orders & Invoices'),
        description: t('Track subscription purchases, payments, and billing transaction history'),
        icon: Banknote,
        href: route('plan-orders.index'),
        tag: t('Billing'),
        tagClass: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/35',
        actionLabel: t('View Orders'),
      },
      {
        title: t('Discount Coupons'),
        description: t('Create promotional discount vouchers and monitor promo campaigns'),
        icon: Tag,
        href: route('coupons.index'),
        tag: t('Coupons'),
        tagClass: 'bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-500/15 dark:text-orange-400 dark:ring-orange-500/35',
        actionLabel: t('Manage'),
      },
      {
        title: t('Referral Program'),
        description: t('Configure affiliate commissions, payout thresholds, and track referrers'),
        icon: Gift,
        href: route('referral.index'),
        tag: t('Affiliate'),
        tagClass: 'bg-pink-50 text-pink-700 ring-pink-600/20 dark:bg-pink-500/15 dark:text-pink-400 dark:ring-pink-500/35',
        actionLabel: t('Settings'),
      },
      {
        title: t('Landing Page CMS'),
        description: t('Customize public showcase sections, hero banners, and brand features'),
        icon: Globe,
        href: route('landing-page'),
        tag: t('Marketing'),
        tagClass: 'bg-cyan-50 text-cyan-700 ring-cyan-600/20 dark:bg-cyan-500/15 dark:text-cyan-400 dark:ring-cyan-500/35',
        actionLabel: t('Customize'),
      },
      {
        title: t('System Settings'),
        description: t('Configure currencies, email gateways, brand assets, and platform preferences'),
        icon: Settings,
        href: route('settings'),
        tag: t('System'),
        tagClass: 'bg-slate-100 text-slate-700 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
        actionLabel: t('Configure'),
      },
    ];

    return (
      <PageTemplate
        title={t('Dashboard')}
        description={t('System-wide statistics and platform overview')}
        url="/dashboard"
        actions={pageActions}
      >
        <div className="space-y-6">
          {/* Keyframe & Wave Animations */}
          <style>{`
            @keyframes waterWave {
              0%   { transform: translateX(0); }
              50%  { transform: translateX(-25%); }
              100% { transform: translateX(0); }
            }
            .animate-water-wave-1 { animation: waterWave 4s ease-in-out infinite; will-change: transform; }
            .animate-water-wave-2 { animation: waterWave 6s ease-in-out infinite reverse; will-change: transform; }
            .animate-water-wave-3 { animation: waterWave 8s ease-in-out infinite; will-change: transform; }
            @keyframes handWave {
              0%   { transform: rotate(0deg); }
              10%  { transform: rotate(18deg); }
              20%  { transform: rotate(-8deg); }
              30%  { transform: rotate(18deg); }
              40%  { transform: rotate(-4deg); }
              50%  { transform: rotate(12deg); }
              60%  { transform: rotate(0deg); }
              100% { transform: rotate(0deg); }
            }
            .animate-hand-wave { animation: handWave 2.2s ease-in-out infinite; transform-origin: 70% 70%; display: inline-block; }
          `}</style>

          {/* ── Greeting Banner ── */}
          <div
            className={`group relative overflow-hidden rounded-2xl bg-slate-800 dark:bg-slate-900 p-4 sm:p-5 xl:p-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between ${fadeUp(0)}`}
          >
            {/* flowing gradient orbs */}
            <span
              className="pointer-events-none absolute -top-10 -left-10 w-48 h-48 rounded-full bg-emerald-500/10 blur-2xl animate-pulse"
              style={{ animationDuration: '4s' }}
            />
            <span
              className="pointer-events-none absolute -bottom-10 right-0 w-56 h-56 rounded-full bg-blue-500/10 blur-2xl animate-pulse"
              style={{ animationDuration: '5s', animationDelay: '1.5s' }}
            />
            <span
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full bg-violet-500/5 blur-2xl animate-pulse"
              style={{ animationDuration: '6s', animationDelay: '0.8s' }}
            />

            {/* crisp glowing dots */}
            <span
              className="pointer-events-none absolute top-4 left-1/3 w-1.5 h-1.5 rounded-full bg-emerald-400/80 shadow-[0_0_6px_2px_rgba(52,211,153,0.6)] animate-ping"
              style={{ animationDuration: '3s' }}
            />
            <span
              className="pointer-events-none absolute bottom-4 left-1/4 w-1 h-1 rounded-full bg-blue-400/70 shadow-[0_0_4px_2px_rgba(96,165,250,0.5)] animate-ping"
              style={{ animationDuration: '4s', animationDelay: '1s' }}
            />
            <span
              className="pointer-events-none absolute top-3 right-1/4 w-1.5 h-1.5 rounded-full bg-violet-400/70 shadow-[0_0_6px_2px_rgba(167,139,250,0.5)] animate-ping"
              style={{ animationDuration: '3.5s', animationDelay: '0.5s' }}
            />
            <span
              className="pointer-events-none absolute bottom-3 right-1/3 w-1 h-1 rounded-full bg-emerald-300/80 shadow-[0_0_4px_2px_rgba(110,231,183,0.5)] animate-ping"
              style={{ animationDuration: '2.8s', animationDelay: '1.8s' }}
            />

            {/* water wave layers at bottom */}
            <div className="pointer-events-none absolute bottom-0 left-0 w-full overflow-hidden" style={{ height: '40px' }}>
              <div className="absolute bottom-0 left-0 w-[200%] animate-water-wave-1">
                <svg viewBox="0 0 2400 40" preserveAspectRatio="none" className="w-full h-[40px]">
                  <path fill="rgba(52,211,153,0.12)" d="M0,20 C150,38 350,0 600,20 C850,38 1050,0 1200,20 C1350,38 1550,0 1800,20 C2050,38 2250,0 2400,20 L2400,40 L0,40 Z" />
                </svg>
              </div>
              <div className="absolute bottom-0 left-0 w-[200%] animate-water-wave-2">
                <svg viewBox="0 0 2400 40" preserveAspectRatio="none" className="w-full h-[40px]">
                  <path fill="rgba(96,165,250,0.09)" d="M0,26 C200,10 400,38 600,22 C800,8 1000,36 1200,24 C1400,10 1600,38 1800,22 C2000,8 2200,36 2400,24 L2400,40 L0,40 Z" />
                </svg>
              </div>
              <div className="absolute bottom-0 left-0 w-[200%] animate-water-wave-3">
                <svg viewBox="0 0 2400 40" preserveAspectRatio="none" className="w-full h-[40px]">
                  <path fill="rgba(167,139,250,0.07)" d="M0,30 C300,14 500,38 700,28 C900,16 1100,38 1200,28 C1400,14 1600,38 1900,28 C2100,16 2300,38 2400,28 L2400,40 L0,40 Z" />
                </svg>
              </div>
            </div>

            <div className="group-hover:translate-x-1 sm:group-hover:translate-x-2 rtl:group-hover:-translate-x-1 sm:rtl:group-hover:-translate-x-2 transition-transform duration-300 min-w-0">
              <p className="text-slate-400 text-xs sm:text-sm mb-0.5 transition-colors duration-300">{greeting()},</p>
              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                <h2 className="text-white text-lg sm:text-xl md:text-2xl font-bold truncate group-hover:text-primary transition-colors duration-300">
                  {auth?.user?.name ?? t('Super Admin')}
                </h2>
                <span className="animate-hand-wave text-xl sm:text-2xl md:text-3xl select-none">👋</span>
              </div>
              <p className="text-slate-400 text-xs mt-1 transition-colors duration-300">
                {t("Here's what's happening across your platform today.")}
              </p>
              <div className="flex items-center gap-2.5 sm:gap-3 mt-2.5 sm:mt-3">
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="w-2 h-2 bg-primary/70 rounded-full animate-bounce" style={{ animationDelay: '0ms', animationDuration: '1.2s' }} />
                  <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '150ms', animationDuration: '1.2s' }} />
                  <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '300ms', animationDuration: '1.2s' }} />
                </div>
                <span className="text-primary font-semibold text-xs sm:text-sm group-hover:scale-105 transition-transform duration-200">
                  {(superMetrics.totalActivePlanCompanies ?? 0).toLocaleString()} {t('active plan companies')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0 justify-between xl:justify-end w-full xl:w-auto pt-3 xl:pt-0 border-t border-slate-700/50 xl:border-t-0">
              <div className="flex items-center gap-2 flex-1 sm:flex-initial">
                <div className="rounded-xl bg-white/10 px-3.5 sm:px-4 py-2 sm:py-2.5 text-center flex-1 sm:flex-none min-w-[70px] sm:min-w-[80px] hover:bg-white/15 hover:scale-105 transition-all duration-300">
                  <p className="text-white text-base sm:text-lg font-bold leading-tight">{superMetrics.totalCompanies ?? 0}</p>
                  <p className="text-slate-400 text-[10px] sm:text-[11px]">{t('Companies')}</p>
                </div>
                <div className="rounded-xl bg-white/10 px-3.5 sm:px-4 py-2 sm:py-2.5 text-center flex-1 sm:flex-none min-w-[70px] sm:min-w-[80px] hover:bg-white/15 hover:scale-105 transition-all duration-300">
                  <p className="text-emerald-400 text-base sm:text-lg font-bold leading-tight">{superMetrics.monthlyGrowth ?? 0}%</p>
                  <p className="text-slate-400 text-[10px] sm:text-[11px]">{t('Growth')}</p>
                </div>
              </div>
              <div className="w-px h-10 bg-white/10 hidden sm:block" />
              <div className="flex items-center justify-around sm:justify-start gap-1 sm:gap-2">
                {[
                  { icon: Tag, label: t('Coupons'), href: route('coupons.index'), color: 'text-rose-300 hover:text-rose-200', bg: 'hover:bg-rose-400/10' },
                  { icon: Gift, label: t('Referral'), href: route('referral.index'), color: 'text-violet-300 hover:text-violet-200', bg: 'hover:bg-violet-400/10' },
                  { icon: Settings, label: t('Settings'), href: route('settings'), color: 'text-slate-300 hover:text-slate-200', bg: 'hover:bg-white/10' },
                ].map(({ icon: Icon, label, href, color, bg }) => (
                  <Link
                    key={label}
                    href={href}
                    className={`flex flex-col items-center gap-1 rounded-xl px-2.5 sm:px-3 py-1.5 sm:py-2 transition-all duration-200 ${bg} group/qa`}
                  >
                    <Icon className={`h-4 sm:h-5 w-4 sm:w-5 transition-all duration-200 ${color} group-hover/qa:-translate-y-0.5`} />
                    <span className="text-slate-400 text-[10px] sm:text-xs group-hover/qa:text-slate-300 transition-colors duration-200">{label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* ── KPI Row ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5 sm:gap-4">
            {/* Total Revenue */}
            <Link href={route('plan-orders.index')} className={`group ${fadeUp(100)}`}>
              <Card className="h-full border border-emerald-300 dark:border-emerald-800 shadow-sm bg-emerald-50 dark:bg-emerald-950/40 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer">
                <CardContent className="relative overflow-hidden p-4 sm:p-5">
                  <div className="flex items-start justify-between mb-3 sm:mb-4">
                    <div className="rounded-xl bg-emerald-100 dark:bg-emerald-900/60 p-2 sm:p-2.5">
                      <Banknote className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-emerald-300 group-hover:text-emerald-600 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:-scale-x-100 transition-all duration-200" />
                  </div>
                  <p className="text-emerald-700 dark:text-emerald-400 text-xs mb-1 truncate">{t('Total Revenue')}</p>
                  <p className="text-emerald-900 dark:text-emerald-100 text-xl sm:text-2xl font-bold tracking-tight font-mono truncate" title={formatCurrency(superMetrics.totalRevenue || 0)}>
                    {formatCurrency(superMetrics.totalRevenue || 0)}
                  </p>
                  <p className="text-emerald-600 dark:text-emerald-500 text-[11px] mt-1.5 truncate">{t('from approved orders')}</p>
                </CardContent>
              </Card>
            </Link>

            {/* Total Companies */}
            <Link href={route('companies.index')} className={`group ${fadeUp(150)}`}>
              <Card className="h-full border border-blue-200 dark:border-blue-900/50 shadow-sm bg-blue-50 dark:bg-blue-950/30 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer">
                <CardContent className="relative overflow-hidden p-4 sm:p-5">
                  <div className="flex items-start justify-between mb-3 sm:mb-4">
                    <div className="rounded-xl bg-blue-100 dark:bg-blue-900/50 p-2 sm:p-2.5">
                      <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-blue-200 group-hover:text-blue-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:-scale-x-100 transition-all duration-200" />
                  </div>
                  <p className="text-blue-700 dark:text-blue-400 text-xs mb-1 truncate">{t('Total Companies')}</p>
                  <p className="text-blue-900 dark:text-blue-100 text-xl sm:text-2xl font-bold tracking-tight truncate">
                    {(superMetrics.totalCompanies || 0).toLocaleString()}
                  </p>
                  <p className="text-emerald-600 text-[11px] mt-1.5 flex items-center gap-0.5 truncate">
                    <TrendingUp className="h-3 w-3 shrink-0" /> {superMetrics.monthlyGrowth || 0}% {t('this month')}
                  </p>
                </CardContent>
              </Card>
            </Link>

            {/* Total Stores */}
            <div className={`group ${fadeUp(200)}`}>
              <Card className="h-full border border-indigo-200 dark:border-indigo-900/50 shadow-sm bg-indigo-50 dark:bg-indigo-950/30 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
                <CardContent className="relative overflow-hidden p-4 sm:p-5">
                  <div className="flex items-start justify-between mb-3 sm:mb-4">
                    <div className="rounded-xl bg-indigo-100 dark:bg-indigo-900/50 p-2 sm:p-2.5">
                      <Store className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-indigo-200 group-hover:text-indigo-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:-scale-x-100 transition-all duration-200" />
                  </div>
                  <p className="text-indigo-700 dark:text-indigo-400 text-xs mb-1 truncate">{t('Total Stores')}</p>
                  <p className="text-indigo-900 dark:text-indigo-100 text-xl sm:text-2xl font-bold tracking-tight truncate">
                    {(superMetrics.totalStores || 0).toLocaleString()}
                  </p>
                  <p className="text-indigo-500 dark:text-indigo-400 text-[11px] mt-1.5 truncate">
                    {(superMetrics.activeStores || 0).toLocaleString()} {t('active stores')}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Active Plans */}
            <Link href={route('plans.index')} className={`group ${fadeUp(250)}`}>
              <Card className="h-full border border-violet-200 dark:border-violet-900/50 shadow-sm bg-violet-50 dark:bg-violet-950/30 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer">
                <CardContent className="relative overflow-hidden p-4 sm:p-5">
                  <div className="flex items-start justify-between mb-3 sm:mb-4">
                    <div className="rounded-xl bg-violet-100 dark:bg-violet-900/50 p-2 sm:p-2.5">
                      <CreditCard className="h-4 w-4 sm:h-5 sm:w-5 text-violet-600 dark:text-violet-400" />
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-violet-200 group-hover:text-violet-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:-scale-x-100 transition-all duration-200" />
                  </div>
                  <p className="text-violet-700 dark:text-violet-400 text-xs mb-1 truncate">{t('Active Plans')}</p>
                  <p className="text-violet-900 dark:text-violet-100 text-xl sm:text-2xl font-bold tracking-tight truncate">
                    {(superMetrics.activePlans || 0).toLocaleString()}
                  </p>
                  <p className="text-violet-500 dark:text-violet-400 text-[11px] mt-1.5 truncate">{t('subscription plans')}</p>
                </CardContent>
              </Card>
            </Link>

            {/* Pending Requests */}
            <Link href={route('plan-requests.index')} className={`group ${fadeUp(300)}`}>
              <Card
                className={`h-full border shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer ${
                  (superMetrics.pendingRequests || 0) > 0
                    ? 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900'
                }`}
              >
                <CardContent className="relative overflow-hidden p-4 sm:p-5">
                  <div className="flex items-start justify-between mb-3 sm:mb-4 gap-2">
                    <div
                      className={`rounded-xl p-2 sm:p-2.5 shrink-0 ${
                        (superMetrics.pendingRequests || 0) > 0 ? 'bg-amber-100 dark:bg-amber-900/50' : 'bg-muted'
                      }`}
                    >
                      <AlertCircle
                        className={`h-4 w-4 sm:h-5 sm:w-5 ${
                          (superMetrics.pendingRequests || 0) > 0 ? 'text-amber-600 dark:text-amber-400 animate-pulse' : 'text-muted-foreground'
                        }`}
                      />
                    </div>
                    {(superMetrics.pendingRequests || 0) > 0 && (
                      <BadgeUI className="bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/35 animate-bounce whitespace-nowrap shrink-0">
                        {t('Action needed')}
                      </BadgeUI>
                    )}
                  </div>
                  <p className="text-amber-700 dark:text-amber-400 text-xs mb-1 truncate">{t('Pending Requests')}</p>
                  <p
                    className={`text-xl sm:text-2xl font-bold tracking-tight truncate ${
                      (superMetrics.pendingRequests || 0) > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {(superMetrics.pendingRequests || 0).toLocaleString()}
                  </p>
                  <p className="text-amber-500 dark:text-amber-500 text-[11px] mt-1.5 truncate">{t('awaiting approval')}</p>
                </CardContent>
              </Card>
            </Link>
          </div>

          {/* ── Main Content: System Activity & Subscription Plans Performance ── */}
          <div className={`grid grid-cols-1 gap-4 xl:grid-cols-5 ${fadeUp(300)}`}>
            {/* Recent Companies */}
            <Card className="xl:col-span-3 border border-blue-100 dark:border-blue-900/40 shadow-sm dark:bg-slate-900 overflow-hidden">
              <CardHeader className="pb-3 pt-5 px-5 border-b">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-base font-semibold">{t('Recent Companies')}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">{t('Recently registered companies across your platform')}</p>
                  </div>
                  <Link
                    href={route('companies.index')}
                    className="flex items-center gap-1 text-xs text-primary font-medium shrink-0 hover:gap-1.5 transition-all duration-150"
                  >
                    {t('View all')} <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="!p-0">
                {recentCompanies && recentCompanies.length > 0 ? (
                  <div className="divide-y divide-border dark:divide-slate-800">
                    {recentCompanies.map((company: any, i: number) => {
                      const displayName = company.name || company.company || t('Company');
                      const subtitle = company.email || '';
                      const initials = (displayName.charAt(0) || 'C').toUpperCase();
                      const avatarSrc = company.avatar ? getImageUrl(company.avatar) : getImageUrl('/storage/media/avatars/avatar.png');
                      const defaultAvatar = getImageUrl('/storage/media/avatars/avatar.png');
                      const planName = company.plan_name || company.plan?.name || t('Free');
                      const status = (company.status || (company.is_enable_login ? 'active' : 'inactive')).toLowerCase();
                      const formattedDate = (typeof window !== 'undefined' && (window as any).appSettings?.formatDateTimeSimple)
                        ? (window as any).appSettings.formatDateTimeSimple(company.raw_created_at || company.created_at, false) || company.created_at
                        : (company.created_at || company.date || '');

                      return (
                        <div
                          key={company.id || i}
                          className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-muted/50 dark:hover:bg-slate-800/60 transition-colors duration-150 group/row"
                          style={{ animationDelay: `${i * 60}ms` }}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar className="h-9 w-9 shrink-0 border border-zinc-200 dark:border-zinc-800 group-hover/row:scale-105 transition-transform duration-150">
                              <AvatarImage
                                src={avatarSrc}
                                alt={displayName}
                                className="object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  if (target.src !== defaultAvatar) {
                                    target.src = defaultAvatar;
                                  }
                                }}
                              />
                              <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                                {initials}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <Link
                                href={route('companies.index')}
                                className="text-sm font-semibold truncate leading-tight hover:text-primary transition-colors block"
                              >
                                {displayName}
                              </Link>
                              <p className="text-xs text-muted-foreground truncate mt-0.5">{subtitle}</p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end rtl:items-start gap-1.5 shrink-0 text-end rtl:text-start">
                            <div className="flex items-center gap-1.5 flex-wrap justify-end rtl:justify-start">
                              <BadgeUI className={`capitalize ${getPlanBadgeClass(planName)}`}>
                                {planName}
                              </BadgeUI>
                              <BadgeUI
                                className={
                                  status === 'active'
                                    ? 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-500/15 dark:text-green-400 dark:ring-green-500/35'
                                    : 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/15 dark:text-red-400 dark:ring-red-500/35'
                                }
                              >
                                {status === 'active' ? t('Active') : t('Inactive')}
                              </BadgeUI>
                            </div>
                            {formattedDate && <span className="text-[11px] text-muted-foreground whitespace-nowrap">{formattedDate}</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-44 gap-3">
                    <div className="rounded-full bg-muted p-4">
                      <Building2 className="h-6 w-6 text-muted-foreground/50" />
                    </div>
                    <p className="text-sm text-muted-foreground">{t('No companies registered yet')}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Subscription Plans Performance */}
            <Card className="xl:col-span-2 border border-violet-100 dark:border-violet-900/40 shadow-sm dark:bg-slate-900 overflow-hidden">
              <CardHeader className="pb-3 pt-5 px-5 border-b">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-base font-semibold">{t('Subscription Plans Performance')}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">{t('By revenue generated')}</p>
                  </div>
                  <Link
                    href={route('plans.index')}
                    className="flex items-center gap-1 text-xs text-primary font-medium shrink-0 hover:gap-1.5 transition-all duration-150"
                  >
                    {t('View all')} <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="!p-0">
                {topPlans && topPlans.length > 0 ? (
                  <div>
                    {(() => {
                      const maxRevenue = Math.max(...topPlans.map((p: any) => Number(p.revenue) || 0), 1);
                      return topPlans.map((plan: any, index: number) => {
                        const barPct = maxRevenue > 0 ? Math.round(((Number(plan.revenue) || 0) / maxRevenue) * 100) : 0;
                        return (
                          <div
                            key={plan.id || plan.name || index}
                            className="flex items-center gap-3 px-5 py-4 hover:bg-muted/50 dark:hover:bg-slate-800/60 transition-colors duration-150 group/plan"
                          >
                            <UserInitials name={`${index + 1}`} />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1.5">
                                <p className="text-sm font-semibold truncate">{plan.name}</p>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-muted dark:bg-slate-700 overflow-hidden">
                                <div
                                  className="h-1.5 rounded-full bg-primary transition-all duration-1000 ease-out"
                                  style={{ width: mounted ? `${barPct}%` : '0%' }}
                                />
                              </div>
                              <p className="text-[11px] text-muted-foreground mt-1">
                                {plan.subscribers || plan.orders || 0} {t('subscribers')}
                              </p>
                            </div>
                            <div className="text-end shrink-0">
                              <p className="text-sm font-bold font-mono">{formatCurrency(plan.revenue || 0)}</p>
                              <p className="text-[11px] text-muted-foreground">{t('revenue')}</p>
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-40 gap-3">
                    <div className="rounded-full bg-muted p-4 animate-pulse">
                      <CreditCard className="h-6 w-6 text-muted-foreground/50" />
                    </div>
                    <p className="text-sm text-muted-foreground">{t('No subscription data available')}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* ── Monthly Companies Chart ── */}
          <div className={fadeUp(375)}>
            <Card className="border border-border shadow-sm dark:bg-slate-900 overflow-hidden">
              <CardHeader className="pb-3 pt-5 px-5 border-b">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <CardTitle className="text-base font-semibold">{t('New Companies Registered')}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">{t('Platform growth over time')} — {saasCompaniesYear}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <BadgeUI className="bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/35">
                      {(monthlyCompanies || []).reduce((s: number, m: any) => s + (m.count || 0), 0)} {t('Companies')}
                    </BadgeUI>
                    <Select value={String(saasCompaniesYear)} onValueChange={(v) => handleSaasCompaniesYearChange(Number(v))}>
                      <SelectTrigger className="h-7 w-24 text-xs focus:ring-0 focus:ring-offset-0">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {availableYears.map((yr) => (
                          <SelectItem key={yr} value={String(yr)} className="text-xs">
                            {yr}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 !pt-5">
                {monthlyCompanies && monthlyCompanies.length > 0 ? (
                  <div dir="ltr" className="w-full">
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart
                        data={monthlyCompanies}
                        margin={{ top: 16, right: isRtl ? 16 : 8, left: isRtl ? 8 : 0, bottom: 0 }}
                        accessibilityLayer={false}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.12} vertical={false} />
                        <XAxis
                          dataKey="short"
                          reversed={isRtl}
                          tick={{ fontSize: 11, fill: 'currentColor' }}
                          className="text-muted-foreground"
                          axisLine={{ stroke: 'currentColor', strokeOpacity: 0.15 }}
                          tickLine={false}
                        />
                        <YAxis
                          orientation={isRtl ? 'right' : 'left'}
                          tick={{ fontSize: 11, fill: 'currentColor' }}
                          className="text-muted-foreground"
                          axisLine={{ stroke: 'currentColor', strokeOpacity: 0.15 }}
                          tickLine={false}
                          allowDecimals={false}
                          width={34}
                        />
                        <Tooltip
                          content={<SuperAdminCompaniesTooltip primaryColor={primaryColor} year={saasCompaniesYear} isRtl={isRtl} t={t} />}
                          cursor={{ fill: primaryColor, opacity: 0.08, rx: 6 }}
                          offset={12}
                        />
                        <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={30} isAnimationActive={false}>
                          <LabelList
                            dataKey="count"
                            position="top"
                            style={{ fontSize: 11, fill: primaryColor, fontWeight: 600 }}
                            formatter={(v: number) => (v > 0 ? v : '')}
                          />
                          {(monthlyCompanies || []).map((_, i) => (
                            <Cell key={i} fill={primaryColor} fillOpacity={0.7} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-40 gap-3">
                    <div className="rounded-full bg-muted p-4 animate-pulse">
                      <Building2 className="h-6 w-6 text-muted-foreground/50" />
                    </div>
                    <p className="text-sm text-muted-foreground">{t('No company data available')}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* ── Monthly Revenue Chart ── */}
          <div className={fadeUp(350)}>
            <Card className="border border-border shadow-sm dark:bg-slate-900 overflow-hidden">
              <CardHeader className="pb-3 pt-5 px-5 border-b">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <CardTitle className="text-base font-semibold">{t('Monthly Revenue')}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">{t('Approved plan orders')} — {saasRevenueYear}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/35 font-mono text-xs font-semibold">
                      {formatCurrency((monthlyRevenue || []).reduce((s: number, m: any) => s + (m.revenue || 0), 0))}
                    </BadgeUI>
                    <Select value={String(saasRevenueYear)} onValueChange={(v) => handleSaasRevenueYearChange(Number(v))}>
                      <SelectTrigger className="h-7 w-24 text-xs focus:ring-0 focus:ring-offset-0">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {availableYears.map((yr) => (
                          <SelectItem key={yr} value={String(yr)} className="text-xs">
                            {yr}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 !pt-5">
                {monthlyRevenue && monthlyRevenue.length > 0 ? (
                  <div dir="ltr" className="w-full">
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart
                        data={monthlyRevenue}
                        margin={{ top: 4, right: isRtl ? 20 : 8, left: isRtl ? 8 : 0, bottom: 0 }}
                        accessibilityLayer={false}
                      >
                        <defs>
                          <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={primaryColor} stopOpacity={0.2} />
                            <stop offset="95%" stopColor={primaryColor} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.12} vertical={false} />
                        <XAxis
                          dataKey="short"
                          reversed={isRtl}
                          tick={{ fontSize: 11, fill: 'currentColor' }}
                          className="text-muted-foreground"
                          axisLine={{ stroke: 'currentColor', strokeOpacity: 0.15 }}
                          tickLine={false}
                        />
                        <YAxis
                          orientation={isRtl ? 'right' : 'left'}
                          tick={{ fontSize: 11, fill: 'currentColor' }}
                          className="text-muted-foreground"
                          axisLine={{ stroke: 'currentColor', strokeOpacity: 0.15 }}
                          tickLine={false}
                          tickFormatter={formatCompactCurrency}
                          width={isRtl ? 54 : 46}
                        />
                        <Tooltip
                          content={<SuperAdminRevenueTooltip primaryColor={primaryColor} year={saasRevenueYear} isRtl={isRtl} t={t} />}
                          cursor={{ stroke: primaryColor, strokeDasharray: '3 3', strokeWidth: 1.5, strokeOpacity: 0.4 }}
                          offset={12}
                        />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke={primaryColor}
                          strokeWidth={2}
                          fill="url(#revenueGrad)"
                          dot={{ r: 3, fill: primaryColor, strokeWidth: 0 }}
                          activeDot={{ r: 5, fill: primaryColor, strokeWidth: 0 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-40 gap-3">
                    <div className="rounded-full bg-muted p-4 animate-pulse">
                      <DollarSign className="h-6 w-6 text-muted-foreground/50" />
                    </div>
                    <p className="text-sm text-muted-foreground">{t('No revenue data available')}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* ── Quick Actions ── */}
          <div className={fadeUp(400)}>
            <Card className="w-full border border-border shadow-sm dark:bg-slate-900 overflow-hidden">
              <CardHeader className="pb-3 pt-5 px-5 sm:px-6 border-b flex flex-row items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${primaryColor}18`, color: primaryColor }}
                  >
                    <Zap className="h-4 w-4" style={{ color: primaryColor }} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <CardTitle className="text-base sm:text-lg font-semibold">
                        {t('Quick Actions')}
                      </CardTitle>
                      <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/35 font-medium">
                        {t('Fast Access')}
                      </BadgeUI>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {t('Frequently used administrative workflows and platform management shortcuts')}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {superAdminQuickActions.map((action, idx) => {
                    const ActionIcon = action.icon;
                    return (
                      <Link
                        key={idx}
                        href={action.href}
                        className="group relative flex flex-col justify-between p-4 rounded-xl border border-border/70 bg-card hover:bg-accent/40 dark:bg-slate-900/60 dark:hover:bg-slate-800/80 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 overflow-hidden"
                      >
                        {/* Top Bar with Icon & Tag */}
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110"
                            style={{
                              backgroundColor: `${primaryColor}15`,
                              color: primaryColor,
                            }}
                          >
                            <ActionIcon className="h-5 w-5" style={{ color: primaryColor }} />
                          </div>
                          <BadgeUI className={action.tagClass}>
                            {action.tag}
                          </BadgeUI>
                        </div>

                        {/* Title & Description */}
                        <div className="space-y-1 mb-3">
                          <h4 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                            {action.title}
                          </h4>
                          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                            {action.description}
                          </p>
                        </div>

                        {/* Action Link Footer */}
                        <div className="pt-2 border-t border-border/50 flex items-center justify-between text-xs font-semibold text-primary">
                          <span>{action.actionLabel}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </PageTemplate>
    );
  }

  // ==========================================
  // COMPANY / STORE DASHBOARD
  // ==========================================
  if (!currentStore) {
    return (
      <PageTemplate title={t('Dashboard')} description={t('Please select a store to view dashboard')} url="/dashboard">
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="rounded-full bg-primary/10 p-4 mb-3">
            <Store className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-lg font-bold">{t('No Store Selected')}</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm">
            {t('You must create or select an active store to view your store analytics and operations.')}
          </p>
          <Button asChild className="mt-4">
            <Link href={route('stores.create')}>{t('Create Store')}</Link>
          </Button>
        </div>
      </PageTemplate>
    );
  }

  const metrics = dashboardData?.metrics || {
    orders: 0,
    products: 0,
    customers: 0,
    revenue: 0,
    thisMonthRevenue: 0,
    revenueGrowth: 0,
    thisMonthOrders: 0,
    orderGrowth: 0,
  };
  const recentOrders = dashboardData?.recentOrders || [];
  const topProducts = dashboardData?.topProducts || [];
  const monthlyRevenue = dashboardData?.monthlyRevenue || [];
  const orderStatusDistribution = dashboardData?.orderStatusDistribution || [];
  const availableYears = dashboardData?.availableYears || [currentYear];
  const salesPerformance = dashboardData?.salesPerformance || {
    rate: 80,
    completedOrders: metrics.orders || 0,
    totalOrders: metrics.orders || 0,
    fulfillmentRate: 80,
    monthlyRevenue: metrics.thisMonthRevenue || metrics.revenue || 0,
    revenueGrowth: metrics.revenueGrowth || 0,
    orderGrowth: metrics.orderGrowth || 0,
  };

  const fulfillmentInfo = useMemo(() => {
    const rate = salesPerformance?.rate ?? 0;
    if (rate >= 80) {
      return {
        statusBadge: t('On Track'),
        statusBadgeClass: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400',
        message: t('Outstanding! Store order fulfillment is operating at peak performance.'),
        icon: Flame,
      };
    }
    if (rate >= 60) {
      return {
        statusBadge: t('On Track'),
        statusBadgeClass: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400',
        message: t('Your store order fulfillment is running strong and on track!'),
        icon: Flame,
      };
    }
    if (rate >= 40) {
      return {
        statusBadge: t('In Progress'),
        statusBadgeClass: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-400',
        message: t('Order processing is steady. Ship pending orders to boost delivery rate.'),
        icon: CheckCircle2,
      };
    }
    if (rate > 0) {
      return {
        statusBadge: t('In Progress'),
        statusBadgeClass: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-400',
        message: t('Order fulfillment is in progress. Complete open orders to improve fulfillment.'),
        icon: Activity,
      };
    }
    return {
      statusBadge: t('Pending'),
      statusBadgeClass: 'bg-slate-50 text-slate-700 ring-slate-600/20 dark:bg-slate-800 dark:text-slate-300',
      message: t('No fulfilled orders yet. Ready to fulfill incoming customer orders!'),
      icon: Sparkles,
    };
  }, [salesPerformance?.rate, t]);

  const getDispatchHealthBadgeClass = (score: number) => {
    if (score >= 90) {
      return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400';
    }
    if (score >= 75) {
      return 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/40 dark:text-blue-400';
    }
    if (score >= 50) {
      return 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-400';
    }
    return 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/40 dark:text-rose-400';
  };

  const safeRoute = (name: string, param?: any) => {
    try {
      if (typeof route === 'function') {
        return param !== undefined ? route(name, param) : route(name);
      }
    } catch {
      // Fallback
    }
    return '#';
  };

  const quickActions = useMemo(() => {
    return [
      {
        title: t('Add Product'),
        description: t('Create and publish a new product to your catalog'),
        icon: PackagePlus,
        href: safeRoute('products.create'),
        tag: t('Catalog'),
        tagClass: 'bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-950/40 dark:text-violet-400',
      },
      {
        title: t('Manage Orders'),
        description: t('View, process and fulfill customer orders'),
        icon: ShoppingBag,
        href: safeRoute('orders.index'),
        tag: t('Orders'),
        tagClass: 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/40 dark:text-blue-400',
      },
      {
        title: t('POS Terminal'),
        description: t('Launch in-person point of sale register & checkout'),
        icon: Calculator,
        href: safeRoute('pos.index'),
        tag: t('Retail'),
        tagClass: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400',
      },
      {
        title: t('Create Coupon'),
        description: t('Configure discount vouchers, codes and deals'),
        icon: Percent,
        href: safeRoute('coupon-system.create'),
        tag: t('Coupons'),
        tagClass: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/40 dark:text-rose-400',
      },
      {
        title: t('Shipping Rates'),
        description: t('Manage shipping zones, delivery methods & rates'),
        icon: Truck,
        href: safeRoute('shipping.index'),
        tag: t('Shipping'),
        tagClass: 'bg-cyan-50 text-cyan-700 ring-cyan-600/20 dark:bg-cyan-950/40 dark:text-cyan-400',
      },
      {
        title: t('Customer Base'),
        description: t('Review shopper directory, profiles and purchase stats'),
        icon: Users,
        href: safeRoute('customers.index'),
        tag: t('Customers'),
        tagClass: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-400',
      },
      {
        title: t('Store Settings'),
        description: t('Configure domain, store branding and preferences'),
        icon: Settings,
        href: currentStore?.id ? safeRoute('stores.settings', currentStore.id) : safeRoute('stores.index'),
        tag: t('Store'),
        tagClass: 'bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-800 dark:text-slate-300',
      },
      {
        title: t('Sales Analytics'),
        description: t('In-depth revenue trends, sales stats and insights'),
        icon: BarChart3,
        href: safeRoute('analytics.index'),
        tag: t('Analytics'),
        tagClass: 'bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-950/40 dark:text-purple-400',
      },
    ];
  }, [currentStore?.id, t]);

  const salesByCategory = dashboardData?.salesByCategory || [];
  const totalCategoryRevenue =
    dashboardData?.totalCategoryRevenue ?? salesByCategory.reduce((sum, c) => sum + (c.revenue || 0), 0);
  const selectedMonthObj = monthsList.find((m) => m.value === String(categoryMonth));

  const dispatchHealth = dashboardData?.dispatchHealth || {
    score: 96,
    onTimeRate: 96.4,
    awaitingDispatch: 5,
    avgDispatchTime: '18 hrs',
    trackedRate: 98.2,
    totalDispatched: 375,
    status: 'Excellent',
    message: 'Dispatch operations are operating at peak health with zero critical delays.',
    targetWindow: '24-48 hrs',
    benchmarkDiff: '6 hrs faster than average',
  };

  const maxProductSold = topProducts.length > 0 ? Math.max(...topProducts.map((p) => p.sold || 0)) : 1;
  const storeLink = currentStore?.visit_store_url || currentStore?.store_url || storeUrl;

  return (
    <PageTemplate
      title={t('Dashboard')}
      description={t('Store dashboard and performance analytics')}
      url="/dashboard"
      actions={pageActions}
    >
      <div className="space-y-6">
        {/* Keyframe & Wave Animations */}
        <style>{`
          @keyframes waterWave {
            0%   { transform: translateX(0); }
            50%  { transform: translateX(-25%); }
            100% { transform: translateX(0); }
          }
          .animate-water-wave-1 { animation: waterWave 4s ease-in-out infinite; will-change: transform; }
          .animate-water-wave-2 { animation: waterWave 6s ease-in-out infinite reverse; will-change: transform; }
          .animate-water-wave-3 { animation: waterWave 8s ease-in-out infinite; will-change: transform; }
          @keyframes handWave {
            0%   { transform: rotate(0deg); }
            10%  { transform: rotate(18deg); }
            20%  { transform: rotate(-8deg); }
            30%  { transform: rotate(18deg); }
            40%  { transform: rotate(-4deg); }
            50%  { transform: rotate(12deg); }
            60%  { transform: rotate(0deg); }
            100% { transform: rotate(0deg); }
          }
          .animate-hand-wave { animation: handWave 2.2s ease-in-out infinite; transform-origin: 70% 70%; display: inline-block; }
          @keyframes qrScannerLine {
            0% {
              top: 2px;
              opacity: 0.8;
            }
            50% {
              top: calc(100% - 4px);
              opacity: 1;
            }
            100% {
              top: 2px;
              opacity: 0.8;
            }
          }
          .animate-qr-scanner {
            animation: qrScannerLine 2.8s ease-in-out infinite;
          }
        `}</style>

        {/* ── E-COMMERCE HERO GREETING BANNER ── */}
        <div
          className={`group relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-6 xl:p-7 flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between shadow-xl ${fadeUp(0)}`}
        >
          {/* Ambient Gradient Orbs */}
          <span
            className="pointer-events-none absolute -top-12 -left-12 w-56 h-56 rounded-full bg-emerald-500/15 blur-3xl animate-pulse"
            style={{ animationDuration: '4s' }}
          />
          <span
            className="pointer-events-none absolute -bottom-12 right-0 w-64 h-64 rounded-full bg-blue-500/15 blur-3xl animate-pulse"
            style={{ animationDuration: '5s', animationDelay: '1.5s' }}
          />
          <span
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-violet-500/10 blur-3xl animate-pulse"
            style={{ animationDuration: '6s', animationDelay: '0.8s' }}
          />

          {/* Crisp Glowing Accent Dots */}
          <span
            className="pointer-events-none absolute top-4 left-1/3 w-1.5 h-1.5 rounded-full bg-emerald-400/90 shadow-[0_0_8px_2px_rgba(52,211,153,0.8)] animate-ping"
            style={{ animationDuration: '3s' }}
          />
          <span
            className="pointer-events-none absolute bottom-4 left-1/4 w-1 h-1 rounded-full bg-blue-400/80 shadow-[0_0_6px_2px_rgba(96,165,250,0.7)] animate-ping"
            style={{ animationDuration: '4s', animationDelay: '1s' }}
          />

          {/* Layered Water Waves */}
          <div className="pointer-events-none absolute bottom-0 left-0 w-full overflow-hidden" style={{ height: '42px' }}>
            <div className="absolute bottom-0 left-0 w-[200%] animate-water-wave-1">
              <svg viewBox="0 0 2400 40" preserveAspectRatio="none" className="w-full h-[40px]">
                <path fill="rgba(52,211,153,0.12)" d="M0,20 C150,38 350,0 600,20 C850,38 1050,0 1200,20 C1350,38 1550,0 1800,20 C2050,38 2250,0 2400,20 L2400,40 L0,40 Z" />
              </svg>
            </div>
            <div className="absolute bottom-0 left-0 w-[200%] animate-water-wave-2">
              <svg viewBox="0 0 2400 40" preserveAspectRatio="none" className="w-full h-[40px]">
                <path fill="rgba(96,165,250,0.09)" d="M0,26 C200,10 400,38 600,22 C800,8 1000,36 1200,24 C1400,10 1600,38 1800,22 C2000,8 2200,36 2400,24 L2400,40 L0,40 Z" />
              </svg>
            </div>
            <div className="absolute bottom-0 left-0 w-[200%] animate-water-wave-3">
              <svg viewBox="0 0 2400 40" preserveAspectRatio="none" className="w-full h-[40px]">
                <path fill="rgba(167,139,250,0.07)" d="M0,30 C300,14 500,38 700,28 C900,16 1100,38 1200,28 C1400,14 1600,38 1900,28 C2100,16 2300,38 2400,28 L2400,40 L0,40 Z" />
              </svg>
            </div>
          </div>

          {/* Left Greeting Content */}
          <div className="relative z-10 min-w-0">
            <p className="text-slate-400 text-xs sm:text-sm mb-1">{greeting()},</p>
            <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
              <h2 className="text-white text-xl sm:text-2xl xl:text-3xl font-extrabold tracking-tight truncate">
                {currentStore.name}
              </h2>
              <span className="animate-hand-wave text-2xl select-none">👋</span>
            </div>
            <div className="text-slate-400 text-xs sm:text-sm mt-1.5 flex items-center gap-2 flex-wrap">
              <span>{t("Here's how your store is performing today.")}</span>
              <BadgeUI className="bg-emerald-500/20 text-emerald-300 ring-emerald-500/30 gap-1.5 py-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {t('Live Store')}
              </BadgeUI>
            </div>
          </div>

          {/* Right Store Action Icon (Direct redirect to store) */}
          {storeLink && (
            <div className="relative z-10 flex items-center gap-2">
              <a
                href={storeLink}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-center w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white hover:text-emerald-300 shadow-md backdrop-blur-md transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                title={t('Visit Store')}
                aria-label={t('Visit Store')}
              >
                <Store className="h-5 w-5 text-emerald-400 group-hover:text-emerald-300 transition-transform duration-200 group-hover:scale-110" />
              </a>
            </div>
          )}
        </div>

        {/* ── KPI Stat Cards (4 Clean Themed Cards Matching HRM Reference) ── */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Total Revenue */}
          <div className={`group col-span-1 ${fadeUp(100)}`}>
            <Card className="h-full border border-emerald-200 dark:border-emerald-900/50 shadow-sm bg-emerald-50 dark:bg-emerald-950/30 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer">
              <CardContent className="relative overflow-hidden p-4 sm:p-5 xl:px-3.5 xl:py-4 2xl:p-5">
                <div className="flex items-start justify-between mb-4 xl:mb-3 2xl:mb-4">
                  <div className="rounded-xl bg-emerald-100 dark:bg-emerald-900/60 p-2.5 xl:p-2 2xl:p-2.5">
                    <DollarSign className="h-5 w-5 xl:h-4.5 xl:w-4.5 2xl:h-5 2xl:w-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  {permissions.includes('view-analytics') ? (
                    <Link href={route('analytics.index')} title={t('View Analytics')}>
                      <ArrowUpRight className="h-4 w-4 text-emerald-300 group-hover:text-emerald-600 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all duration-200" />
                    </Link>
                  ) : (
                    <ArrowUpRight className="h-4 w-4 text-emerald-300/60" />
                  )}
                </div>
                <p className="text-emerald-700 dark:text-emerald-400 text-xs mb-1 truncate font-medium">{t('Total Revenue')}</p>
                <p className="text-emerald-900 dark:text-emerald-100 text-xl sm:text-2xl xl:text-lg 2xl:text-2xl font-bold tracking-tight break-words">
                  {formatCurrency(metrics.revenue || 0)}
                </p>
                <p className="text-emerald-600 dark:text-emerald-500 text-[11px] mt-1.5 flex items-center gap-1 truncate font-medium">
                  <TrendingUp className="h-3 w-3 shrink-0" />
                  <span>
                    {(metrics.revenueGrowth || 0) >= 0 ? '+' : ''}{metrics.revenueGrowth || 0}% {t('vs last month')}
                  </span>
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Total Orders */}
          <Link href={route('orders.index')} className={`group col-span-1 ${fadeUp(150)}`}>
            <Card className="h-full border border-blue-200 dark:border-blue-900/50 shadow-sm bg-blue-50 dark:bg-blue-950/30 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer">
              <CardContent className="relative overflow-hidden p-4 sm:p-5 xl:px-3.5 xl:py-4 2xl:p-5">
                <div className="flex items-start justify-between mb-4 xl:mb-3 2xl:mb-4">
                  <div className="rounded-xl bg-blue-100 dark:bg-blue-900/50 p-2.5 xl:p-2 2xl:p-2.5">
                    <ShoppingCart className="h-5 w-5 xl:h-4.5 xl:w-4.5 2xl:h-5 2xl:w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-blue-300 group-hover:text-blue-600 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all duration-200" />
                </div>
                <p className="text-blue-700 dark:text-blue-400 text-xs mb-1 truncate font-medium">{t('Total Orders')}</p>
                <p className="text-blue-900 dark:text-blue-100 text-xl sm:text-2xl xl:text-lg 2xl:text-2xl font-bold tracking-tight break-words">
                  {(metrics.orders || 0).toLocaleString()}
                </p>
                <p className="text-blue-600 dark:text-blue-500 text-[11px] mt-1.5 flex items-center gap-1 truncate font-medium">
                  <TrendingUp className="h-3 w-3 shrink-0" />
                  <span>
                    {(metrics.thisMonthOrders || 0).toLocaleString()} {t('orders this month')}
                  </span>
                </p>
              </CardContent>
            </Card>
          </Link>

          {/* Active Products */}
          <Link href={route('products.index')} className={`group col-span-1 ${fadeUp(200)}`}>
            <Card className="h-full border border-violet-200 dark:border-violet-900/50 shadow-sm bg-violet-50 dark:bg-violet-950/30 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer">
              <CardContent className="relative overflow-hidden p-4 sm:p-5 xl:px-3.5 xl:py-4 2xl:p-5">
                <div className="flex items-start justify-between mb-4 xl:mb-3 2xl:mb-4">
                  <div className="rounded-xl bg-violet-100 dark:bg-violet-900/50 p-2.5 xl:p-2 2xl:p-2.5">
                    <Package className="h-5 w-5 xl:h-4.5 xl:w-4.5 2xl:h-5 2xl:w-5 text-violet-600 dark:text-violet-400" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-violet-300 group-hover:text-violet-600 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all duration-200" />
                </div>
                <p className="text-violet-700 dark:text-violet-400 text-xs mb-1 truncate font-medium">{t('Total Products')}</p>
                <p className="text-violet-900 dark:text-violet-100 text-xl sm:text-2xl xl:text-lg 2xl:text-2xl font-bold tracking-tight break-words">
                  {(metrics.products || 0).toLocaleString()}
                </p>
                <p className="text-violet-600 dark:text-violet-500 text-[11px] mt-1.5 truncate font-medium">
                  {t('Active catalog items')}
                </p>
              </CardContent>
            </Card>
          </Link>

          {/* Customers */}
          <Link href={route('customers.index')} className={`group col-span-1 ${fadeUp(250)}`}>
            <Card className="h-full border border-amber-200 dark:border-amber-900/50 shadow-sm bg-amber-50 dark:bg-amber-950/30 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer">
              <CardContent className="relative overflow-hidden p-4 sm:p-5 xl:px-3.5 xl:py-4 2xl:p-5">
                <div className="flex items-start justify-between mb-4 xl:mb-3 2xl:mb-4">
                  <div className="rounded-xl bg-amber-100 dark:bg-amber-900/50 p-2.5 xl:p-2 2xl:p-2.5">
                    <Users className="h-5 w-5 xl:h-4.5 xl:w-4.5 2xl:h-5 2xl:w-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-amber-300 group-hover:text-amber-600 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all duration-200" />
                </div>
                <p className="text-amber-700 dark:text-amber-400 text-xs mb-1 truncate font-medium">{t('Total Customers')}</p>
                <p className="text-amber-950 dark:text-amber-100 text-xl sm:text-2xl xl:text-lg 2xl:text-2xl font-bold tracking-tight break-words">
                  {(metrics.customers || 0).toLocaleString()}
                </p>
                <p className="text-amber-600 dark:text-amber-500 text-[11px] mt-1.5 truncate font-medium">
                  {t('Registered shoppers')}
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* ── Operational Highlights (Sales Performance, Order Status, Store QR Code) ── */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* 1. Sales Performance Gauge (Referenced from Screenshot 4) */}
          <Card className={`border border-border shadow-sm dark:bg-slate-900 overflow-hidden flex flex-col justify-between ${fadeUp(280)}`}>
            <CardHeader className="pb-3 pt-5 px-5 border-b flex flex-row items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${primaryColor}18`, color: primaryColor }}
                >
                  <Target className="h-4 w-4" style={{ color: primaryColor }} />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold">{t('Sales Performance')}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">{t('Fulfillment and monthly targets')}</p>
                </div>
              </div>
              <BadgeUI className={fulfillmentInfo.statusBadgeClass}>
                {fulfillmentInfo.statusBadge}
              </BadgeUI>
            </CardHeader>
            <CardContent className="p-5 flex flex-col justify-between flex-1 space-y-4">
              {/* Semi-Circular Radial Gauge */}
              <div className="py-2">
                <SalesPerformanceGauge
                  rate={salesPerformance.rate}
                  primaryColor={primaryColor}
                  label={t('Order Fulfillment')}
                />
              </div>

              {/* Metrics Row */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border/60">
                <div className="p-3 rounded-xl bg-muted/40 border border-border/50">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-muted-foreground font-medium truncate">{t('Sales Number')}</span>
                    <BadgeUI
                      className={
                        (salesPerformance.orderGrowth || 0) >= 0
                          ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400 font-medium'
                          : 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/40 dark:text-rose-400 font-medium'
                      }
                    >
                      {(salesPerformance.orderGrowth || 0) >= 0 ? '+' : ''}{salesPerformance.orderGrowth || 0}%
                    </BadgeUI>
                  </div>
                  <p className="text-lg font-bold text-foreground">
                    {(salesPerformance.completedOrders || metrics.orders || 0).toLocaleString()}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-muted/40 border border-border/50">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-muted-foreground font-medium truncate">{t('Total Revenue')}</span>
                    <BadgeUI
                      className={
                        (salesPerformance.revenueGrowth || 0) >= 0
                          ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400 font-medium'
                          : 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/40 dark:text-rose-400 font-medium'
                      }
                    >
                      {(salesPerformance.revenueGrowth || 0) >= 0 ? '+' : ''}{salesPerformance.revenueGrowth || 0}%
                    </BadgeUI>
                  </div>
                  <p className="text-lg font-bold text-foreground truncate">
                    {formatCurrency(salesPerformance.monthlyRevenue || metrics.revenue || 0)}
                  </p>
                </div>
              </div>

              {/* Dynamic Fulfillment Notification Strip */}
              {(() => {
                const DynamicIcon = fulfillmentInfo.icon;
                return (
                  <div
                    className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs shadow-xs transition-colors"
                    style={{
                      backgroundColor: `${primaryColor}14`,
                      border: `1px solid ${primaryColor}28`,
                    }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-5 h-5 rounded-lg flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${primaryColor}22` }}
                      >
                        <DynamicIcon className="h-3.5 w-3.5" style={{ color: primaryColor }} />
                      </span>
                      <span className="text-[11px] truncate font-medium" style={{ color: primaryColor }}>
                        {fulfillmentInfo.message}
                      </span>
                    </div>
                    <span
                      className="w-2 h-2 rounded-full shrink-0 animate-pulse"
                      style={{
                        backgroundColor: primaryColor,
                        boxShadow: `0 0 6px ${primaryColor}`,
                      }}
                    />
                  </div>
                );
              })()}
            </CardContent>
          </Card>

          {/* 2. Order Status Distribution (Donut Chart) */}
          <Card className={`border border-border shadow-sm dark:bg-slate-900 overflow-hidden flex flex-col justify-between ${fadeUp(300)}`}>
            <CardHeader className="pb-3 pt-5 px-5 border-b flex flex-row items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${primaryColor}18`, color: primaryColor }}
                >
                  <PieChartIcon className="h-4 w-4" style={{ color: primaryColor }} />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold">{t('Order Status Distribution')}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">{t('Fulfillment overview')}</p>
                </div>
              </div>
              <BadgeUI className="bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/40 dark:text-blue-400 font-medium">
                {metrics.orders || 0} {t('total')}
              </BadgeUI>
            </CardHeader>
            <CardContent className="p-5 flex flex-col justify-between flex-1">
              {orderStatusDistribution.some((item) => item.value > 0) ? (
                <div className="space-y-4">
                  <div className="w-full h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={orderStatusDistribution}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={75}
                          paddingAngle={3}
                        >
                          {orderStatusDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            fontSize: 12,
                            borderRadius: 8,
                            border: `1px solid ${primaryColor}40`,
                            background: 'rgba(255, 255, 255, 0.95)',
                            color: '#1e293b',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2 pt-2 border-t border-border">
                    {orderStatusDistribution.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                          <span className="text-muted-foreground">{t(item.name)}</span>
                        </div>
                        <BadgeUI className={`text-[11px] font-semibold ${getOrderStatusBadgeClass(item.status)}`}>
                          {item.value} ({metrics.orders ? Math.round((item.value / metrics.orders) * 100) : 0}%)
                        </BadgeUI>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-48 text-muted-foreground text-sm">
                  <ShoppingBag className="h-8 w-8 text-muted-foreground/40 mb-2" />
                  <p>{t('No order status data available yet.')}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 3. Store QR Code Card (Referenced from Screenshot 3) */}
          <Card className={`border border-border shadow-sm dark:bg-slate-900 overflow-hidden flex flex-col justify-between ${fadeUp(320)}`}>
            <CardHeader className="pb-3 pt-5 px-5 border-b flex flex-row items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${primaryColor}18`, color: primaryColor }}
                >
                  <QrCode className="h-4 w-4" style={{ color: primaryColor }} />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold">{t('Store QR Code')}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">{t('Instant store access')}</p>
                </div>
              </div>
              <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400 font-medium">
                {t('Live')}
              </BadgeUI>
            </CardHeader>
            <CardContent className="p-5 flex flex-col items-center justify-center text-center flex-1">
              {/* QR Code Container with Viewfinder Brackets & Scanner Beam */}
              <div className="relative p-3.5 bg-white rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-700 inline-flex items-center justify-center my-auto">
                {/* Viewfinder corner brackets using theme primaryColor */}
                <span
                  className="absolute -top-1.5 -left-1.5 w-4 h-4 border-t-2 border-l-2 rounded-tl-md pointer-events-none"
                  style={{ borderColor: primaryColor }}
                />
                <span
                  className="absolute -top-1.5 -right-1.5 w-4 h-4 border-t-2 border-r-2 rounded-tr-md pointer-events-none"
                  style={{ borderColor: primaryColor }}
                />
                <span
                  className="absolute -bottom-1.5 -left-1.5 w-4 h-4 border-b-2 border-l-2 rounded-bl-md pointer-events-none"
                  style={{ borderColor: primaryColor }}
                />
                <span
                  className="absolute -bottom-1.5 -right-1.5 w-4 h-4 border-b-2 border-r-2 rounded-br-md pointer-events-none"
                  style={{ borderColor: primaryColor }}
                />

                {/* Inner QR Container with overflow-hidden for the running scanner laser */}
                <div className="relative overflow-hidden rounded-lg flex items-center justify-center">
                  {/* Animated Scanner Laser Line based on theme color */}
                  <div
                    className="pointer-events-none absolute left-0 right-0 h-[2.5px] rounded-full z-10 animate-qr-scanner"
                    style={{
                      backgroundColor: primaryColor,
                      boxShadow: `0 0 10px 3px ${primaryColor}95`,
                    }}
                  />

                  <QRCode
                    value={storeLink || 'https://stoflio.com'}
                    size={135}
                    style={{ height: 'auto', maxWidth: '100%', width: '100%' }}
                    viewBox={`0 0 256 256`}
                  />
                </div>
              </div>

              {/* Store Details */}
              <h4 className="font-bold text-base mt-4 text-foreground truncate max-w-[240px]">
                {currentStore.name}
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t('Scan with phone to open online store')}
              </p>

              {/* Actions */}
              <div className="flex items-center gap-2.5 mt-5 w-full">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyToClipboard}
                  className="flex-1 text-xs h-9 gap-1.5 border-border/80 hover:bg-muted"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? t('Copied!') : t('Copy Link')}</span>
                </Button>
                {storeLink && (
                  <Button
                    asChild
                    size="sm"
                    className="flex-1 text-xs h-9 gap-1.5 !text-white hover:!text-white [&_*]:!text-white shadow-xs cursor-pointer transition-all duration-200 hover:shadow-md hover:brightness-95 active:scale-[0.98]"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <a
                      href={storeLink}
                      target="_blank"
                      rel="noreferrer"
                      className="!text-white hover:!text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5 !text-white" />
                      <span className="!text-white hover:!text-white">{t('Visit Store')}</span>
                    </a>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Dispatch Health & Fulfillment Performance ── */}
        <Card className={`w-full border border-border shadow-sm dark:bg-slate-900 overflow-hidden ${fadeUp(310)}`}>
          <CardHeader className="pb-3 pt-5 px-5 sm:px-6 border-b flex flex-row items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${primaryColor}18`, color: primaryColor }}
              >
                <Truck className="h-4 w-4" style={{ color: primaryColor }} />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <CardTitle className="text-base sm:text-lg font-semibold">
                    {t('Dispatch Health')}
                  </CardTitle>
                  <BadgeUI className={getDispatchHealthBadgeClass(dispatchHealth.score)}>
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0 animate-pulse mr-1.5 rtl:ml-1.5 rtl:mr-0 inline-block"
                      style={{ backgroundColor: primaryColor }}
                    />
                    {dispatchHealth.score}% {t('Health')} • {t(dispatchHealth.status)}
                  </BadgeUI>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {t('Fulfillment velocity, pending shipping queue, and carrier dispatch performance')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-8 text-xs gap-1.5 border-border/70 hover:bg-muted"
              >
                <Link href={safeRoute('orders.index')}>
                  <Package className="h-3.5 w-3.5" />
                  <span>{t('Dispatch Queue')}</span>
                  {dispatchHealth.awaitingDispatch > 0 && (
                    <BadgeUI className="ml-1 bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-400 font-semibold">
                      {dispatchHealth.awaitingDispatch}
                    </BadgeUI>
                  )}
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 space-y-4">
            {/* 4 Performance Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* 1. On-Time Shipping */}
              <div className="p-4 rounded-xl border border-border/60 bg-muted/20 dark:bg-slate-900/40 flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground font-medium flex items-center gap-1.5">
                    <PackageCheck className="h-3.5 w-3.5 text-emerald-500" />
                    {t('On-Time Shipping')}
                  </span>
                  <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400 font-medium">
                    {t('Target ≥ 95%')}
                  </BadgeUI>
                </div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold font-mono text-foreground tracking-tight">
                      {dispatchHealth.onTimeRate}%
                    </span>
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                      {t('On Schedule')}
                    </span>
                  </div>
                  {/* Progress Bar */}
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2.5">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, dispatchHealth.onTimeRate)}%`,
                        backgroundColor: primaryColor,
                      }}
                    />
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {t('Orders shipped within the promised SLA window')}
                </p>
              </div>

              {/* 2. Pending Dispatch */}
              <div className="p-4 rounded-xl border border-border/60 bg-muted/20 dark:bg-slate-900/40 flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground font-medium flex items-center gap-1.5">
                    <Package className="h-3.5 w-3.5 text-amber-500" />
                    {t('Pending Dispatch')}
                  </span>
                  <BadgeUI className="bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-400 font-medium">
                    {t('Active Queue')}
                  </BadgeUI>
                </div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold font-mono text-foreground tracking-tight">
                      {dispatchHealth.awaitingDispatch}
                    </span>
                    <span className="text-xs text-muted-foreground font-medium">
                      {dispatchHealth.awaitingDispatch === 1 ? t('order pending') : t('orders pending')}
                    </span>
                  </div>
                  <div className="mt-2.5">
                    <Link
                      href={safeRoute('orders.index')}
                      className="text-xs font-semibold inline-flex items-center gap-1 hover:underline"
                      style={{ color: primaryColor }}
                    >
                      <span>{t('Fulfill pending orders')}</span>
                      <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                    </Link>
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {t('Paid orders awaiting packing and courier handover')}
                </p>
              </div>

              {/* 3. Avg. Dispatch Time */}
              <div className="p-4 rounded-xl border border-border/60 bg-muted/20 dark:bg-slate-900/40 flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground font-medium flex items-center gap-1.5">
                    <Timer className="h-3.5 w-3.5 text-blue-500" />
                    {t('Avg. Dispatch Time')}
                  </span>
                  <BadgeUI className="bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/40 dark:text-blue-400 font-medium">
                    {t('Turnaround')}
                  </BadgeUI>
                </div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold font-mono text-foreground tracking-tight">
                      {dispatchHealth.avgDispatchTime}
                    </span>
                    <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                      {t('Average')}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2.5 font-medium">
                    {dispatchHealth.benchmarkDiff ? t(dispatchHealth.benchmarkDiff) : t('Target: 24-48 hrs')}
                  </p>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {t('Average turnaround from order placement to shipment')}
                </p>
              </div>

              {/* 4. Shipment Tracking */}
              <div className="p-4 rounded-xl border border-border/60 bg-muted/20 dark:bg-slate-900/40 flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground font-medium flex items-center gap-1.5">
                    <Navigation className="h-3.5 w-3.5 text-purple-500" />
                    {t('Shipment Tracking')}
                  </span>
                  <BadgeUI className="bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-950/40 dark:text-purple-400 font-medium">
                    {t('Live Tracking')}
                  </BadgeUI>
                </div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold font-mono text-foreground tracking-tight">
                      {dispatchHealth.trackedRate}%
                    </span>
                    <span className="text-xs text-purple-600 dark:text-purple-400 font-medium">
                      {dispatchHealth.totalDispatched || 0} {t('shipped')}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2.5 font-medium truncate">
                    {t('Carriers with tracking integration')}
                  </p>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {t('Orders dispatched with real-time tracking numbers')}
                </p>
              </div>
            </div>

            {/* Bottom Status Notification Banner */}
            <div
              className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-xs flex-wrap"
              style={{
                backgroundColor: `${primaryColor}10`,
                border: `1px solid ${primaryColor}25`,
              }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${primaryColor}20` }}
                >
                  <Sparkles className="h-3.5 w-3.5" style={{ color: primaryColor }} />
                </span>
                <span className="text-xs font-medium truncate" style={{ color: primaryColor }}>
                  {t(dispatchHealth.message)}
                </span>
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <Link
                  href={safeRoute('orders.index')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-lg !text-white hover:!text-white [&_*]:!text-white shadow-xs cursor-pointer transition-all duration-200 hover:shadow-md hover:brightness-95 active:scale-[0.98]"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Truck className="h-3.5 w-3.5 !text-white" />
                  <span className="!text-white hover:!text-white">{t('Manage Shipments')}</span>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ── Recent Orders & Top Selling Products ── */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Recent Orders (2 Columns on Large Screens) */}
          <Card className={`lg:col-span-2 border border-border shadow-sm dark:bg-slate-900 overflow-hidden ${fadeUp(340)}`}>
            <CardHeader className="pb-3 pt-5 px-5 border-b flex flex-row items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${primaryColor}18`, color: primaryColor }}
                >
                  <ShoppingBag className="h-4 w-4" style={{ color: primaryColor }} />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold">{t('Recent Orders')}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">{t('Latest purchases & order details in your store')}</p>
                </div>
              </div>
              <Link
                href={route('orders.index')}
                className="text-xs text-primary font-medium hover:underline flex items-center gap-1 group"
              >
                {t('View all orders')}{' '}
                <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/60">
                {recentOrders.length > 0 ? (
                  recentOrders.map((order, idx) => (
                    <div
                      key={order.id || idx}
                      className="p-4 sm:px-5 flex items-center justify-between gap-4 flex-wrap sm:flex-nowrap hover:bg-muted/40 transition-colors group"
                    >
                      {/* Left: Product Thumbnail & Order Info */}
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        {/* Product Image Thumbnail - Click opens in new tab */}
                        <a
                          href={order.product_id ? route('products.show', order.product_id) : route('orders.show', order.id)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative w-12 h-12 rounded-xl border border-border/70 bg-muted/40 overflow-hidden flex items-center justify-center shrink-0 shadow-xs hover:border-primary transition-all duration-200 hover:scale-105 cursor-pointer"
                          title={order.product_name || order.order_number}
                        >
                          {order.product_image ? (
                            <img
                              src={getImageUrl(order.product_image)}
                              alt={order.product_name || order.order_number}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <Package className="h-5 w-5 text-muted-foreground/60" />
                          )}
                        </a>

                        {/* Order Details */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link
                              href={route('orders.show', order.id)}
                              className="text-sm font-semibold truncate no-underline hover:no-underline text-foreground group-hover:text-primary transition-colors"
                              style={{ color: primaryColor }}
                            >
                              {order.order_number}
                            </Link>
                            <BadgeUI className="text-[11px] font-mono text-muted-foreground bg-muted/60 ring-border/50 py-0">
                              SKU: {order.product_sku || 'N/A'}
                            </BadgeUI>
                          </div>

                          <p className="text-xs text-foreground/80 font-medium truncate mt-0.5 no-underline">
                            {order.product_name || t('Order item')}
                            {order.total_items && order.total_items > 1 ? (
                              <span className="text-muted-foreground font-normal ml-1">
                                (+{order.total_items - 1} {t('more')})
                              </span>
                            ) : null}
                          </p>

                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1 flex-wrap">
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3 shrink-0" />
                              <span className="truncate max-w-[120px] sm:max-w-[150px]">{order.customer}</span>
                            </span>
                            <span>•</span>
                            <span>{order.date}</span>
                            <span>•</span>
                            <span>
                              {order.total_items || 1} {(order.total_items || 1) === 1 ? t('item') : t('items')}
                            </span>
                            {order.payment_method && (
                              <>
                                <span>•</span>
                                <span className="capitalize">{order.payment_method}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Amount & BadgeUI Status */}
                      <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-1.5 shrink-0 text-right w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-border/40">
                        <p className="text-sm font-bold text-foreground font-mono">
                          {formatCurrency(order.amount)}
                        </p>
                        <BadgeUI className={`capitalize ${getOrderStatusBadgeClass(order.status)}`}>
                          {t(order.status)}
                        </BadgeUI>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-muted-foreground text-sm">
                    <ShoppingBag className="h-9 w-9 text-muted-foreground/30 mx-auto mb-2" />
                    <p>{t('No recent orders found.')}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Top Selling Products */}
          <Card className={`border border-border shadow-sm dark:bg-slate-900 overflow-hidden ${fadeUp(360)}`}>
            <CardHeader className="pb-3 pt-5 px-5 border-b flex flex-row items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${primaryColor}18`, color: primaryColor }}
                >
                  <Package className="h-4 w-4" style={{ color: primaryColor }} />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold">{t('Top Selling Products')}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">{t('Best performing inventory')}</p>
                </div>
              </div>
              <Link
                href={route('products.index')}
                className="text-xs text-primary font-medium hover:underline flex items-center gap-1 group"
              >
                {t('View all')}{' '}
                <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {topProducts.length > 0 ? (
                topProducts.map((product, index) => {
                  const pct = Math.min(100, Math.round(((product.sold || 0) / maxProductSold) * 100));
                  return (
                    <div
                      key={product.id || index}
                      className="p-3.5 rounded-xl border border-border/70 bg-card hover:border-primary/40 hover:shadow-xs transition-all duration-200 group"
                    >
                      <div className="flex items-center justify-between gap-3">
                        {/* Left: Rank, Image & Product Info */}
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {/* Rank Badge using BadgeUI */}
                          <BadgeUI
                            className={`font-bold text-xs shrink-0 ${
                              index === 0
                                ? 'bg-amber-100 text-amber-800 ring-amber-600/30 dark:bg-amber-950/60 dark:text-amber-300'
                                : index === 1
                                ? 'bg-slate-100 text-slate-800 ring-slate-400/30 dark:bg-slate-800 dark:text-slate-200'
                                : index === 2
                                ? 'bg-amber-50 text-amber-900 ring-amber-700/30 dark:bg-amber-900/40 dark:text-amber-200'
                                : 'bg-muted text-muted-foreground ring-border/50'
                            }`}
                          >
                            #{index + 1}
                          </BadgeUI>

                          {/* Product Thumbnail - Click opens in new tab */}
                          <a
                            href={route('products.show', product.id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-12 h-12 rounded-xl border border-border/70 bg-muted/40 overflow-hidden flex items-center justify-center shrink-0 shadow-xs hover:border-primary transition-all duration-200 hover:scale-105 cursor-pointer"
                            title={product.name}
                          >
                            {product.image ? (
                              <img
                                src={getImageUrl(product.image)}
                                alt={product.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                              />
                            ) : (
                              <Package className="h-5 w-5 text-muted-foreground/60" />
                            )}
                          </a>

                          {/* Product Details */}
                          <div className="min-w-0 flex-1">
                            <Link
                              href={route('products.show', product.id)}
                              className="font-semibold text-sm truncate no-underline hover:no-underline block text-foreground group-hover:text-primary transition-colors max-w-[150px] sm:max-w-[180px]"
                              style={{ color: primaryColor }}
                            >
                              {product.name}
                            </Link>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                              <span className="font-mono bg-muted px-1.5 py-0.2 rounded text-[11px] border border-border/40">
                                SKU: {product.sku || 'N/A'}
                              </span>
                              <span>•</span>
                              <span>{formatCurrency(product.price || 0)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Right: Sales & Revenue */}
                        <div className="text-right shrink-0">
                          <p className="text-xs font-semibold text-foreground">
                            {product.sold} {t('sold')}
                          </p>
                          <p className="text-xs text-muted-foreground font-mono mt-0.5">
                            {formatCurrency(product.revenue || 0)}
                          </p>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-muted/80 rounded-full h-1.5 overflow-hidden mt-2.5">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: primaryColor }}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-10 text-sm text-muted-foreground">
                  <Package className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p>{t('No products sold yet')}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* ── Sales Overview (Revenue & Orders Dual-Axis - Screenshot 1) ── */}
        <Card className={`w-full border border-border shadow-sm dark:bg-slate-900 overflow-hidden ${fadeUp(380)}`}>
          <CardHeader className="pb-3 pt-5 px-5 sm:px-6 border-b flex flex-row items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${primaryColor}18`, color: primaryColor }}
              >
                <TrendingUp className="h-4 w-4" style={{ color: primaryColor }} />
              </div>
              <div>
                <CardTitle className="text-base sm:text-lg font-semibold">
                  {t('Sales Overview')}
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {t('Monthly sales & orders for')} {salesYear}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              {/* Legend matching Screenshot 1 */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: primaryColor }} />
                  <span className="text-xs font-medium text-foreground">{t('Revenue')}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0 bg-indigo-500" />
                  <span className="text-xs font-medium text-foreground">{t('Orders')}</span>
                </div>
              </div>

              {/* Year Selector */}
              <Select value={String(salesYear)} onValueChange={(val) => handleSalesYearChange(Number(val))}>
                <SelectTrigger className="h-8 w-24 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableYears.map((yr) => (
                    <SelectItem key={yr} value={String(yr)} className="text-xs">
                      {yr}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="p-2 sm:px-3 sm:py-4 pt-4">
            {monthlyRevenue.length > 0 ? (
              <div dir="ltr" className="w-full h-[330px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={monthlyRevenue} margin={{ top: 15, right: 6, left: 0, bottom: 5 }}>
                    <defs>
                      <linearGradient id="salesOverviewRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={primaryColor} stopOpacity={0.35} />
                        <stop offset="95%" stopColor={primaryColor} stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="opacity-10" vertical={false} />
                    <XAxis
                      dataKey="short"
                      tick={{ fontSize: 12, fill: 'currentColor' }}
                      className="text-muted-foreground"
                      tickLine={false}
                      axisLine={{ stroke: 'currentColor', strokeOpacity: 0.1 }}
                    />
                    <YAxis
                      yAxisId="left"
                      tick={{ fontSize: 11, fill: 'currentColor' }}
                      className="text-muted-foreground"
                      tickFormatter={formatCompactCurrency}
                      width={44}
                      tickLine={false}
                      axisLine={{ stroke: 'currentColor', strokeOpacity: 0.1 }}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      tick={{ fontSize: 11, fill: 'currentColor' }}
                      className="text-muted-foreground"
                      allowDecimals={false}
                      width={20}
                      tickLine={false}
                      axisLine={{ stroke: 'currentColor', strokeOpacity: 0.1 }}
                    />
                    <Tooltip
                      content={<SalesOverviewTooltip primaryColor={primaryColor} salesYear={salesYear} />}
                      cursor={{ stroke: primaryColor, strokeDasharray: '3 3', strokeWidth: 1.5, strokeOpacity: 0.4 }}
                    />
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="revenue"
                      name={t('Revenue')}
                      stroke={primaryColor}
                      strokeWidth={2.5}
                      fill="url(#salesOverviewRevenueGrad)"
                      dot={{ r: 3.5, fill: primaryColor, strokeWidth: 1.5, stroke: '#fff' }}
                      activeDot={{ r: 6, fill: primaryColor, strokeWidth: 2, stroke: '#fff' }}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="orders"
                      name={t('Orders')}
                      stroke="#6366f1"
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: '#6366f1', strokeWidth: 1.5, stroke: '#fff' }}
                      activeDot={{ r: 6, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-56 text-muted-foreground text-sm">
                <TrendingUp className="h-8 w-8 text-muted-foreground/30 mb-2" />
                <p>{t('No sales data recorded for this year.')}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Sales by Category (Bar Chart with Month & Year Filters - Screenshot 2) ── */}
        <Card className={`w-full border border-border shadow-sm dark:bg-slate-900 overflow-hidden ${fadeUp(400)}`}>
          <CardHeader className="pb-3 pt-5 px-5 sm:px-6 border-b flex flex-row items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${primaryColor}18`, color: primaryColor }}
              >
                <Layers className="h-4 w-4" style={{ color: primaryColor }} />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <CardTitle className="text-base sm:text-lg font-semibold">
                    {t('Sales by Category')}
                  </CardTitle>
                  <BadgeUI className="font-mono bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400 font-semibold">
                    {formatCurrency(totalCategoryRevenue)}
                  </BadgeUI>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {categoryMonth === 'all'
                    ? `${t('Category revenue performance for')} ${categoryYear}`
                    : `${t('Category revenue performance for')} ${selectedMonthObj ? selectedMonthObj.label : ''} ${categoryYear}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 flex-wrap">
              {/* Month Selector */}
              <Select
                value={String(categoryMonth)}
                onValueChange={(val) => handleCategoryFilterChange(categoryYear, val)}
              >
                <SelectTrigger className="h-8 w-32 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {monthsList.map((m) => (
                    <SelectItem key={m.value} value={m.value} className="text-xs">
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Year Selector */}
              <Select
                value={String(categoryYear)}
                onValueChange={(val) => handleCategoryFilterChange(Number(val), categoryMonth)}
              >
                <SelectTrigger className="h-8 w-24 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableYears.map((yr) => (
                    <SelectItem key={yr} value={String(yr)} className="text-xs">
                      {yr}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="p-2 sm:px-3 sm:py-4 pt-4">
            {salesByCategory.length > 0 ? (
              <div dir="ltr" className="w-full h-[330px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesByCategory} margin={{ top: 15, right: 8, left: 0, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="opacity-10" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: 'currentColor' }}
                      className="text-muted-foreground"
                      tickLine={false}
                      axisLine={{ stroke: 'currentColor', strokeOpacity: 0.1 }}
                      interval={0}
                      angle={-10}
                      textAnchor="end"
                      height={40}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: 'currentColor' }}
                      className="text-muted-foreground"
                      tickFormatter={formatCompactCurrency}
                      width={44}
                      tickLine={false}
                      axisLine={{ stroke: 'currentColor', strokeOpacity: 0.1 }}
                    />
                    <Tooltip
                      content={<CategoryTooltip primaryColor={primaryColor} />}
                      cursor={{ fill: `${primaryColor}10` }}
                    />
                    <Bar
                      dataKey="revenue"
                      fill={primaryColor}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={48}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-56 text-muted-foreground text-sm">
                <Layers className="h-8 w-8 text-muted-foreground/30 mb-2" />
                <p>{t('No category sales recorded for this period.')}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Quick Actions (Daily Operational Shortcuts & Modules) ── */}
        <Card className={`w-full border border-border shadow-sm dark:bg-slate-900 overflow-hidden ${fadeUp(440)}`}>
          <CardHeader className="pb-3 pt-5 px-5 sm:px-6 border-b flex flex-row items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${primaryColor}18`, color: primaryColor }}
              >
                <Zap className="h-4 w-4" style={{ color: primaryColor }} />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <CardTitle className="text-base sm:text-lg font-semibold">
                    {t('Quick Actions')}
                  </CardTitle>
                  <BadgeUI className="bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-950/40 dark:text-indigo-400 font-medium">
                    {t('Fast Access')}
                  </BadgeUI>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {t('Frequently used operational workflows and store management shortcuts')}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {quickActions.map((action, idx) => {
                const ActionIcon = action.icon;
                return (
                  <Link
                    key={idx}
                    href={action.href}
                    className="group relative flex flex-col justify-between p-4 rounded-xl border border-border/70 bg-card hover:bg-accent/40 dark:bg-slate-900/60 dark:hover:bg-slate-800/80 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 overflow-hidden"
                  >
                    {/* Top Bar with Icon & Tag */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110"
                        style={{
                          backgroundColor: `${primaryColor}15`,
                          color: primaryColor,
                        }}
                      >
                        <ActionIcon className="h-5 w-5" style={{ color: primaryColor }} />
                      </div>
                      <BadgeUI className={action.tagClass}>
                        {action.tag}
                      </BadgeUI>
                    </div>

                    {/* Title & Description */}
                    <div className="space-y-1 mb-3">
                      <h4 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                        {action.title}
                      </h4>
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {action.description}
                      </p>
                    </div>

                    {/* Bottom Action Link */}
                    <div
                      className="pt-2.5 border-t border-border/50 flex items-center justify-between text-xs font-medium"
                      style={{ color: primaryColor }}
                    >
                      <span>{t('Launch')}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </PageTemplate>
  );
}
