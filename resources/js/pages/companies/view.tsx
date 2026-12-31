import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useTranslation } from 'react-i18next';
import { Building2, Mail, Lock, Calendar, CreditCard } from 'lucide-react';
import BadgeUI from '@/components/badge-ui';

interface ViewProps {
    record: any;
}

export default function View({ record }: ViewProps) {
    const { t } = useTranslation();

    const formatDate = (dateString?: string) => {
        if (!dateString) return '-';
        if (window.appSettings?.formatDateTimeSimple) {
            return window.appSettings.formatDateTimeSimple(dateString, false);
        }
        if (window.appSettings?.formatDateTime) {
            return window.appSettings.formatDateTime(dateString, false);
        }
        return new Date(dateString).toLocaleDateString();
    };

    return (
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto overflow-x-hidden p-0 sm:p-0 gap-0">
            <DialogHeader className="px-6 pt-6 pb-4 border-b">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                        <Building2 className="h-5 w-5 text-primary" />
                    </div>
                    <DialogTitle className="text-xl font-semibold">{t('Company Details')}</DialogTitle>
                </div>
            </DialogHeader>

            <div className="px-6 py-4 pb-6 space-y-4">
                {/* Name & Email */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="min-w-0">
                        <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                            <Building2 className="h-4 w-4" />
                            {t('Company Name')}
                        </label>
                        <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white break-words">{record.name || '-'}</p>
                    </div>
                    <div className="min-w-0">
                        <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            {t('Email')}
                        </label>
                        <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white break-all">{record.email || '-'}</p>
                    </div>
                </div>

                {/* Status & Created At */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                            <Lock className="h-4 w-4" />
                            {t('Status')}
                        </label>
                        <div className="mt-1">
                            <BadgeUI
                                className={
                                    record.status === 'active'
                                        ? 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-500/15 dark:text-green-400 dark:ring-green-500/35'
                                        : 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/15 dark:text-red-400 dark:ring-red-500/35'
                                }
                            >
                                {record.status === 'active' ? t('Active') : t('Inactive')}
                            </BadgeUI>
                        </div>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            {t('Created At')}
                        </label>
                        <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                            {formatDate(record.created_at)}
                        </p>
                    </div>
                </div>

                {/* Plan Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                            <CreditCard className="h-4 w-4" />
                            {t('Plan')}
                        </label>
                        <div className="mt-1">
                            <BadgeUI className="bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/35 capitalize">
                                {record.plan_name || t('No Plan')}
                            </BadgeUI>
                        </div>
                    </div>
                    {record.plan_expiry_date && (
                        <div>
                            <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                {t('Plan Expires')}
                            </label>
                            <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                                {formatDate(record.plan_expiry_date)}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </DialogContent>
    );
}
