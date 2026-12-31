import { useEffect, useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';

type Environment = 'production' | 'sandbox';
type Connection = { environment: Environment; has_credentials: boolean; account_id: string | null; verified_at: string | null; sync_active: false };

export default function AnkorstoreSettings({ platformAdmin = false }: { platformAdmin?: boolean }) {
    const [environment, setEnvironment] = useState<Environment>('production');
    const [connections, setConnections] = useState<Partial<Record<Environment, Connection>>>({});
    const [storeId, setStoreId] = useState<number | null>(null);
    const [clientId, setClientId] = useState('');
    const [clientSecret, setClientSecret] = useState('');
    const [loading, setLoading] = useState(!platformAdmin);
    const [busy, setBusy] = useState(false);
    const [loadError, setLoadError] = useState('');
    const [message, setMessage] = useState('');
    const [confirmRemove, setConfirmRemove] = useState(false);
    const connection = connections[environment];
    const disabled = loading || busy || !storeId || Boolean(loadError);

    useEffect(() => {
        if (platformAdmin) return;
        const controller = new AbortController();
        axios.get(route('settings.ankorstore.index'), { signal: controller.signal })
            .then(({ data }) => {
                setStoreId(data.store_id);
                setConnections(Object.fromEntries((data.connections as Connection[]).map(item => [item.environment, item])));
            })
            .catch(error => { if (!axios.isCancel(error)) setLoadError('Could not load Ankorstore settings. Reload this page to try again.'); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [platformAdmin]);

    async function act(action: 'save' | 'test' | 'disconnect') {
        setBusy(true); setMessage('');
        try {
            const payload = { store_id: storeId, environment, ...(action === 'save' ? { client_id: clientId || null, client_secret: clientSecret || null } : {}) };
            const response = action === 'disconnect'
                ? await axios.delete(route('settings.ankorstore.disconnect'), { data: payload })
                : await axios.post(route(`settings.ankorstore.${action}`), payload);
            setConnections(previous => ({ ...previous, [environment]: action === 'disconnect' ? undefined : response.data.connection }));
            setClientId(''); setClientSecret(''); setConfirmRemove(false); setMessage(response.data.message);
        } catch (error) {
            const data = axios.isAxiosError(error) ? error.response?.data : undefined;
            setMessage((data?.errors ? Object.values(data.errors).flat().join(' ') : '') || data?.message || 'Request failed. Please try again.');
            if (action === 'test') setConnections(previous => previous[environment] ? { ...previous, [environment]: { ...previous[environment]!, verified_at: null, account_id: null } } : previous);
        } finally { setBusy(false); }
    }

    return <div className="max-w-2xl space-y-5">
        <Card><CardContent className="space-y-4 pt-6">
            <h2 className="text-xl font-semibold">Connect Ankorstore</h2>
            {platformAdmin ? <p>Ankorstore credentials belong to individual stores. Open a company’s store account to configure its connection.</p> : <>
                <p className="text-sm text-muted-foreground">Connect your brand account to prepare for catalogue, stock and wholesale order integration. Credentials are encrypted and never displayed after saving.</p>
                <p className="rounded-md border bg-muted/40 p-3 text-sm">Connection setup only. Saving or testing credentials does not publish products, change stock or sync orders.</p>
                <p className="text-sm">Create an application in your Ankorstore account’s Integrations area, then save its client ID and client secret here. Use separate sandbox credentials for testing. <a className="underline" href="https://ankorstore.github.io/api-docs/" target="_blank" rel="noopener noreferrer">Ankorstore setup guide</a></p>
                {loading && <p role="status">Loading connection…</p>}
                {loadError && <p role="alert" className="text-sm text-destructive">{loadError}</p>}
                <div className="space-y-2"><Label htmlFor="ankorstore-environment">Environment</Label>
                    <select id="ankorstore-environment" className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={environment} disabled={disabled}
                        onChange={event => { setEnvironment(event.target.value as Environment); setClientId(''); setClientSecret(''); setMessage(''); setConfirmRemove(false); }}>
                        <option value="production">Production</option><option value="sandbox">Sandbox</option>
                    </select>
                </div>
                <p className="text-sm font-medium">{connection?.verified_at ? 'Account access verified' : connection?.has_credentials ? 'Credentials saved · not verified' : 'Not connected'}</p>
                <form className="space-y-4" onSubmit={event => { event.preventDefault(); void act('save'); }}>
                    <div className="space-y-2"><Label htmlFor="ankorstore-client-id">Client ID</Label><Input id="ankorstore-client-id" type="password" autoComplete="new-password" spellCheck={false} maxLength={255} value={clientId} disabled={disabled} placeholder={connection?.has_credentials ? 'Saved securely · leave blank to keep' : 'Your Ankorstore application client ID'} onChange={event => setClientId(event.target.value)} /></div>
                    <div className="space-y-2"><Label htmlFor="ankorstore-client-secret">Client secret</Label><Input id="ankorstore-client-secret" type="password" autoComplete="new-password" spellCheck={false} maxLength={4096} value={clientSecret} disabled={disabled} placeholder={connection?.has_credentials ? 'Saved securely · leave blank to keep' : 'Your Ankorstore application client secret'} onChange={event => setClientSecret(event.target.value)} /></div>
                    <div className="flex flex-wrap gap-2"><Button type="submit" disabled={disabled}>{busy ? 'Working…' : 'Save setup'}</Button><Button type="button" variant="outline" disabled={disabled || !connection?.has_credentials || Boolean(clientId || clientSecret)} onClick={() => void act('test')}>Test saved credentials</Button></div>
                    {(clientId || clientSecret) && <p className="text-xs text-muted-foreground">Save new credentials before testing them.</p>}
                </form>
                {connection?.has_credentials && (confirmRemove ? <div className="space-y-2 border-t pt-3"><p className="text-sm">Remove the saved {environment} credentials for this store?</p><div className="flex gap-2"><Button variant="destructive" disabled={disabled} onClick={() => void act('disconnect')}>Remove credentials</Button><Button variant="outline" disabled={disabled} onClick={() => setConfirmRemove(false)}>Cancel</Button></div></div> : <Button variant="ghost" disabled={disabled} onClick={() => setConfirmRemove(true)}>Disconnect</Button>)}
                {message && <p role="status" aria-live="polite" className="text-sm">{message}</p>}
            </>}
        </CardContent></Card>
    </div>;
}
