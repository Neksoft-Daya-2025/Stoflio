import InputError from '@/components/input-error';
import { PageTemplate } from '@/components/page-template';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { router, usePage } from '@inertiajs/react';
import React, { FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface TaxData {
    id: number;
    name: string;
    rate: number | string;
    type: 'percentage' | 'fixed';
    region?: string;
    priority?: number | string;
    compound?: boolean;
    is_active?: boolean;
}

interface EditTaxProps {
    tax: TaxData;
    currencySymbol?: string;
    errors: Record<string, string>;
    [key: string]: unknown;
}

export default function EditTax() {
    const { t } = useTranslation();
    const { tax, currencySymbol = '$', errors = {} } = usePage<EditTaxProps>().props;

    const [formData, setFormData] = useState({
        name: tax?.name || '',
        rate: tax?.rate ? String(tax.rate) : '',
        type: tax?.type || 'percentage',
        region: tax?.region || '',
        priority: tax?.priority ? String(tax.priority) : '1',
        compound: tax?.compound || false,
        is_active: tax?.is_active !== undefined ? tax.is_active : true,
    });

    // Sync form data if tax prop changes
    useEffect(() => {
        if (tax) {
            setFormData({
                name: tax.name || '',
                rate: String(tax.rate) || '',
                type: tax.type || 'percentage',
                region: tax.region || '',
                priority: String(tax.priority) || '1',
                compound: !!tax.compound,
                is_active: tax.is_active !== undefined ? tax.is_active : true,
            });
        }
    }, [tax]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSwitchChange = (checked: boolean) => {
        setFormData((prev) => ({ ...prev, is_active: checked }));
    };

    const handleCompoundChange = (value: string) => {
        setFormData((prev) => ({ ...prev, compound: value === 'yes' }));
    };

    const handleSubmit = (e?: FormEvent) => {
        if (e) e.preventDefault();
        router.put(route('tax.update', tax.id), formData);
    };

    return (
        <PageTemplate
            title={t('Edit Tax Rule')}
            description={t('Modify existing tax rule details')}
            url="/tax/edit"
            backUrl={route('tax.index')}
            breadcrumbs={[
                { title: t('Dashboard'), href: route('dashboard') },
                { title: t('Product Management'), href: route('tax.index') },
                { title: t('Tax'), href: route('tax.index') },
                { title: t('Edit Tax Rule') },
            ]}
        >
            <form noValidate onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>{t('Tax Rule Information')}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 gap-4">
                            <div className="mb-4 grid gap-1">
                                <Label htmlFor="name" required>
                                    {t('Tax Name')}
                                </Label>
                                <Input
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder={t('Enter tax name')}
                                    aria-invalid={!!errors.name}
                                />
                                <InputError message={errors.name} />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="mb-4 grid gap-1">
                                <Label htmlFor="type" required>
                                    {t('Tax Type')}
                                </Label>
                                <Select
                                    key={tax ? `type-${tax.id}` : 'type-new'}
                                    value={formData.type}
                                    onValueChange={(value) => handleSelectChange('type', value)}
                                >
                                    <SelectTrigger aria-invalid={!!errors.type}>
                                        <SelectValue placeholder={t('Select tax type')} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="percentage">{t('Percentage')}</SelectItem>
                                        <SelectItem value="fixed">{t('Fixed Amount')}</SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.type} />
                            </div>
                            <div className="mb-4 grid gap-1">
                                <Label htmlFor="rate" required>
                                    {t('Tax Rate')} ({formData.type === 'percentage' ? '%' : currencySymbol})
                                </Label>
                                <Input
                                    id="rate"
                                    name="rate"
                                    type="number"
                                    step="0.01"
                                    value={formData.rate}
                                    onChange={handleChange}
                                    placeholder="0.00"
                                    aria-invalid={!!errors.rate}
                                />
                                <InputError message={errors.rate} />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="mb-4 grid gap-1">
                                <Label htmlFor="priority">{t('Priority')}</Label>
                                <Input
                                    id="priority"
                                    name="priority"
                                    type="number"
                                    value={formData.priority}
                                    onChange={handleChange}
                                    placeholder="1"
                                    aria-invalid={!!errors.priority}
                                />
                                <InputError message={errors.priority} />
                            </div>
                            <div className="mb-4 grid gap-1">
                                <Label htmlFor="compound">{t('Compound Tax')}</Label>
                                <Select
                                    key={tax ? `compound-${tax.id}` : 'compound-new'}
                                    value={formData.compound ? 'yes' : 'no'}
                                    onValueChange={(value) => handleCompoundChange(value)}
                                >
                                    <SelectTrigger aria-invalid={!!errors.compound}>
                                        <SelectValue placeholder={t('Select option')} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="no">{t('No')}</SelectItem>
                                        <SelectItem value="yes">{t('Yes')}</SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.compound} />
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <Label>{t('Tax Status')}</Label>
                                <p className="text-muted-foreground text-sm">{t('Enable or disable tax rule')}</p>
                            </div>
                            <Switch checked={formData.is_active} onCheckedChange={handleSwitchChange} />
                        </div>
                    </CardContent>
                </Card>

                {/* Action Button Below the Card */}
                <div className="flex items-center justify-end pt-2">
                    <Button type="submit">{t('Update')}</Button>
                </div>
            </form>
        </PageTemplate>
    );
}
