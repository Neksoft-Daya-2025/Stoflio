import { PageTemplate } from '@/components/page-template';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { type NavItem } from '@/types';
import { useEffect, useRef, useState } from 'react';
import { BarChart3, DollarSign, Users, Settings as SettingsIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePage, router } from '@inertiajs/react';
import ReferralDashboard from './components/referral-dashboard';
import ReferredUsersSection from './components/referred-users-section';
import PayoutRequests from './components/payout-requests';
import ReferralSettings from './components/referral-settings';
import { hasPermission } from '@/utils/authorization';

export default function Referral() {
  const { t } = useTranslation();
  const { props } = usePage<any>();
  const { userType, settings, stats, payoutRequests, referralLink, recentReferredUsers, auth } = props as any;
  const [activeSection, setActiveSection] = useState('dashboard');

  const breadcrumbs = [
    { title: t('Dashboard'), href: route('dashboard') },
    { title: t('Referral Program') },
  ];

  const permissions = auth?.permissions || [];
  const canManagePayout = hasPermission(permissions, 'manage-payout-referral') || userType === 'superadmin' || userType === 'company';

  const sidebarNavItems: any[] = [
    {
      title: t('Dashboard'),
      href: '#dashboard',
      icon: <BarChart3 className="h-4 w-4 mr-2" />,
    },
    {
      title: t('Referred Users'),
      href: '#referred-users',
      icon: <Users className="h-4 w-4 mr-2" />,
    },
    ...(canManagePayout ? [{
      title: t('Payout Requests'),
      href: '#payout-requests',
      icon: <DollarSign className="h-4 w-4 mr-2" />,
    }] : []),
    ...(userType === 'superadmin' ? [{
      title: t('Settings'),
      href: '#settings',
      icon: <SettingsIcon className="h-4 w-4 mr-2" />,
    }] : []),
  ];

  const dashboardRef = useRef<HTMLDivElement>(null);
  const referredUsersRef = useRef<HTMLDivElement>(null);
  const payoutRequestsRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (window.innerWidth < 1024) {
        return;
      }

      const scrollPosition = window.scrollY + 100;

      const dashboardPosition = dashboardRef.current?.offsetTop || 0;
      const referredUsersPosition = referredUsersRef.current?.offsetTop || 0;
      const payoutRequestsPosition = payoutRequestsRef.current?.offsetTop || 0;
      const settingsPosition = settingsRef.current?.offsetTop || 0;

      if (userType === 'superadmin' && settingsPosition > 0 && scrollPosition >= settingsPosition) {
        setActiveSection('settings');
      } else if (payoutRequestsPosition > 0 && scrollPosition >= payoutRequestsPosition) {
        setActiveSection('payout-requests');
      } else if (referredUsersPosition > 0 && scrollPosition >= referredUsersPosition) {
        setActiveSection('referred-users');
      } else {
        setActiveSection('dashboard');
      }
    };

    window.addEventListener('scroll', handleScroll);

    const hash = window.location.hash.replace('#', '');
    if (hash) {
      const element = document.getElementById(hash);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        setActiveSection(hash);
      }
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [userType]);

  const handleNavClick = (href: string) => {
    if (href.startsWith('#')) {
      const id = href.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        setActiveSection(id);
      }
    } else {
      router.visit(href);
    }
  };

  return (
    <PageTemplate
      title={t('Referral Program')}
      description={t("Manage your referral program.")}
      url="/referral"
      breadcrumbs={breadcrumbs}
    >
      {/* Mobile: horizontal scrollable button row */}
      <div className="flex gap-1 overflow-x-auto pb-2 mb-4 lg:hidden">
        {sidebarNavItems.map((item) => (
          <Button
            key={item.href}
            variant="ghost"
            size="sm"
            className={cn('shrink-0 whitespace-nowrap text-xs', {
              'bg-muted font-semibold': activeSection === item.href.replace('#', ''),
            })}
            onClick={() => handleNavClick(item.href)}
          >
            {item.icon}
            {item.title}
          </Button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Desktop sidebar */}
        <div className="hidden lg:block w-56 xl:w-60 shrink-0">
          <div className="bg-white dark:bg-gray-900 rounded-lg border shadow p-3 sticky top-4 flex flex-col gap-2">
            {sidebarNavItems.map((item) => (
              <Button
                key={item.href}
                variant="ghost"
                className={cn('w-full justify-start text-sm h-auto py-2 px-3', {
                  'bg-muted font-semibold': activeSection === item.href.replace('#', ''),
                })}
                onClick={() => handleNavClick(item.href)}
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="whitespace-normal text-left leading-tight">{item.title}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Content sections */}
        <div className="flex-1 min-w-0">
          <section id="dashboard" ref={dashboardRef} className="mb-8">
            <h2 className="text-xl font-semibold mb-4">{t('Dashboard')}</h2>
            <ReferralDashboard
              userType={userType}
              stats={stats}
              referralLink={referralLink}
              recentReferredUsers={recentReferredUsers}
            />
          </section>

          <section id="referred-users" ref={referredUsersRef} className="mb-8">
            <h2 className="text-xl font-semibold mb-4">{t('Referred Users')}</h2>
            <ReferredUsersSection
              referredUsers={props.referredUsers}
              userType={userType}
            />
          </section>

          {canManagePayout && (
            <section id="payout-requests" ref={payoutRequestsRef} className="mb-8">
              <h2 className="text-xl font-semibold mb-4">{t('Payout Requests')}</h2>
              <PayoutRequests
                userType={userType}
                payoutRequests={payoutRequests}
                settings={settings}
                stats={stats}
              />
            </section>
          )}

          {userType === 'superadmin' && (
            <section id="settings" ref={settingsRef} className="mb-8">
              <h2 className="text-xl font-semibold mb-4">{t('Settings')}</h2>
              <ReferralSettings settings={settings} />
            </section>
          )}
        </div>
      </div>
    </PageTemplate>
  );
}