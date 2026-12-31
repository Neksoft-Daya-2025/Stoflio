import { DutchAddressInput } from '@/components/ui/dutch-address-input';
import { useState, type FormEvent } from 'react';
import axios from 'axios';
import { UserPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export interface POSCustomer { id: string | number; name: string; email?: string; phone?: string }

export default function AddCustomerDialog({ onCreated }: { onCreated: (customer: POSCustomer) => void }) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const emptyFields = { first_name: '', last_name: '', email: '', phone: '', company_name: '', vat_number: '', address: '', city: '', postal_code: '', country: '' };
    const [fields, setFields] = useState(emptyFields);
    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (saving) return;
        setSaving(true); setErrors({});
        try {
            const { address, city, postal_code, country, ...customer } = fields;
            const response = await axios.post(route('customers.store'), {
                ...customer, pos_quick_add: true,
                billing_address: [address, city, postal_code, country].some(value => value.trim()) ? { address, city, postal_code, country } : null,
                is_active: true, email_marketing: false, sms_notifications: false, order_updates: false,
            }, { headers: { Accept: 'application/json' } });
            onCreated(response.data.customer);
            setOpen(false);
            setFields(emptyFields);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                const validation = error.response?.data?.errors;
                setErrors(validation ? Object.fromEntries(Object.entries(validation).map(([key, value]) => [key, Array.isArray(value) ? String(value[0]) : String(value)])) : { form: error.response?.data?.message || t('Could not create customer. Please try again.') });
            } else setErrors({ form: t('Could not create customer. Please try again.') });
        } finally { setSaving(false); }
    };
    return <Dialog open={open} onOpenChange={value => { if (!saving) { setOpen(value); setErrors({}); } }}>
        <DialogTrigger asChild><Button variant="outline"><UserPlus aria-hidden="true" className="size-4" />{t('Add customer')}</Button></DialogTrigger>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader><DialogTitle>{t('Add customer')}</DialogTitle><DialogDescription>{t('All fields are optional. Saving selects this customer for the current sale.')}</DialogDescription></DialogHeader>
            <form onSubmit={submit} className="space-y-4">
                {([['first_name', 'First name'], ['last_name', 'Last name'], ['email', 'Email address'], ['phone', 'Phone']] as const).map(([key, label]) => <div key={key} className="space-y-2">
                    <label htmlFor={`pos-customer-${key}`} className="text-sm font-medium">{t(label)}</label>
                    <Input id={`pos-customer-${key}`} type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'} maxLength={key === 'phone' ? 20 : 255} autoComplete={{first_name:'given-name',last_name:'family-name',email:'email',phone:'tel'}[key]} disabled={saving} value={fields[key]} onChange={event => setFields({ ...fields, [key]: event.target.value })} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `pos-customer-${key}-error` : undefined} />
                    {errors[key] && <p id={`pos-customer-${key}-error`} role="alert" className="text-sm text-destructive">{errors[key]}</p>}
                </div>)}
                <fieldset className="space-y-4 rounded-md border p-4">
                    <legend className="px-1 text-sm font-semibold">{t('Company and billing details (optional)')}</legend>
                    {([['company_name', 'Company name', 'organization', 255], ['vat_number', 'VAT number', 'off', 100], ['address', 'Address', 'street-address', 1000], ['city', 'City', 'address-level2', 255], ['postal_code', 'Postal code', 'postal-code', 100], ['country', 'Country', 'country-name', 100]] as const).map(([key, label, autocomplete, maxLength]) => {
                        const errorKey = ['address', 'city', 'postal_code', 'country'].includes(key) ? `billing_address.${key}` : key;
                        return <div key={key} className="space-y-2">
                            <label htmlFor={`pos-customer-${key}`} className="text-sm font-medium">{t(label)}</label>
                            {key === "address" ? <DutchAddressInput id="pos-customer-address" value={fields.address} maxLength={1000} disabled={saving} aria-invalid={!!errors[errorKey]} aria-describedby={errors[errorKey] ? "pos-customer-address-error" : undefined} onValue={address => setFields(prev => ({ ...prev, address }))} onSelect={address => setFields(prev => ({ ...prev, ...address }))} /> : <Input id={`pos-customer-${key}`} value={fields[key]} maxLength={maxLength} autoComplete={autocomplete} disabled={saving} onChange={event => setFields({ ...fields, [key]: event.target.value })} aria-invalid={!!errors[errorKey]} aria-describedby={errors[errorKey] ? `pos-customer-${key}-error` : undefined} />}
                            {errors[errorKey] && <p id={`pos-customer-${key}-error`} role="alert" className="text-sm text-destructive">{errors[errorKey]}</p>}
                        </div>;
                    })}
                </fieldset>
                {errors.form && <p role="alert" className="text-sm text-destructive">{errors.form}</p>}
                <div className="flex justify-end gap-2"><Button type="button" variant="outline" disabled={saving} onClick={() => setOpen(false)}>{t('Cancel')}</Button><Button type="submit" disabled={saving}>{saving ? t('Saving…') : t('Save and select customer')}</Button></div>
            </form>
        </DialogContent>
    </Dialog>;
}
