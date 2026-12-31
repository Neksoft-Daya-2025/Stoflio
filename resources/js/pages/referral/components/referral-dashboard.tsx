import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { Copy, Check, Users, DollarSign, TrendingUp, Award, Clock, Mail, Calendar } from 'lucide-react';
import { toast } from '@/components/custom-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getImageUrl } from '@/utils/image-helper';
import { formatSuperadminCurrency } from '@/utils/helpers';

interface ReferralDashboardProps {
  userType: string;
  stats: any;
  referralLink?: string;
  recentReferredUsers?: any[];
}

export default function ReferralDashboard({ userType, stats, referralLink, recentReferredUsers }: ReferralDashboardProps) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const copyReferralLink = async () => {
    if (!referralLink) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(referralLink);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = referralLink;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
      }
      setCopied(true);
      toast.success(t('Referral link copied to clipboard'));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t('Failed to copy link'));
    }
  };

  const getMonthlyReferralsCount = () => {
    if (!stats?.monthlyReferrals) return 0;
    if (typeof stats.monthlyReferrals === 'number') return stats.monthlyReferrals;
    if (typeof stats.monthlyReferrals === 'object') {
      return Object.values(stats.monthlyReferrals).reduce((a: any, b: any) => Number(a) + Number(b), 0);
    }
    return 0;
  };

  const getMonthlyPayoutsTotal = () => {
    if (!stats?.monthlyPayouts) return formatSuperadminCurrency(0);
    if (typeof stats.monthlyPayouts === 'number') return formatSuperadminCurrency(stats.monthlyPayouts);
    if (typeof stats.monthlyPayouts === 'object') {
      const sum = Object.values(stats.monthlyPayouts).reduce((a: any, b: any) => Number(a) + Number(b), 0);
      return formatSuperadminCurrency(sum);
    }
    return formatSuperadminCurrency(0);
  };

  if (userType === 'superadmin') {
    return (
      <div className="space-y-4">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="absolute top-0 right-0 h-20 w-20 rounded-bl-full bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center pl-3 pb-3 rtl:right-auto rtl:left-0 rtl:rounded-bl-none rtl:rounded-br-full rtl:pl-0 rtl:pr-3">
              <Users className="h-5 w-5 text-blue-500 dark:text-blue-400" />
            </div>
            <div className="relative pr-14 rtl:pr-0 rtl:pl-14">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('Total Referral Users')}</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats?.totalReferralUsers ?? 0}</h3>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="absolute top-0 right-0 h-20 w-20 rounded-bl-full bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center pl-3 pb-3 rtl:right-auto rtl:left-0 rtl:rounded-bl-none rtl:rounded-br-full rtl:pl-0 rtl:pr-3">
              <Clock className="h-5 w-5 text-amber-500 dark:text-amber-400" />
            </div>
            <div className="relative pr-14 rtl:pr-0 rtl:pl-14">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('Pending Payouts')}</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats?.pendingPayouts ?? 0}</h3>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="absolute top-0 right-0 h-20 w-20 rounded-bl-full bg-green-50 dark:bg-green-950/30 flex items-center justify-center pl-3 pb-3 rtl:right-auto rtl:left-0 rtl:rounded-bl-none rtl:rounded-br-full rtl:pl-0 rtl:pr-3">
              <DollarSign className="h-5 w-5 text-green-500 dark:text-green-400" />
            </div>
            <div className="relative pr-14 rtl:pr-0 rtl:pl-14">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('Total Commission Paid')}</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1 truncate">
                {formatSuperadminCurrency(stats?.totalCommissionPaid || 0)}
              </h3>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="absolute top-0 right-0 h-20 w-20 rounded-bl-full bg-purple-50 dark:bg-purple-950/30 flex items-center justify-center pl-3 pb-3 rtl:right-auto rtl:left-0 rtl:rounded-bl-none rtl:rounded-br-full rtl:pl-0 rtl:pr-3">
              <TrendingUp className="h-5 w-5 text-purple-500 dark:text-purple-400" />
            </div>
            <div className="relative pr-14 rtl:pr-0 rtl:pl-14">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('Active Companies')}</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats?.topCompanies?.length || 0}</h3>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <Card className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader className="p-6 pb-3 sm:pb-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                  <Award className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="min-w-0">
                  <CardTitle className="text-base font-semibold">{t('Top Referring Companies')}</CardTitle>
                  <CardDescription className="text-xs">{t('Companies with most referrals')}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {stats?.topCompanies && stats.topCompanies.length > 0 ? (
                <div className="space-y-2">
                  {stats.topCompanies.slice(0, 5).map((company: any) => (
                    <div key={company.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar className="h-9 w-9 shrink-0 border border-zinc-200 dark:border-zinc-800">
                          <AvatarImage
                            src={company.avatar ? getImageUrl(company.avatar) : getImageUrl('/storage/media/avatars/avatar.png')}
                            alt={company.name}
                            className="object-cover"
                          />
                          <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                            {(company.name?.charAt(0) || 'C').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{company.name}</p>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Mail className="h-3 w-3 shrink-0" />
                            <span className="truncate">{company.email}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400 justify-end">
                          <Users className="h-3.5 w-3.5" />
                          {company.referral_count}
                        </div>
                        <p className="text-xs text-green-600 dark:text-green-400 font-medium ">
                          {formatSuperadminCurrency(company.total_earned || 0)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <Award className="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-50" />
                  <p className="text-sm font-medium text-muted-foreground">{t('No companies yet')}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader className="p-6 pb-3 sm:pb-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center shrink-0">
                  <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                </div>
                <div className="min-w-0">
                  <CardTitle className="text-base font-semibold">{t('Monthly Performance')}</CardTitle>
                  <CardDescription className="text-xs">{t('This year statistics')}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-5 sm:pt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/30 dark:to-blue-900/20 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-blue-900 dark:text-blue-100">{t('Referral Signups')}</p>
                    <Users className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  </div>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{getMonthlyReferralsCount()}</p>
                  <p className="text-xs text-blue-700 dark:text-blue-300 mt-1 flex items-center gap-1">
                    <Calendar className="h-3 w-3 shrink-0" />
                    {t('Total this year')}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/30 dark:to-green-900/20 border border-green-200 dark:border-green-800">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-green-900 dark:text-green-100">{t('Payouts Processed')}</p>
                    <DollarSign className="h-4 w-4 text-green-600 dark:text-green-400 shrink-0" />
                  </div>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400 truncate">
                    {getMonthlyPayoutsTotal()}
                  </p>
                  <p className="text-xs text-green-700 dark:text-green-300 mt-1 flex items-center gap-1">
                    <Calendar className="h-3 w-3 shrink-0" />
                    {t('Total this year')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="absolute top-0 right-0 h-20 w-20 rounded-bl-full bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center pl-3 pb-3 rtl:right-auto rtl:left-0 rtl:rounded-bl-none rtl:rounded-br-full rtl:pl-0 rtl:pr-3">
            <Users className="h-5 w-5 text-emerald-500 dark:text-emerald-400" />
          </div>
          <div className="relative pr-14 rtl:pr-0 rtl:pl-14">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('Total Referrals')}</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats?.totalReferrals ?? 0}</h3>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="absolute top-0 right-0 h-20 w-20 rounded-bl-full bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center pl-3 pb-3 rtl:right-auto rtl:left-0 rtl:rounded-bl-none rtl:rounded-br-full rtl:pl-0 rtl:pr-3">
            <Users className="h-5 w-5 text-blue-500 dark:text-blue-400" />
          </div>
          <div className="relative pr-14 rtl:pr-0 rtl:pl-14">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('Referred Users')}</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats?.referredUsersCount || 0}</h3>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="absolute top-0 right-0 h-20 w-20 rounded-bl-full bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center pl-3 pb-3 rtl:right-auto rtl:left-0 rtl:rounded-bl-none rtl:rounded-br-full rtl:pl-0 rtl:pr-3">
            <DollarSign className="h-5 w-5 text-amber-500 dark:text-amber-400" />
          </div>
          <div className="relative pr-14 rtl:pr-0 rtl:pl-14">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('Total Earned')}</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1 truncate">
              {formatSuperadminCurrency(stats?.totalEarned || 0)}
            </h3>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="absolute top-0 right-0 h-20 w-20 rounded-bl-full bg-purple-50 dark:bg-purple-950/30 flex items-center justify-center pl-3 pb-3 rtl:right-auto rtl:left-0 rtl:rounded-bl-none rtl:rounded-br-full rtl:pl-0 rtl:pr-3">
            <Award className="h-5 w-5 text-purple-500 dark:text-purple-400" />
          </div>
          <div className="relative pr-14 rtl:pr-0 rtl:pl-14">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('Available Balance')}</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1 truncate">
              {formatSuperadminCurrency(stats?.availableBalance || 0)}
            </h3>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="p-6 pb-3 sm:pb-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                <Copy className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-base font-semibold">{t('Your Referral Link')}</CardTitle>
                <CardDescription className="text-xs">{t('Share and earn commissions')}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-5 sm:pt-6">
            <div className="flex gap-2 min-w-0">
              <Input
                value={referralLink || ''}
                readOnly
                className="flex-1 min-w-0 text-sm"
              />
              <Button
                onClick={copyReferralLink}
                variant="outline"
                size="icon"
                className="shrink-0"
              >
                {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2 p-2 bg-muted/50 rounded-lg">
              {t('Share this link to earn commissions when users sign up and purchase plans')}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="p-6 pb-3 sm:pb-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center shrink-0">
                <Users className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-base font-semibold">{t('Recent Referred Users')}</CardTitle>
                <CardDescription className="text-xs">{t('Latest referrals')}</CardDescription>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs cursor-pointer"
              onClick={() => {
                const el = document.getElementById('referred-users');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            >
              {t('View All')}
            </Button>
          </CardHeader>
          <CardContent className="pt-5 sm:pt-6">
            {recentReferredUsers && recentReferredUsers.length > 0 ? (
              <div className="space-y-2">
                {recentReferredUsers.map((user: any) => (
                  <div key={user.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar className="w-8 h-8 shrink-0 border border-zinc-200 dark:border-zinc-800">
                        <AvatarImage
                          src={user.avatar ? getImageUrl(user.avatar) : getImageUrl('/storage/media/avatars/avatar.png')}
                          alt={user.name}
                          className="object-cover"
                        />
                        <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                          {(user.name?.charAt(0) || 'U').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate">{user.name}</p>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Mail className="h-3 w-3 shrink-0" />
                          <span className="truncate">{user.email}</span>
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0">
                      {user.plan ? (
                        <Badge variant="default" className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 whitespace-nowrap">
                          {user.plan.name}
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-xs whitespace-nowrap">
                          {t('No Plan')}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <Users className="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-50" />
                <p className="text-sm font-medium text-muted-foreground mb-1">{t('No referred users yet')}</p>
                <p className="text-xs text-muted-foreground">{t('Share your link to get started')}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}