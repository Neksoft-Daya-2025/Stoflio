import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useTranslation } from 'react-i18next';
import { FolderTree, Tag, Hash, FileText, Calendar, CheckCircle2, XCircle } from 'lucide-react';
import BadgeUI from '@/components/badge-ui';

interface ViewProps {
    record: any;
}

export default function View({ record }: ViewProps) {
    const { t } = useTranslation();

    const formatDate = (dateString?: string) => {
        if (!dateString) return '-';
        if ((window as any).appSettings?.formatDateTimeSimple) {
            return (window as any).appSettings.formatDateTimeSimple(dateString, false);
        }
        if ((window as any).appSettings?.formatDateTime) {
            return (window as any).appSettings.formatDateTime(dateString, false);
        }
        return new Date(dateString).toLocaleDateString();
    };

    return (
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto p-0 sm:p-0 gap-0" onOpenAutoFocus={(e) => e.preventDefault()}>
            <DialogHeader className="px-6 pt-6 pb-4 border-b">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                        <FolderTree className="h-5 w-5 text-primary" />
                    </div>
                    <DialogTitle className="text-xl font-semibold">{t('Category Details')}</DialogTitle>
                </div>
            </DialogHeader>

            <div className="px-6 py-4 pb-6 space-y-5">
                {/* Name & Slug */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Tag className="h-4 w-4" />
                            {t('Category Name')}
                        </label>
                        <p className="mt-1 text-sm font-semibold text-foreground">{record?.name || '-'}</p>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Hash className="h-4 w-4" />
                            {t('Slug')}
                        </label>
                        <div className="mt-1">
                            <span className="font-mono text-xs bg-muted text-foreground px-2 py-1 rounded border">
                                {record?.slug ? `/${record.slug}` : '-'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Status & Total Posts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            {record?.is_active ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                            ) : (
                                <XCircle className="h-4 w-4 text-rose-500" />
                            )}
                            {t('Status')}
                        </label>
                        <div className="mt-1.5">
                            <BadgeUI
                                className={
                                    record?.is_active
                                        ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/35'
                                        : 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-400 dark:ring-rose-500/35'
                                }
                            >
                                {record?.is_active ? t('Active') : t('Inactive')}
                            </BadgeUI>
                        </div>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            {t('Total Posts')}
                        </label>
                        <div className="mt-1.5">
                            <BadgeUI className="bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/35">
                                {t('{{count}} Posts', { count: record?.post_count ?? 0 })}
                            </BadgeUI>
                        </div>
                    </div>
                </div>

                {/* Created Date */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            {t('Created At')}
                        </label>
                        <p className="mt-1 text-sm font-medium text-foreground">
                            {formatDate(record?.created_at)}
                        </p>
                    </div>
                </div>

                {/* Description */}
                <div>
                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        {t('Description')}
                    </label>
                    <div className="mt-2 rounded-lg border bg-muted/30 p-3 text-sm text-foreground">
                        {record?.description ? (
                            <p className="whitespace-pre-wrap leading-relaxed">{record.description}</p>
                        ) : (
                            <p className="text-muted-foreground italic">{t('No description provided.')}</p>
                        )}
                    </div>
                </div>
            </div>
        </DialogContent>
    );
}
