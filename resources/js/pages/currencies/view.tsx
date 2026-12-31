import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useTranslation } from 'react-i18next';
import { Coins, Code, DollarSign, Calendar, FileText, CheckCircle2 } from 'lucide-react';
import BadgeUI from '@/components/badge-ui';

interface ViewProps {
    record: any;
}

export default function View({ record }: ViewProps) {
    const { t } = useTranslation();

    const formatDate = (dateString?: string) => {
        if (!dateString) return '-';
        const appSettings = (window as any).appSettings;
        if (appSettings?.formatDateTimeSimple) {
            return appSettings.formatDateTimeSimple(dateString, false);
        }
        if (appSettings?.formatDateTime) {
            return appSettings.formatDateTime(dateString, false);
        }
        return new Date(dateString).toLocaleDateString();
    };

    return (
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto p-0 sm:p-0 gap-0" onOpenAutoFocus={(e) => e.preventDefault()}>
            <DialogHeader className="px-6 pt-6 pb-4 border-b">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                        <Coins className="h-5 w-5 text-primary" />
                    </div>
                    <DialogTitle className="text-xl font-semibold">{t('Currency Details')}</DialogTitle>
                </div>
            </DialogHeader>

            <div className="px-6 py-4 pb-6 space-y-4">
                {/* Name & Code */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                            <Coins className="h-4 w-4" />
                            {t('Currency Name')}
                        </label>
                        <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">{record.name || '-'}</p>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                            <Code className="h-4 w-4" />
                            {t('Currency Code')}
                        </label>
                        <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">{record.code || '-'}</p>
                    </div>
                </div>

                {/* Symbol & Default Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                            <DollarSign className="h-4 w-4" />
                            {t('Currency Symbol')}
                        </label>
                        <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">{record.symbol || '-'}</p>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4" />
                            {t('Default')}
                        </label>
                        <div className="mt-1">
                            <BadgeUI
                                className={
                                    record.is_default
                                        ? 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-500/15 dark:text-green-400 dark:ring-green-500/35'
                                        : 'bg-gray-50 text-gray-700 ring-gray-600/20 dark:bg-gray-500/15 dark:text-gray-400 dark:ring-gray-500/35'
                                }
                            >
                                {record.is_default ? t('Yes') : t('No')}
                            </BadgeUI>
                        </div>
                    </div>
                </div>

                {/* Description */}
                <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        {t('Description')}
                    </label>
                    <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white whitespace-pre-wrap">
                        {record.description || '-'}
                    </p>
                </div>

                {/* Created At & Updated At */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            {t('Created At')}
                        </label>
                        <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                            {formatDate(record.created_at)}
                        </p>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            {t('Updated At')}
                        </label>
                        <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                            {formatDate(record.updated_at)}
                        </p>
                    </div>
                </div>
            </div>
        </DialogContent>
    );
}
