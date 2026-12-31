import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pagination } from '@/components/ui/pagination';
import { useTranslation } from 'react-i18next';
import { router } from '@inertiajs/react';
import { Users, Calendar, DollarSign, CheckCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getImageUrl } from '@/utils/image-helper';
import { formatSuperadminCurrency } from '@/utils/helpers';

interface ReferredUser {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  created_at: string;
  plan?: {
    id: number;
    name: string;
    price: number;
    yearly_price?: number;
  };
  plan_orders?: Array<{
    id: number;
    billing_cycle: string;
    final_price: number;
    formatted_final_price?: string;
  }>;
  referrals?: Array<{
    id: number;
    amount: number;
    formatted_amount?: string;
    commission_percentage: number;
    created_at: string;
  }>;
}

interface ReferredUsersSectionProps {
  referredUsers?: {
    data: ReferredUser[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
    links: any[];
  };
  userType: string;
}

export default function ReferredUsersSection({
  referredUsers: initialReferredUsers,
  userType,
}: ReferredUsersSectionProps) {
  const { t } = useTranslation();
  const referredUsers = initialReferredUsers || {
    data: [],
    total: 0,
    from: 0,
    to: 0,
    links: [],
    current_page: 1,
    last_page: 1,
    per_page: 10,
  };

  const getTotalCommission = (user: ReferredUser) => {
    return user.referrals?.reduce((total, referral) => total + (Number(referral.amount) || 0), 0) || 0;
  };

  const getTotalCommissionAll = () => {
    return referredUsers.data.reduce((total, user) => total + getTotalCommission(user), 0) || 0;
  };

  const getPlanDisplayInfo = (user: ReferredUser) => {
    if (!user.plan) return null;

    const latestOrder = user.plan_orders?.[0];

    if (latestOrder) {
      const isYearly = latestOrder.billing_cycle === 'yearly';
      return {
        name: user.plan.name,
        price: latestOrder.formatted_final_price || formatSuperadminCurrency(latestOrder.final_price),
        cycle: isYearly ? 'year' : 'month',
      };
    }

    return {
      name: user.plan.name,
      price: formatSuperadminCurrency(user.plan.price),
      cycle: 'month',
    };
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Referred Users */}
        <div className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="absolute top-0 right-0 h-20 w-20 rounded-bl-full bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center pl-3 pb-3 rtl:right-auto rtl:left-0 rtl:rounded-bl-none rtl:rounded-br-full rtl:pl-0 rtl:pr-3">
            <Users className="h-5 w-5 text-emerald-500 dark:text-emerald-400" />
          </div>
          <div className="relative pr-14 rtl:pr-0 rtl:pl-14">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('Total Referred Users')}</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{referredUsers.total}</h3>
          </div>
        </div>

        {/* Users with Plans */}
        <div className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="absolute top-0 right-0 h-20 w-20 rounded-bl-full bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center pl-3 pb-3 rtl:right-auto rtl:left-0 rtl:rounded-bl-none rtl:rounded-br-full rtl:pl-0 rtl:pr-3">
            <CheckCircle className="h-5 w-5 text-blue-500 dark:text-blue-400" />
          </div>
          <div className="relative pr-14 rtl:pr-0 rtl:pl-14">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('Users with Plans')}</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{referredUsers.data.filter((user) => user.plan).length}</h3>
          </div>
        </div>

        {/* Total Commission Earned */}
        <div className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="absolute top-0 right-0 h-20 w-20 rounded-bl-full bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center pl-3 pb-3 rtl:right-auto rtl:left-0 rtl:rounded-bl-none rtl:rounded-br-full rtl:pl-0 rtl:pr-3">
            <DollarSign className="h-5 w-5 text-amber-500 dark:text-amber-400" />
          </div>
          <div className="relative pr-14 rtl:pr-0 rtl:pl-14">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('Total Commission Earned')}</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1 truncate">
              {formatSuperadminCurrency(getTotalCommissionAll())}
            </h3>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">{t('Referred Users List')}</CardTitle>
        </CardHeader>
        <CardContent>
          {referredUsers.data.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-base font-semibold text-muted-foreground mb-2">{t('No referred users yet')}</p>
              <p className="text-sm text-muted-foreground">
                {userType === 'superadmin'
                  ? t('No users have registered using referral codes yet.')
                  : t('Share your referral link to start earning commissions.')}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {referredUsers.data.map((user) => (
                <div key={user.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <Avatar className="h-12 w-12 shrink-0 border border-zinc-200 dark:border-zinc-800">
                        <AvatarImage
                          src={user.avatar ? getImageUrl(user.avatar) : getImageUrl('/storage/media/avatars/avatar.png')}
                          alt={user.name}
                          className="object-cover"
                        />
                        <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                          {(user.name?.charAt(0) || 'U').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{user.name}</p>
                        <p className="text-sm text-muted-foreground truncate mb-1">{user.email}</p>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                          <span className="text-xs text-muted-foreground">
                            {t('Registered')}{' '}
                            {(window as any).appSettings?.formatDateTime?.(user.created_at, false) ||
                              new Date(user.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 sm:gap-6 shrink-0 sm:flex-col sm:items-end sm:gap-2">
                      <div className="text-left sm:text-right">
                        {(() => {
                          const planInfo = getPlanDisplayInfo(user);
                          return planInfo ? (
                            <div>
                              <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10 mb-1.5">
                                {planInfo.name}
                              </span>
                              <p className="text-sm text-muted-foreground">
                                {planInfo.price}/{t(planInfo.cycle)}
                              </p>
                            </div>
                          ) : (
                            <span className="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10">
                              {t('No Plan')}
                            </span>
                          );
                        })()}
                      </div>

                      {getTotalCommission(user) > 0 && (
                        <div className="text-left sm:text-right">
                          <p className="text-sm font-semibold text-green-600">
                            +{formatSuperadminCurrency(getTotalCommission(user))}
                          </p>
                          <p className="text-xs text-muted-foreground">{t('Commission')}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {user.referrals && user.referrals.length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm font-semibold mb-2">{t('Commission History')}</p>
                      <div className="space-y-2">
                        {user.referrals.map((referral) => (
                          <div key={referral.id} className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">
                              {referral.commission_percentage}% {t('commission')}
                            </span>
                            <span className="text-sm font-semibold text-green-600">
                              +{referral.formatted_amount || formatSuperadminCurrency(referral.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {referredUsers.last_page > 1 && (
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow overflow-hidden border">
          <Pagination
            from={referredUsers.from}
            to={referredUsers.to}
            total={referredUsers.total}
            links={referredUsers.links}
            currentPage={referredUsers.current_page}
            lastPage={referredUsers.last_page}
            entityName={t('users')}
            hidePerPage
            onPageChange={(url) => {
              router.visit(url, {
                preserveState: true,
                preserveScroll: true,
                only: ['referredUsers'],
              });
            }}
          />
        </div>
      )}
    </div>
  );
}
