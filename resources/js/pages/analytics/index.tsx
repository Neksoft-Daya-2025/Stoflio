import React, { useState, useEffect, useMemo } from 'react';
import { PageTemplate } from '@/components/page-template';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import BadgeUI from '@/components/badge-ui';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  TrendingUp,
  TrendingDown,
  Users,
  ShoppingCart,
  DollarSign,
  Package,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  FileDown,
  ArrowLeftRight,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  Info,
  Download,
  Crown,
  Briefcase,
  User,
  Clock,
  Layers,
  ShieldCheck,
  ChevronRight,
  PieChart as PieIcon,
  Sparkles,
  ExternalLink,
  Mail,
  Phone
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip
} from 'recharts';
import { formatCurrency } from '@/utils/currency-helper';
import { getImageUrl } from '@/utils/image-helper';
import { usePermissions } from '@/hooks/usePermissions';
import { useLayout } from '@/contexts/LayoutContext';
import { useTranslation } from 'react-i18next';
import { router } from '@inertiajs/react';

interface Props {
  analytics: {
    metrics: {
      revenue: { current: number; change: number; current_month?: number };
      orders: { current: number; total?: number; change: number };
      customers: { total: number; new: number };
      aov?: { current: number; change: number };
      conversion?: { rate: number; change: number };
    };
    topProducts?: Array<{
      product_id?: number;
      name: string;
      sales: number;
      revenue: string;
      revenue_raw?: number;
      cover_image?: string | null;
    }>;
    topCustomers?: Array<{
      id: number;
      name: string;
      email?: string;
      phone?: string;
      customer_group?: string;
      is_active?: boolean;
      avatar?: string | null;
      orders: number;
      spent: string;
      spent_raw?: number;
      avg_order_value: string;
      joined?: string;
      created_at?: string;
    }>;
    recentActivity?: Array<{
      type: string;
      order_number: string;
      customer_name: string;
      customer_email?: string;
      avatar?: string | null;
      payment_status: string;
      description: string;
      amount: string;
      amount_raw?: number;
      date?: string;
      time?: string;
      created_at?: string;
    }>;
    revenueChart?: Array<{ date: string; revenue: number }>;
    salesChart?: Array<{ date: string; orders: number }>;
    inventoryHealth?: {
      totalProducts: number;
      inStock: number;
      lowStock: number;
      outOfStock: number;
      digital: number;
      totalStockUnits: number;
      totalStockValue: number;
      lowStockItems?: Array<{
        id: number;
        name: string;
        stock: number;
        price: number;
        cover_image?: string | null;
      }>;
    };
    comparative?: {
      period: string;
      preset_label: string;
      current_month_name?: string;
      previous_month_name?: string;
      days_count: number;
      current_range_text: string;
      previous_range_text: string;
      metrics: {
        revenue: { current: number; previous: number; difference: number; growth: number };
        orders: { current: number; previous: number; difference: number; growth: number };
        aov: { current: number; previous: number; difference: number; growth: number };
      };
      categories: Array<{
        category: string;
        current_sales: number;
        previous_sales: number;
        sales_growth: number;
        current_orders: number;
        previous_orders: number;
        orders_growth: number;
      }>;
      timeline: Array<{
        label: string;
        current_date?: string;
        previous_date?: string;
        current_sales: number;
        previous_sales: number;
        current_orders: number;
        previous_orders: number;
      }>;
      current_timeline?: Array<{
        label: string;
        date?: string;
        sales: number;
        orders: number;
      }>;
      previous_timeline?: Array<{
        label: string;
        date?: string;
        sales: number;
        orders: number;
      }>;
    };
  };
  revenueChart?: Array<{ date: string; revenue: number }>;
  salesChart?: Array<{ date: string; orders: number }>;
  chartDays?: number;
  revenueDays?: number;
  orderDays?: number;
  selectedPeriod?: string;
  selectedMonth?: number;
  selectedYear?: number;
  availableYears?: number[];
  availableMonths?: Array<{
    value: number;
    name: string;
  }>;
  startDate?: string;
  endDate?: string;
}

export default function Analytics({
  analytics,
  revenueChart,
  salesChart,
  chartDays = 15,
  revenueDays = 15,
  orderDays = 15,
  selectedPeriod = '',
  selectedMonth,
  selectedYear,
  availableYears = [],
  availableMonths = [],
  startDate = '',
  endDate = '',
}: Props) {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const { position, isRtl: layoutRtl } = useLayout();

  const [isRtl, setIsRtl] = useState<boolean>(() => {
    return layoutRtl || (typeof document !== 'undefined' ? document.documentElement.dir === 'rtl' : false);
  });

  useEffect(() => {
    const checkRtl = () => {
      const currentRtl = layoutRtl || (typeof document !== 'undefined' ? document.documentElement.dir === 'rtl' : false);
      setIsRtl(currentRtl);
    };
    checkRtl();

    if (typeof document !== 'undefined') {
      const observer = new MutationObserver(checkRtl);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });
      return () => observer.disconnect();
    }
  }, [layoutRtl]);

  // Separate Month & Year states defaulting to current month and year
  const currentMonthNum = new Date().getMonth() + 1;
  const currentYearNum = new Date().getFullYear();

  const [month, setMonth] = useState<number>(() => {
    if (selectedMonth) return Number(selectedMonth);
    if (selectedPeriod && /^\d{4}-\d{2}$/.test(selectedPeriod)) {
      return parseInt(selectedPeriod.split('-')[1], 10);
    }
    return currentMonthNum;
  });

  const [year, setYear] = useState<number>(() => {
    if (selectedYear) return Number(selectedYear);
    if (selectedPeriod && /^\d{4}-\d{2}$/.test(selectedPeriod)) {
      return parseInt(selectedPeriod.split('-')[0], 10);
    }
    return currentYearNum;
  });

  const [revenueTrendDays, setRevenueTrendDays] = useState<number>(revenueDays || chartDays || 15);
  const [orderTrendDays, setOrderTrendDays] = useState<number>(orderDays || chartDays || 15);

  const [revenueData, setRevenueData] = useState<Array<{ date: string; revenue: number }>>(() => {
    return (revenueChart && revenueChart.length > 0) ? revenueChart : (analytics?.revenueChart || []);
  });

  const [salesData, setSalesData] = useState<Array<{ date: string; orders: number }>>(() => {
    return (salesChart && salesChart.length > 0) ? salesChart : (analytics?.salesChart || []);
  });

  const [activeMetricTab, setActiveMetricTab] = useState<'revenue' | 'orders'>('revenue');

  const defaultAvatar = getImageUrl('/storage/media/avatars/avatar.png');
  const resolveAvatar = (avatarPath?: string | null) => {
    if (avatarPath && avatarPath.trim() !== '') {
      return getImageUrl(avatarPath);
    }
    return defaultAvatar;
  };

  useEffect(() => {
    if (selectedMonth) setMonth(Number(selectedMonth));
    if (selectedYear) setYear(Number(selectedYear));
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    if (revenueChart && revenueChart.length > 0) {
      setRevenueData(revenueChart);
    } else if (analytics?.revenueChart && analytics.revenueChart.length > 0) {
      setRevenueData(analytics.revenueChart);
    }
  }, [revenueChart, analytics?.revenueChart]);

  useEffect(() => {
    if (salesChart && salesChart.length > 0) {
      setSalesData(salesChart);
    } else if (analytics?.salesChart && analytics.salesChart.length > 0) {
      setSalesData(analytics.salesChart);
    }
  }, [salesChart, analytics?.salesChart]);

  useEffect(() => {
    if (revenueDays) setRevenueTrendDays(Number(revenueDays));
  }, [revenueDays]);

  useEffect(() => {
    if (orderDays) setOrderTrendDays(Number(orderDays));
  }, [orderDays]);

  const monthsList = useMemo(() => {
    if (availableMonths && availableMonths.length > 0) {
      return availableMonths;
    }
    return [
      { value: 1, name: 'January' },
      { value: 2, name: 'February' },
      { value: 3, name: 'March' },
      { value: 4, name: 'April' },
      { value: 5, name: 'May' },
      { value: 6, name: 'June' },
      { value: 7, name: 'July' },
      { value: 8, name: 'August' },
      { value: 9, name: 'September' },
      { value: 10, name: 'October' },
      { value: 11, name: 'November' },
      { value: 12, name: 'December' },
    ];
  }, [availableMonths]);

  const yearsList = useMemo(() => {
    const list = (availableYears && availableYears.length > 0)
      ? [...availableYears]
      : [currentYearNum, currentYearNum - 1, currentYearNum - 2, currentYearNum - 3, currentYearNum - 4, currentYearNum - 5];
    if (year && !list.includes(year)) {
      list.push(year);
      list.sort((a, b) => b - a);
    }
    return list;
  }, [availableYears, year, currentYearNum]);

  // Handle month change
  const handleMonthChange = (newMonthStr: string) => {
    const newMonth = parseInt(newMonthStr, 10);
    setMonth(newMonth);
    router.get(
      route('analytics.index'),
      { month: newMonth, year, revenue_days: revenueTrendDays, order_days: orderTrendDays },
      {
        preserveState: true,
        preserveScroll: true,
        only: ['analytics', 'selectedMonth', 'selectedYear', 'selectedPeriod', 'chartDays', 'revenueDays', 'orderDays', 'availableYears', 'availableMonths'],
      }
    );
  };

  // Handle year change
  const handleYearChange = (newYearStr: string) => {
    const newYear = parseInt(newYearStr, 10);
    setYear(newYear);
    router.get(
      route('analytics.index'),
      { month, year: newYear, revenue_days: revenueTrendDays, order_days: orderTrendDays },
      {
        preserveState: true,
        preserveScroll: true,
        only: ['analytics', 'selectedMonth', 'selectedYear', 'selectedPeriod', 'chartDays', 'revenueDays', 'orderDays', 'availableYears', 'availableMonths'],
      }
    );
  };

  // Handle revenue chart days filter independently
  const handleRevenueDaysChange = (newDays: number) => {
    setRevenueTrendDays(newDays);
    router.get(
      route('analytics.index'),
      { month, year, revenue_days: newDays, order_days: orderTrendDays },
      { preserveState: true, preserveScroll: true, only: ['revenueChart', 'revenueDays'] }
    );
  };

  // Handle order chart days filter independently
  const handleOrderDaysChange = (newDays: number) => {
    setOrderTrendDays(newDays);
    router.get(
      route('analytics.index'),
      { month, year, revenue_days: revenueTrendDays, order_days: newDays },
      { preserveState: true, preserveScroll: true, only: ['salesChart', 'orderDays'] }
    );
  };

  // Format date helper with company window.appSettings support
  const formatDateTime = (dateStr?: string | Date | null, includeTime: boolean = false): string => {
    if (!dateStr) return '';
    try {
      const win = typeof window !== 'undefined' ? (window as any) : null;
      let dateObj: Date;
      if (dateStr instanceof Date) {
        dateObj = dateStr;
      } else if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
        const [y, m, d] = dateStr.trim().split('-').map(Number);
        dateObj = new Date(y, m - 1, d, 12, 0, 0);
      } else {
        dateObj = new Date(dateStr);
      }

      const isValidDate = !isNaN(dateObj.getTime());

      if (win?.appSettings?.formatDateTimeSimple && !includeTime) {
        const formatted = win.appSettings.formatDateTimeSimple(isValidDate ? dateObj : dateStr, false);
        if (formatted) return formatted;
      }
      if (win?.appSettings?.formatDate && !includeTime) {
        const formatted = win.appSettings.formatDate(isValidDate ? dateObj : dateStr);
        if (formatted) return formatted;
      }
      if (win?.appSettings?.formatDateTime) {
        const formatted = win.appSettings.formatDateTime(isValidDate ? dateObj : dateStr, includeTime);
        if (formatted) return formatted;
      }
      if (isValidDate) {
        return includeTime ? dateObj.toLocaleString() : dateObj.toLocaleDateString();
      }
      return String(dateStr);
    } catch {
      return String(dateStr);
    }
  };

  // Render Delta Pill with <BadgeUI>
  const renderDeltaBadge = (growth: number) => {
    const isPositive = growth > 0;
    const isZero = growth === 0;

    if (isZero) {
      return (
        <BadgeUI className="bg-zinc-100 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400 font-mono text-[11px] px-2 py-0.5">
          0.0%
        </BadgeUI>
      );
    }

    if (isPositive) {
      return (
        <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400 font-mono text-[11px] px-2 py-0.5 inline-flex items-center gap-1">
          <ArrowUpRight className="h-3.5 w-3.5" />
          +{growth.toFixed(1)}%
        </BadgeUI>
      );
    }

    return (
      <BadgeUI className="bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/40 dark:text-rose-400 font-mono text-[11px] px-2 py-0.5 inline-flex items-center gap-1">
        <ArrowDownRight className="h-3.5 w-3.5" />
        {growth.toFixed(1)}%
      </BadgeUI>
    );
  };

  // Render customer group badge with <BadgeUI>
  const renderCustomerGroupBadge = (group?: string) => {
    const normalized = (group || 'regular').toLowerCase();
    switch (normalized) {
      case 'vip':
        return (
          <BadgeUI className="bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-800/40 gap-1 text-xs">
            <Crown className="h-3 w-3" />
            {t('VIP')}
          </BadgeUI>
        );
      case 'wholesale':
        return (
          <BadgeUI className="bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-950/40 dark:text-purple-300 dark:ring-purple-800/40 gap-1 text-xs">
            <Layers className="h-3 w-3" />
            {t('Wholesale')}
          </BadgeUI>
        );
      default:
        return (
          <BadgeUI className="bg-zinc-100 text-zinc-700 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700/40 gap-1 text-xs">
            <User className="h-3 w-3" />
            {t('Regular')}
          </BadgeUI>
        );
    }
  };

  // Render customer status badge (Active / Inactive) with <BadgeUI>
  const renderCustomerStatusBadge = (isActive?: boolean) => {
    if (isActive === false) {
      return (
        <BadgeUI className="bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/40 dark:text-rose-300 dark:ring-rose-800/40 text-xs">
          {t('Inactive')}
        </BadgeUI>
      );
    }
    return (
      <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-800/40 text-xs">
        {t('Active')}
      </BadgeUI>
    );
  };

  // Render payment status badge with <BadgeUI>
  const renderPaymentStatusBadge = (status?: string) => {
    const s = (status || 'paid').toLowerCase();
    switch (s) {
      case 'paid':
        return (
          <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-300">
            {t('Paid')}
          </BadgeUI>
        );
      case 'pending':
        return (
          <BadgeUI className="bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-300">
            {t('Pending')}
          </BadgeUI>
        );
      case 'cancelled':
        return (
          <BadgeUI className="bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/40 dark:text-rose-300">
            {t('Cancelled')}
          </BadgeUI>
        );
      default:
        return (
          <BadgeUI className="bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/40 dark:text-blue-300">
            {t(status || '')}
          </BadgeUI>
        );
    }
  };

  // Format difference helper
  const formatDifference = (diff: number, isCurrency: boolean = true) => {
    if (isCurrency) {
      if (diff === 0) return formatCurrency(0);
      const absFormatted = formatCurrency(Math.abs(diff));
      return diff > 0 ? `+${absFormatted}` : `-${absFormatted}`;
    }
    if (diff === 0) return `0 ${t('orders')}`;
    return diff > 0 ? `+${diff} ${t('orders')}` : `${diff} ${t('orders')}`;
  };

  // Comparative data fallback
  const compData = analytics?.comparative || {
    period: 'this_month',
    preset_label: t('This Month vs Last Month'),
    current_month_name: t('Current Month'),
    previous_month_name: t('Previous Month'),
    days_count: 30,
    current_range_text: 'Current Period',
    previous_range_text: 'Previous Period',
    metrics: {
      revenue: { current: 0, previous: 0, difference: 0, growth: 0 },
      orders: { current: 0, previous: 0, difference: 0, growth: 0 },
      aov: { current: 0, previous: 0, difference: 0, growth: 0 },
    },
    categories: [],
    timeline: [],
    current_timeline: [],
    previous_timeline: [],
  };

  // Inventory Health fallback
  const inventoryHealth = analytics?.inventoryHealth || {
    totalProducts: 0,
    inStock: 0,
    lowStock: 0,
    outOfStock: 0,
    digital: 0,
    totalStockUnits: 0,
    totalStockValue: 0,
    lowStockItems: [],
  };

  const totalStockItems = inventoryHealth.totalProducts || (inventoryHealth.inStock + inventoryHealth.lowStock + inventoryHealth.outOfStock + inventoryHealth.digital);

  const stockBreakdown = [
    {
      name: t('In Stock'),
      key: 'in_stock',
      value: inventoryHealth.inStock,
      color: '#10b981',
      textColor: 'text-emerald-700 dark:text-emerald-400',
      bgColor: 'bg-emerald-50/60 dark:bg-emerald-950/20',
      badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
      icon: CheckCircle2,
    },
    {
      name: t('Low Stock'),
      key: 'low_stock',
      value: inventoryHealth.lowStock,
      color: '#f59e0b',
      textColor: 'text-amber-700 dark:text-amber-400',
      bgColor: 'bg-amber-50/60 dark:bg-amber-950/20',
      badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
      icon: AlertTriangle,
    },
    {
      name: t('Out of Stock'),
      key: 'out_of_stock',
      value: inventoryHealth.outOfStock,
      color: '#ef4444',
      textColor: 'text-rose-700 dark:text-rose-400',
      bgColor: 'bg-rose-50/60 dark:bg-rose-950/20',
      badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300',
      icon: XCircle,
    },
    {
      name: t('Digital Products'),
      key: 'digital',
      value: inventoryHealth.digital,
      color: '#6366f1',
      textColor: 'text-indigo-700 dark:text-indigo-400',
      bgColor: 'bg-indigo-50/60 dark:bg-indigo-950/20',
      badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300',
      icon: FileDown,
    },
  ];

  // Actions for page header
  const pageActions = hasPermission('export-analytics') ? [
    {
      label: t('Export Report'),
      icon: <Download className="h-4 w-4" />,
      variant: 'default' as const,
      onClick: () => window.open(route('analytics.export'), '_blank')
    }
  ] : [];

  return (
    <PageTemplate
      title={t('Analytics & Reporting')}
      description={t('Track store performance, comparative growth trends, stock health, and customer insights.')}
      url="/analytics"
      actions={pageActions}
      breadcrumbs={[
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Analytics & Reporting') }
      ]}
    >
      <div className="space-y-6">
        {/* ── Section 1: Executive Key Metrics (4 Cards) ── */}
        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Revenue */}
          <Card className="relative overflow-hidden border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-emerald-500/10 pointer-events-none rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none" />
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-muted-foreground">{t('Total Revenue')}</span>
                <div className="rounded-xl bg-emerald-500/15 p-2 text-emerald-600 dark:text-emerald-400">
                  <DollarSign className="h-5 w-5" />
                </div>
              </div>
              <p className="text-2xl font-bold font-mono text-foreground tracking-tight">
                {formatCurrency(analytics?.metrics?.revenue?.current || 0)}
              </p>
              <div className="mt-2.5 flex items-center justify-between text-xs">
                <span className={`font-medium ${((analytics?.metrics?.revenue?.change ?? 0) >= 0) ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {((analytics?.metrics?.revenue?.change ?? 0) >= 0) ? '+' : ''}
                  {Number(analytics?.metrics?.revenue?.change ?? 0).toFixed(1)}% {t('vs last month')}
                </span>
                <span className="text-[11px] text-muted-foreground font-mono">
                  {formatCurrency(analytics?.metrics?.revenue?.current_month || 0)} {t('this mo')}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Orders */}
          <Card className="relative overflow-hidden border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-blue-500/10 pointer-events-none rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none" />
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-muted-foreground">{t('Orders Placed')}</span>
                <div className="rounded-xl bg-blue-500/15 p-2 text-blue-600 dark:text-blue-400">
                  <ShoppingCart className="h-5 w-5" />
                </div>
              </div>
              <p className="text-2xl font-bold font-mono text-foreground tracking-tight">
                {Number(analytics?.metrics?.orders?.current || 0).toLocaleString()}
              </p>
              <div className="mt-2.5 flex items-center justify-between text-xs">
                <span className={`font-medium ${((analytics?.metrics?.orders?.change ?? 0) >= 0) ? 'text-blue-600 dark:text-blue-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {((analytics?.metrics?.orders?.change ?? 0) >= 0) ? '+' : ''}
                  {analytics?.metrics?.orders?.change || 0} {t('from last month')}
                </span>
                <span className="text-[11px] text-muted-foreground font-mono">
                  {Number(analytics?.metrics?.orders?.total || 0).toLocaleString()} {t('lifetime')}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Customers */}
          <Card className="relative overflow-hidden border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-purple-500/10 pointer-events-none rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none" />
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-muted-foreground">{t('Total Customers')}</span>
                <div className="rounded-xl bg-purple-500/15 p-2 text-purple-600 dark:text-purple-400">
                  <Users className="h-5 w-5" />
                </div>
              </div>
              <p className="text-2xl font-bold font-mono text-foreground tracking-tight">
                {Number(analytics?.metrics?.customers?.total || 0).toLocaleString()}
              </p>
              <div className="mt-2.5 flex items-center justify-between text-xs">
                <span className="text-purple-600 dark:text-purple-400 font-medium">
                  +{analytics?.metrics?.customers?.new || 0} {t('new customers')}
                </span>
                <BadgeUI className="bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-950/40 dark:text-purple-300 text-[10px]">
                  {t('Active Store')}
                </BadgeUI>
              </div>
            </CardContent>
          </Card>

          {/* Card 4: Average Order Value */}
          <Card className="relative overflow-hidden border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-amber-500/10 pointer-events-none rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none" />
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-muted-foreground">{t('Average Order Value')}</span>
                <div className="rounded-xl bg-amber-500/15 p-2 text-amber-600 dark:text-amber-400">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>
              <p className="text-2xl font-bold font-mono text-foreground tracking-tight">
                {formatCurrency(analytics?.metrics?.aov?.current || 0)}
              </p>
              <div className="mt-2.5 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {t('Basket size / order')}
                </span>
                <BadgeUI className="bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-300 text-[10px]">
                  {Number(analytics?.metrics?.conversion?.rate ?? 0).toFixed(1)}% {t('conv.')}
                </BadgeUI>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Section 2: Period-Over-Period Comparative Analytics with Single-Row Filter & 2 Side-by-Side Cards (Col-6) ── */}
        <div className="space-y-4">
          {/* Single Row: Header Title on Left, Period/Month Filter on Right */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-zinc-200/90 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <ArrowLeftRight className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-semibold text-foreground">
                    {t('Period-Over-Period Comparative Analytics')}
                  </h3>
                  <BadgeUI className="bg-primary/10 text-primary ring-primary/20 font-semibold text-xs">
                    {compData.preset_label}
                  </BadgeUI>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {t('Side-by-side performance comparison: select month and year to view previous vs current month metrics.')}
                </p>
              </div>
            </div>

            {/* Filters in the Single Row: Metric Toggle + Separate Month and Year Dropdowns */}
            <div className="flex items-center gap-2.5 flex-wrap">
              {/* Metric Toggle (Revenue vs Orders) */}
              <div className="inline-flex items-center rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800/80">
                <button
                  type="button"
                  onClick={() => setActiveMetricTab('revenue')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    activeMetricTab === 'revenue'
                      ? 'bg-white text-foreground shadow-xs dark:bg-zinc-900'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t('Revenue ($)')}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMetricTab('orders')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    activeMetricTab === 'orders'
                      ? 'bg-white text-foreground shadow-xs dark:bg-zinc-900'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t('Orders (Qty)')}
                </button>
              </div>

              {/* Separate Month Dropdown Filter */}
              <div className="w-[140px] sm:w-[155px]">
                <Select value={String(month)} onValueChange={handleMonthChange}>
                  <SelectTrigger className="h-9 text-xs font-medium cursor-pointer border-zinc-200 bg-background dark:border-zinc-800">
                    <Calendar className="h-3.5 w-3.5 me-1.5 text-muted-foreground shrink-0" />
                    <SelectValue placeholder={t('Select Month')} />
                  </SelectTrigger>
                  <SelectContent dir={isRtl ? 'rtl' : 'ltr'}>
                    {monthsList.map((m) => (
                      <SelectItem key={m.value} value={String(m.value)} className="text-xs cursor-pointer">
                        {t(m.name)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Separate Year Dropdown Filter */}
              <div className="w-[95px] sm:w-[105px]">
                <Select value={String(year)} onValueChange={handleYearChange}>
                  <SelectTrigger className="h-9 text-xs font-medium cursor-pointer border-zinc-200 bg-background dark:border-zinc-800">
                    <SelectValue placeholder={t('Select Year')} />
                  </SelectTrigger>
                  <SelectContent dir={isRtl ? 'rtl' : 'ltr'}>
                    {yearsList.map((y) => (
                      <SelectItem key={y} value={String(y)} className="text-xs cursor-pointer font-mono">
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* 2 Separate Cards in Col 6 with Comparison Icon In Between */}
          <div className="relative">
            {/* Desktop Central Comparison Badge */}
            <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex-col items-center justify-center pointer-events-none">
              <div className="w-12 h-12 rounded-full bg-white dark:bg-zinc-900 border-2 border-primary/40 shadow-lg flex items-center justify-center text-primary ring-4 ring-zinc-50 dark:ring-zinc-950">
                <ArrowLeftRight className="h-5 w-5" />
              </div>
              <span className="mt-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider border border-primary/20 backdrop-blur-xs">
                {t('VS')}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
              {/* ── Left Card (Col 6): Previous Month / Period Data ── */}
              <Card className="border border-zinc-200/90 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900 overflow-hidden flex flex-col justify-between">
                <div>
                  <CardHeader className="pb-3 pt-4 px-4 sm:px-5 border-b border-border/60 bg-muted/20">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-slate-500/10 text-slate-600 dark:text-slate-400 flex items-center justify-center shrink-0">
                          <Clock className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-sm font-semibold text-foreground">
                              {compData.previous_month_name || t('Previous Month')}
                            </CardTitle>
                            <BadgeUI className="bg-zinc-100 text-zinc-700 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-300 text-[10px]">
                              {t('Historical Baseline')}
                            </BadgeUI>
                          </div>
                          <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                            {compData.previous_range_text}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="p-4 sm:p-5 space-y-4">
                    {/* 3 Metric Tiles for Previous Period */}
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="p-3 rounded-xl border border-border/60 bg-muted/20 text-start">
                        <span className="text-[11px] text-muted-foreground font-medium block">{t('Revenue')}</span>
                        <p className="text-base sm:text-lg font-bold font-mono text-foreground mt-0.5">
                          {formatCurrency(compData.metrics.revenue.previous)}
                        </p>
                      </div>

                      <div className="p-3 rounded-xl border border-border/60 bg-muted/20 text-start">
                        <span className="text-[11px] text-muted-foreground font-medium block">{t('Orders')}</span>
                        <p className="text-base sm:text-lg font-bold font-mono text-foreground mt-0.5">
                          {Number(compData.metrics.orders.previous).toLocaleString()}
                        </p>
                      </div>

                      <div className="p-3 rounded-xl border border-border/60 bg-muted/20 text-start">
                        <span className="text-[11px] text-muted-foreground font-medium block">{t('AOV')}</span>
                        <p className="text-base sm:text-lg font-bold font-mono text-foreground mt-0.5">
                          {formatCurrency(compData.metrics.aov.previous)}
                        </p>
                      </div>
                    </div>

                    {/* Previous Period Progression Area Chart */}
                    <div className="rounded-xl border border-border/60 p-3 bg-muted/10">
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-semibold text-muted-foreground">
                          {t('Daily Progression')} ({compData.previous_month_name || t('Previous')})
                        </span>
                        <span className="text-[11px] font-mono text-muted-foreground">
                          {activeMetricTab === 'revenue' ? formatCurrency(compData.metrics.revenue.previous) : `${compData.metrics.orders.previous} orders`}
                        </span>
                      </div>
                      <div className="h-44 sm:h-48 w-full" dir="ltr">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart
                            data={compData.previous_timeline || compData.timeline}
                            margin={{ top: 8, right: isRtl ? 8 : 12, left: isRtl ? 12 : -10, bottom: 0 }}
                          >
                            <defs>
                              <linearGradient id="prevMonthGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#94a3b8" stopOpacity={0.0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.08} vertical={false} />
                            <XAxis
                              dataKey="label"
                              reversed={isRtl}
                              tick={{ fontSize: 9, fill: 'currentColor' }}
                              className="text-muted-foreground font-mono"
                              axisLine={false}
                              tickLine={false}
                              interval={compData.days_count <= 31 ? 0 : 'preserveStartEnd'}
                              minTickGap={2}
                            />
                            <YAxis
                              orientation={isRtl ? 'right' : 'left'}
                              tick={{ fontSize: 9, fill: 'currentColor' }}
                              className="text-muted-foreground font-mono"
                              axisLine={false}
                              tickLine={false}
                              width={38}
                              tickFormatter={(v) => activeMetricTab === 'revenue' ? (v >= 1000 ? `$${(v/1000).toFixed(0)}k` : `$${v}`) : `${v}`}
                            />
                            <RechartsTooltip
                              wrapperStyle={{ zIndex: 100, outline: 'none' }}
                              content={({ active, payload, label }: any) => {
                                if (!active || !payload || !payload.length) return null;
                                const item = payload[0].payload;
                                const val = activeMetricTab === 'revenue' ? (item.sales ?? item.previous_sales ?? 0) : (item.orders ?? item.previous_orders ?? 0);
                                return (
                                  <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-2.5 shadow-xl text-xs" dir={isRtl ? 'rtl' : 'ltr'}>
                                    <p className="font-semibold text-foreground mb-0.5">{item.date ? (formatDateTime(item.date, false) || item.date) : label}</p>
                                    <p className="font-mono text-slate-600 dark:text-slate-400 font-bold">
                                      {activeMetricTab === 'revenue' ? formatCurrency(val) : `${val} ${t('orders')}`}
                                    </p>
                                  </div>
                                );
                              }}
                            />
                            <Area
                              type="monotone"
                              dataKey={activeMetricTab === 'revenue' ? (compData.previous_timeline ? 'sales' : 'previous_sales') : (compData.previous_timeline ? 'orders' : 'previous_orders')}
                              stroke="#64748b"
                              strokeWidth={2}
                              fill="url(#prevMonthGrad)"
                              dot={false}
                              activeDot={{ r: 4, fill: '#64748b', stroke: '#ffffff', strokeWidth: 2 }}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                  </CardContent>
                </div>
              </Card>

              {/* Mobile Comparison Divider */}
              <div className="lg:hidden flex items-center justify-center -my-1">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-zinc-800 border border-border shadow-xs text-xs font-bold text-primary">
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  <span>{t('Comparison')}</span>
                </div>
              </div>

              {/* ── Right Card (Col 6): Current Month / Period Data ── */}
              <Card className="border border-zinc-200/90 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900 overflow-hidden flex flex-col justify-between">
                <div>
                  <CardHeader className="pb-3 pt-4 px-4 sm:px-5 border-b border-border/60 bg-emerald-500/5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <Sparkles className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-sm font-semibold text-foreground">
                              {compData.current_month_name || t('Current Month')}
                            </CardTitle>
                            <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-300 text-[10px]">
                              {t('Active Period')}
                            </BadgeUI>
                          </div>
                          <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                            {compData.current_range_text}
                          </p>
                        </div>
                      </div>

                      {/* Overall Growth Pill */}
                      <div>
                        {renderDeltaBadge(compData.metrics.revenue.growth)}
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="p-4 sm:p-5 space-y-4">
                    {/* 3 Metric Tiles for Current Period with Deltas */}
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="p-3 rounded-xl border border-emerald-500/20 bg-emerald-50/30 dark:bg-emerald-950/20 text-start">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] text-muted-foreground font-medium">{t('Revenue')}</span>
                          {renderDeltaBadge(compData.metrics.revenue.growth)}
                        </div>
                        <p className="text-base sm:text-lg font-bold font-mono text-foreground mt-0.5">
                          {formatCurrency(compData.metrics.revenue.current)}
                        </p>
                        <span className={`text-[10px] font-mono font-medium block mt-0.5 ${compData.metrics.revenue.difference >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          {formatDifference(compData.metrics.revenue.difference, true)}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl border border-blue-500/20 bg-blue-50/30 dark:bg-blue-950/20 text-start">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] text-muted-foreground font-medium">{t('Orders')}</span>
                          {renderDeltaBadge(compData.metrics.orders.growth)}
                        </div>
                        <p className="text-base sm:text-lg font-bold font-mono text-foreground mt-0.5">
                          {Number(compData.metrics.orders.current).toLocaleString()}
                        </p>
                        <span className={`text-[10px] font-mono font-medium block mt-0.5 ${compData.metrics.orders.difference >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          {formatDifference(compData.metrics.orders.difference, false)}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl border border-purple-500/20 bg-purple-50/30 dark:bg-purple-950/20 text-start">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] text-muted-foreground font-medium">{t('AOV')}</span>
                          {renderDeltaBadge(compData.metrics.aov.growth)}
                        </div>
                        <p className="text-base sm:text-lg font-bold font-mono text-foreground mt-0.5">
                          {formatCurrency(compData.metrics.aov.current)}
                        </p>
                        <span className={`text-[10px] font-mono font-medium block mt-0.5 ${compData.metrics.aov.difference >= 0 ? 'text-purple-600 dark:text-purple-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          {formatDifference(compData.metrics.aov.difference, true)}
                        </span>
                      </div>
                    </div>

                    {/* Current Period Progression Area Chart */}
                    <div className="rounded-xl border border-border/60 p-3 bg-muted/10">
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-semibold text-foreground">
                          {t('Daily Progression')} ({compData.current_month_name || t('Current')})
                        </span>
                        <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {activeMetricTab === 'revenue' ? formatCurrency(compData.metrics.revenue.current) : `${compData.metrics.orders.current} orders`}
                        </span>
                      </div>
                      <div className="h-44 sm:h-48 w-full" dir="ltr">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart
                            data={compData.current_timeline || compData.timeline}
                            margin={{ top: 8, right: isRtl ? 8 : 12, left: isRtl ? 12 : -10, bottom: 0 }}
                          >
                            <defs>
                              <linearGradient id="curMonthGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.08} vertical={false} />
                            <XAxis
                              dataKey="label"
                              reversed={isRtl}
                              tick={{ fontSize: 9, fill: 'currentColor' }}
                              className="text-muted-foreground font-mono"
                              axisLine={false}
                              tickLine={false}
                              interval={compData.days_count <= 31 ? 0 : 'preserveStartEnd'}
                              minTickGap={2}
                            />
                            <YAxis
                              orientation={isRtl ? 'right' : 'left'}
                              tick={{ fontSize: 9, fill: 'currentColor' }}
                              className="text-muted-foreground font-mono"
                              axisLine={false}
                              tickLine={false}
                              width={38}
                              tickFormatter={(v) => activeMetricTab === 'revenue' ? (v >= 1000 ? `$${(v/1000).toFixed(0)}k` : `$${v}`) : `${v}`}
                            />
                            <RechartsTooltip
                              wrapperStyle={{ zIndex: 100, outline: 'none' }}
                              content={({ active, payload, label }: any) => {
                                if (!active || !payload || !payload.length) return null;
                                const item = payload[0].payload;
                                const val = activeMetricTab === 'revenue' ? (item.sales ?? item.current_sales ?? 0) : (item.orders ?? item.current_orders ?? 0);
                                return (
                                  <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-2.5 shadow-xl text-xs" dir={isRtl ? 'rtl' : 'ltr'}>
                                    <p className="font-semibold text-foreground mb-0.5">{item.date ? (formatDateTime(item.date, false) || item.date) : label}</p>
                                    <p className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                                      {activeMetricTab === 'revenue' ? formatCurrency(val) : `${val} ${t('orders')}`}
                                    </p>
                                  </div>
                                );
                              }}
                            />
                            <Area
                              type="monotone"
                              dataKey={activeMetricTab === 'revenue' ? (compData.current_timeline ? 'sales' : 'current_sales') : (compData.current_timeline ? 'orders' : 'current_orders')}
                              stroke="#10b981"
                              strokeWidth={2.5}
                              fill="url(#curMonthGrad)"
                              dot={false}
                              activeDot={{ r: 4.5, fill: '#10b981', stroke: '#ffffff', strokeWidth: 2 }}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                  </CardContent>
                </div>
              </Card>
            </div>
          </div>
        </div>

        {/* ── Section 3: Inventory Health & Valuation Dashboard ── */}
        <Card className="border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900 overflow-hidden">
          <CardHeader className="pb-3 pt-5 px-4 sm:px-6 border-b border-zinc-200/80 dark:border-zinc-800/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Package className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold text-foreground">
                    {t('Inventory Health & Asset Valuation')}
                  </CardTitle>
                  <CardDescription className="text-xs text-muted-foreground mt-0.5">
                    {t('Real-time warehouse stock distribution, stock valuation, and restock alerts.')}
                  </CardDescription>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-300 font-mono text-xs">
                  {inventoryHealth.totalProducts} {t('Catalog Products')}
                </BadgeUI>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-4 sm:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Donut Chart Distribution & Category Pills */}
              <div className="lg:col-span-6 flex flex-col items-center">
                <div className="relative w-full h-[220px] sm:h-[240px] flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <RechartsTooltip
                        wrapperStyle={{ zIndex: 100, outline: 'none' }}
                        content={({ active, payload }: any) => {
                          if (!active || !payload || !payload.length) return null;
                          const data = payload[0];
                          const pct = totalStockItems > 0 ? Math.round((data.value / totalStockItems) * 100) : 0;
                          return (
                            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-2.5 shadow-xl text-xs font-medium">
                              <span className="font-semibold text-foreground">{data.name}: </span>
                              <span className="font-mono">{data.value} {t('units')} ({pct}%)</span>
                            </div>
                          );
                        }}
                      />
                      <Pie
                        data={stockBreakdown.filter((d) => d.value > 0)}
                        cx="50%"
                        cy="50%"
                        innerRadius={62}
                        outerRadius={88}
                        paddingAngle={3}
                        dataKey="value"
                        strokeWidth={2}
                        stroke="hsl(var(--card))"
                      >
                        {stockBreakdown.map((entry, index) => (
                          <Cell key={`stock-cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>

                  {/* Centered Donut Summary */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-3xl font-extrabold font-mono text-foreground tracking-tight">
                      {totalStockItems}
                    </span>
                    <span className="text-[11px] font-semibold text-primary uppercase tracking-wider">
                      {t('Total Products')}
                    </span>
                  </div>
                </div>

                {/* 4 Stock Status Chips */}
                <div className="grid grid-cols-2 gap-2.5 w-full mt-3">
                  {stockBreakdown.map((item) => {
                    const Icon = item.icon;
                    const pct = totalStockItems > 0 ? Math.round((item.value / totalStockItems) * 100) : 0;
                    return (
                      <div
                        key={item.key}
                        className={`p-2.5 rounded-xl border ${item.bgColor} border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between gap-2`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Icon className={`h-4 w-4 shrink-0 ${item.textColor}`} />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-foreground truncate">{item.name}</p>
                            <p className="text-[10px] text-muted-foreground">{pct}% {t('of catalog')}</p>
                          </div>
                        </div>
                        <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded-full shrink-0 ${item.badgeClass}`}>
                          {item.value}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Asset Valuation & Urgent Low Stock Alerts */}
              <div className="lg:col-span-6 space-y-4">
                {/* 2 Valuation Highlight Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl border border-zinc-200/80 bg-muted/20 dark:border-zinc-800">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground font-medium">{t('Total Units in Stock')}</span>
                      <Package className="h-4 w-4 text-primary" />
                    </div>
                    <p className="text-2xl font-bold font-mono text-foreground">
                      {Number(inventoryHealth.totalStockUnits || 0).toLocaleString()}
                    </p>
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1.5 mt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                      {t('Physical warehouse inventory')}
                    </span>
                  </div>

                  <div className="p-4 rounded-xl border border-zinc-200/80 bg-muted/20 dark:border-zinc-800">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground font-medium">{t('Total Stock Valuation')}</span>
                      <DollarSign className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <p className="text-2xl font-bold font-mono text-foreground">
                      {formatCurrency(inventoryHealth.totalStockValue || 0)}
                    </p>
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1.5 mt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {t('Estimated asset value')}
                    </span>
                  </div>
                </div>

                {/* Urgent Low Stock Alerts */}
                <div className="rounded-xl border border-zinc-200/80 bg-card p-3.5 sm:p-4 dark:border-zinc-800">
                  <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-border/60">
                    <div className="flex items-center gap-2">
                      {(inventoryHealth.outOfStock > 0 || inventoryHealth.lowStock > 0) ? (
                        <div className="w-6 h-6 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                          <AlertTriangle className="h-3.5 w-3.5" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <ShieldCheck className="h-3.5 w-3.5" />
                        </div>
                      )}
                      <span className="text-xs font-semibold text-foreground">
                        {(inventoryHealth.outOfStock > 0 || inventoryHealth.lowStock > 0)
                          ? t('Critical Restock Alerts (≤ 5 units)')
                          : t('All Products Adequately Stocked')}
                      </span>
                    </div>

                    {inventoryHealth.lowStockItems && inventoryHealth.lowStockItems.length > 0 && (
                      <BadgeUI className="bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-300 text-[10px]">
                        {inventoryHealth.lowStockItems.length} {t('items')}
                      </BadgeUI>
                    )}
                  </div>

                  {inventoryHealth.lowStockItems && inventoryHealth.lowStockItems.length > 0 ? (
                    <div className="space-y-2 max-h-[220px] overflow-y-auto pe-1">
                      {inventoryHealth.lowStockItems.map((prod) => (
                        <div
                          key={prod.id}
                          className="flex items-center justify-between gap-3 p-2.5 rounded-lg border border-border/60 bg-muted/20 hover:bg-muted/40 transition-all text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {prod.cover_image ? (
                              <a
                                href={getImageUrl(prod.cover_image)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-9 h-9 rounded-lg overflow-hidden bg-muted border border-border shrink-0 flex items-center justify-center cursor-pointer hover:ring-2 hover:ring-primary/50 hover:shadow-xs transition-all group relative"
                                title={t('Click to open image in new tab')}
                              >
                                <img
                                  src={getImageUrl(prod.cover_image)}
                                  alt={prod.name}
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-200"
                                />
                                <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <ExternalLink className="h-3 w-3 text-white drop-shadow" />
                                </div>
                              </a>
                            ) : (
                              <div className="w-9 h-9 rounded-lg overflow-hidden bg-muted border border-border shrink-0 flex items-center justify-center text-muted-foreground">
                                <Package className="h-4 w-4" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-semibold text-foreground truncate">{prod.name}</p>
                              <span className="text-[11px] font-mono text-muted-foreground">
                                {formatCurrency(prod.price)}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {prod.stock === 0 ? (
                              <BadgeUI className="bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/40 dark:text-rose-400 text-[10px]">
                                {t('Out of Stock')}
                              </BadgeUI>
                            ) : (
                              <BadgeUI className="bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-300 text-[10px]">
                                {prod.stock} {t('left')}
                              </BadgeUI>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-xs text-muted-foreground">
                      <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto mb-2 opacity-80" />
                      <p className="font-semibold text-foreground">{t('No Low-Stock Warnings')}</p>
                      <p className="text-[11px] mt-0.5">{t('Inventory levels for all physical items are above critical thresholds.')}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ── Section 4: Daily Revenue Trend (Full Width) ── */}
        <Card className="border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <CardTitle className="text-sm font-semibold">{t('Daily Revenue Trend')}</CardTitle>
                  <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/35">
                    {formatCurrency(revenueData.reduce((sum, item) => sum + (Number(item.revenue) || 0), 0))}
                  </BadgeUI>
                </div>
                <CardDescription className="text-xs text-muted-foreground">{t('Revenue accrued over selected timeline')}</CardDescription>
              </div>
            </div>
            <div className="inline-flex items-center rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800/80">
              {[7, 15, 30].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleRevenueDaysChange(num)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    revenueTrendDays === num
                      ? 'bg-white text-foreground shadow-xs dark:bg-zinc-900'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {num}d
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72 sm:h-80 select-none outline-none focus:outline-none focus:ring-0 [&_.recharts-wrapper]:outline-none [&_.recharts-wrapper:focus]:outline-none [&_.recharts-wrapper:focus-visible]:outline-none [&_.recharts-surface]:outline-none [&_.recharts-surface:focus]:outline-none [&_.recharts-surface:focus-visible]:outline-none [&_*]:focus:outline-none" dir="ltr">
              <ResponsiveContainer width="100%" height="100%" style={{ outline: 'none' }}>
                <BarChart data={revenueData} margin={{ left: isRtl ? 10 : 0, right: isRtl ? 0 : 10, top: 12, bottom: 24 }} style={{ outline: 'none' }}>
                  <defs>
                    <linearGradient id="revenueBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
                      <stop offset="100%" stopColor="#059669" stopOpacity={0.85} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.08} vertical={false} />
                  <XAxis
                    dataKey="date"
                    reversed={isRtl}
                    tick={{ fontSize: 11, fill: 'currentColor' }}
                    className="text-muted-foreground"
                    axisLine={{ stroke: 'currentColor', strokeOpacity: 0.15, strokeWidth: 1 }}
                    tickLine={{ stroke: 'currentColor', strokeOpacity: 0.15 }}
                    dy={6}
                  />
                  <YAxis
                    orientation={isRtl ? 'right' : 'left'}
                    tick={{ fontSize: 11, fill: 'currentColor' }}
                    className="text-muted-foreground font-mono"
                    axisLine={{ stroke: 'currentColor', strokeOpacity: 0.15, strokeWidth: 1 }}
                    tickLine={{ stroke: 'currentColor', strokeOpacity: 0.15 }}
                    width={60}
                    tickFormatter={(v) => `$${Number(v).toLocaleString()}`}
                  />
                  <RechartsTooltip
                    cursor={{ fill: 'currentColor', fillOpacity: 0.05 }}
                    wrapperStyle={{ zIndex: 100, outline: 'none' }}
                    content={({ active, payload, label }: any) => {
                      if (!active || !payload || !payload.length) return null;
                      const val = payload[0].value;
                      return (
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-2.5 shadow-xl text-xs" dir={isRtl ? 'rtl' : 'ltr'}>
                          <p className="font-semibold text-foreground mb-1">{label}</p>
                          <p className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{formatCurrency(val)}</p>
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="revenue" fill="url(#revenueBarGrad)" radius={[4, 4, 0, 0]} maxBarSize={48} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* ── Section 5: Daily Order Volume (Full Width) ── */}
        <Card className="border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <ShoppingCart className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <CardTitle className="text-sm font-semibold">{t('Daily Order Volume')}</CardTitle>
                  <BadgeUI className="bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/35">
                    {`${salesData.reduce((sum, item) => sum + (Number(item.orders) || 0), 0)} ${t('orders')}`}
                  </BadgeUI>
                </div>
                <CardDescription className="text-xs text-muted-foreground">{t('Number of placed orders per day')}</CardDescription>
              </div>
            </div>
            <div className="inline-flex items-center rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800/80">
              {[7, 15, 30].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleOrderDaysChange(num)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    orderTrendDays === num
                      ? 'bg-white text-foreground shadow-xs dark:bg-zinc-900'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {num}d
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72 sm:h-80 select-none outline-none focus:outline-none focus:ring-0 [&_.recharts-wrapper]:outline-none [&_.recharts-wrapper:focus]:outline-none [&_.recharts-wrapper:focus-visible]:outline-none [&_.recharts-surface]:outline-none [&_.recharts-surface:focus]:outline-none [&_.recharts-surface:focus-visible]:outline-none [&_*]:focus:outline-none" dir="ltr">
              <ResponsiveContainer width="100%" height="100%" style={{ outline: 'none' }}>
                <LineChart data={salesData} margin={{ left: isRtl ? 10 : 0, right: isRtl ? 0 : 10, top: 12, bottom: 24 }} style={{ outline: 'none' }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.08} vertical={false} />
                  <XAxis
                    dataKey="date"
                    reversed={isRtl}
                    tick={{ fontSize: 11, fill: 'currentColor' }}
                    className="text-muted-foreground"
                    axisLine={{ stroke: 'currentColor', strokeOpacity: 0.15, strokeWidth: 1 }}
                    tickLine={{ stroke: 'currentColor', strokeOpacity: 0.15 }}
                    dy={6}
                  />
                  <YAxis
                    orientation={isRtl ? 'right' : 'left'}
                    tick={{ fontSize: 11, fill: 'currentColor' }}
                    className="text-muted-foreground font-mono"
                    axisLine={{ stroke: 'currentColor', strokeOpacity: 0.15, strokeWidth: 1 }}
                    tickLine={{ stroke: 'currentColor', strokeOpacity: 0.15 }}
                    width={44}
                    allowDecimals={false}
                    tickFormatter={(v) => Number(v).toLocaleString()}
                  />
                  <RechartsTooltip
                    wrapperStyle={{ zIndex: 100, outline: 'none' }}
                    content={({ active, payload, label }: any) => {
                      if (!active || !payload || !payload.length) return null;
                      const val = payload[0].value;
                      return (
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-2.5 shadow-xl text-xs" dir={isRtl ? 'rtl' : 'ltr'}>
                          <p className="font-semibold text-foreground mb-1">{label}</p>
                          <p className="font-mono text-blue-600 dark:text-blue-400 font-bold">{val} {t('orders')}</p>
                        </div>
                      );
                    }}
                  />
                  <Line type="monotone" dataKey="orders" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 3.5, fill: '#3b82f6' }} activeDot={{ r: 5.5 }} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* ── Section 6: Top Customers & Recent Activity ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Top Customers Card */}
          <Card className="border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900 flex flex-col">
            <CardHeader className="p-4 sm:p-5 pb-3 sm:pb-4 border-b border-border/40">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <Users className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-sm sm:text-base font-semibold text-foreground">
                      {t('Top Customers')}
                    </CardTitle>
                    <CardDescription className="text-xs text-muted-foreground mt-0.5">
                      {t('Highest spending customer leaderboard')}
                    </CardDescription>
                  </div>
                </div>
                <BadgeUI className="bg-zinc-100 text-zinc-700 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-300 text-xs font-medium">
                  {analytics?.topCustomers?.length || 0} {t('Customers')}
                </BadgeUI>
              </div>
            </CardHeader>

            <CardContent className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
              {(analytics?.topCustomers && analytics.topCustomers.length > 0) ? (
                <div className="max-h-[460px] overflow-y-auto space-y-3.5 pe-1 sm:pe-2">
                  {analytics.topCustomers.map((cust, idx) => {
                    const initials = cust.name
                      ? cust.name.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase()
                      : 'CU';
                    return (
                      <div
                        key={cust.id || idx}
                        className="p-3.5 sm:p-4 rounded-xl border border-zinc-200/80 bg-white dark:bg-zinc-900/60 dark:border-zinc-800 space-y-3 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors shadow-2xs"
                      >
                        {/* Top row: Avatar, Info + Badges, Spent */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar className="h-10 w-10 shrink-0 border border-zinc-200 dark:border-zinc-800">
                              <AvatarImage
                                src={resolveAvatar(cust.avatar)}
                                alt={cust.name}
                                className="object-cover"
                                onError={(e) => {
                                  const target = e.currentTarget as HTMLImageElement;
                                  if (target.src !== defaultAvatar) {
                                    target.src = defaultAvatar;
                                  }
                                }}
                              />
                              <AvatarFallback className="p-0 bg-muted overflow-hidden">
                                <img src={defaultAvatar} alt={cust.name} className="h-full w-full object-cover" />
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-semibold text-xs sm:text-sm text-foreground truncate">
                                  {cust.name}
                                </span>
                                {renderCustomerGroupBadge(cust.customer_group)}
                                {renderCustomerStatusBadge(cust.is_active)}
                              </div>
                              <div className="flex items-center gap-2.5 text-[11px] text-muted-foreground mt-0.5 flex-wrap">
                                {cust.email && (
                                  <span className="flex items-center gap-1 truncate max-w-[180px]">
                                    <Mail className="h-3 w-3 shrink-0 text-muted-foreground/70" />
                                    <span className="truncate">{cust.email}</span>
                                  </span>
                                )}
                                {cust.phone && (
                                  <span className="flex items-center gap-1 shrink-0">
                                    <Phone className="h-3 w-3 shrink-0 text-muted-foreground/70" />
                                    <span>{cust.phone}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="text-end shrink-0">
                            <p className="font-mono font-bold text-sm sm:text-base text-emerald-600 dark:text-emerald-400">
                              {cust.spent}
                            </p>
                            <p className="text-[10px] text-muted-foreground">{t('Total Spent')}</p>
                          </div>
                        </div>

                        {/* Bottom row: Orders & Joined */}
                        <div className="pt-2.5 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs">
                          <div>
                            <span className="text-[10px] text-muted-foreground block">{t('Orders')}</span>
                            <span className="font-semibold text-foreground text-xs">
                              {cust.orders} {t('completed')}
                            </span>
                          </div>
                          <div className="text-end">
                            <span className="text-[10px] text-muted-foreground block">{t('Joined')}</span>
                            <span className="font-medium text-foreground text-xs font-mono">
                              {formatDateTime(cust.joined || cust.created_at, false) || cust.joined || (cust.created_at ? cust.created_at.split(' ')[0] : '-')}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-12 text-center my-auto">
                  <Users className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">{t('No customer data recorded yet')}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Activity Card */}
          <Card className="border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900 flex flex-col">
            <CardHeader className="p-4 sm:p-5 pb-3 sm:pb-4 border-b border-border/40">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Clock className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-sm sm:text-base font-semibold text-foreground">
                      {t('Recent Activity')}
                    </CardTitle>
                    <CardDescription className="text-xs text-muted-foreground mt-0.5">
                      {t('Real-time timeline of store events')}
                    </CardDescription>
                  </div>
                </div>
                <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-300 text-xs font-medium gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {t('Live Feed')}
                </BadgeUI>
              </div>
            </CardHeader>

            <CardContent className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
              {(analytics?.recentActivity && analytics.recentActivity.length > 0) ? (
                <div className="relative max-h-[460px] overflow-y-auto px-1 sm:px-2 py-2">
                  {/* Central Vertical Timeline Line */}
                  <div className="absolute left-1/2 -translate-x-1/2 top-3 bottom-3 w-px bg-zinc-200 dark:bg-zinc-800" />

                  <div className="space-y-4">
                    {analytics.recentActivity.map((activity, idx) => {
                      const isLeft = idx % 2 === 0;
                      const initials = activity.customer_name
                        ? activity.customer_name.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase()
                        : 'OR';
                      const dateDisplay = formatDateTime(activity.date || activity.created_at, false) || activity.date || '';

                      return (
                        <div key={idx} className="relative w-full flex items-start">
                          {/* Timeline Dot on Center Line */}
                          <span className="absolute left-1/2 -translate-x-1/2 top-4 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-white dark:ring-zinc-900 z-10" />

                          {/* Event Card */}
                          <div
                            className={cn(
                              "w-[calc(50%-16px)] p-3 sm:p-3.5 rounded-xl border border-zinc-200/80 bg-white dark:bg-zinc-900/60 dark:border-zinc-800 shadow-2xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors",
                              isLeft ? (isRtl ? "ml-auto" : "mr-auto") : (isRtl ? "mr-auto" : "ml-auto")
                            )}
                          >
                            {/* Card Header: Alternating avatar and name/date */}
                            {isLeft ? (
                              <div className="flex items-center justify-end gap-2.5">
                                <div className="text-right min-w-0">
                                  <p className="font-semibold text-xs sm:text-sm text-foreground truncate">
                                    {activity.customer_name}
                                  </p>
                                  <p className="text-[10px] sm:text-[11px] text-muted-foreground font-mono">
                                    {dateDisplay}
                                  </p>
                                </div>
                                <Avatar className="h-7 w-7 sm:h-8 sm:w-8 shrink-0 border border-zinc-200 dark:border-zinc-800">
                                  <AvatarImage
                                    src={resolveAvatar(activity.avatar)}
                                    alt={activity.customer_name}
                                    className="object-cover"
                                    onError={(e) => {
                                      const target = e.currentTarget as HTMLImageElement;
                                      if (target.src !== defaultAvatar) {
                                        target.src = defaultAvatar;
                                      }
                                    }}
                                  />
                                  <AvatarFallback className="p-0 bg-muted overflow-hidden">
                                    <img src={defaultAvatar} alt={activity.customer_name} className="h-full w-full object-cover" />
                                  </AvatarFallback>
                                </Avatar>
                              </div>
                            ) : (
                              <div className="flex items-center justify-start gap-2.5">
                                <Avatar className="h-7 w-7 sm:h-8 sm:w-8 shrink-0 border border-zinc-200 dark:border-zinc-800">
                                  <AvatarImage
                                    src={resolveAvatar(activity.avatar)}
                                    alt={activity.customer_name}
                                    className="object-cover"
                                    onError={(e) => {
                                      const target = e.currentTarget as HTMLImageElement;
                                      if (target.src !== defaultAvatar) {
                                        target.src = defaultAvatar;
                                      }
                                    }}
                                  />
                                  <AvatarFallback className="p-0 bg-muted overflow-hidden">
                                    <img src={defaultAvatar} alt={activity.customer_name} className="h-full w-full object-cover" />
                                  </AvatarFallback>
                                </Avatar>
                                <div className="text-left min-w-0">
                                  <p className="font-semibold text-xs sm:text-sm text-foreground truncate">
                                    {activity.customer_name}
                                  </p>
                                  <p className="text-[10px] sm:text-[11px] text-muted-foreground font-mono">
                                    {dateDisplay}
                                  </p>
                                </div>
                              </div>
                            )}

                            {/* Description */}
                            <p className="text-[11px] sm:text-xs text-muted-foreground mt-2 leading-relaxed">
                              {activity.description}
                            </p>

                            {/* Footer: Order Badge & Amount */}
                            <div className="mt-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
                              {activity.order_number ? (
                                <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-300 font-mono text-xs">
                                  #{activity.order_number}
                                </BadgeUI>
                              ) : (
                                <span />
                              )}
                              {activity.amount && (
                                <span className="font-mono font-bold text-xs sm:text-sm text-emerald-600 dark:text-emerald-400 shrink-0">
                                  {activity.amount}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center my-auto">
                  <Clock className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">{t('No recent activity recorded yet')}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageTemplate>
  );
}