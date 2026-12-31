import { useEffect, useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';

type Mode = 'supplier' | 'dropshipping';
type Connection = { mode: Mode; has_token: boolean; channel_id: string; account_name: string | null; verified_at: string | null; sync_active: false };
const options: { mode: Mode; title: string; description: string; url: string; steps: string }[] = [
  { mode: 'supplier', title: 'Sell on Orderchamp', description: 'Connect your supplier account to prepare for exporting selected products and receiving wholesale orders.', url: 'https://developers.orderchamp.com/authentication', steps: 'Create a supplier account, then generate an access token in Orderchamp’s API settings. Allow account access to test the token.' },
  { mode: 'dropshipping', title: 'Source from Orderchamp', description: 'Connect your retailer account to prepare for importing selected dropshipping products and sending fulfilment orders.', url: 'https://developers.orderchamp.com/dropshipping-integration', steps: 'Create a retailer account and ask Orderchamp to enable a custom dropshipping integration. Save the issued access token and channel ID here.' },
];

export default function OrderchampSettings({ platformAdmin = false }: { platformAdmin?: boolean }) {
  const [connections, setConnections] = useState<Partial<Record<Mode, Connection>>>({});
  const [tokens, setTokens] = useState<Record<Mode, string>>({ supplier: '', dropshipping: '' });
  const [channel, setChannel] = useState('');
  const [storeId, setStoreId] = useState<number | null>(null);
  const [loading, setLoading] = useState(!platformAdmin);
  const [busy, setBusy] = useState<Mode | null>(null);
  const [loadError, setLoadError] = useState('');
  const [messages, setMessages] = useState<Partial<Record<Mode, string>>>({});
  const [confirmRemove, setConfirmRemove] = useState<Mode | null>(null);

  useEffect(() => {
    if (platformAdmin) return;
    const controller = new AbortController();
    axios.get(route('settings.orderchamp.index'), { signal: controller.signal })
      .then(({ data }) => {
        const entries: Connection[] = data.connections;
        setStoreId(data.store_id);
        setConnections(Object.fromEntries(entries.map(item => [item.mode, item])));
        setChannel(entries.find(item => item.mode === 'dropshipping')?.channel_id ?? '');
      })
      .catch(error => { if (!axios.isCancel(error)) setLoadError('Could not load Orderchamp settings. Reload this page to try again.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [platformAdmin]);

  async function act(mode: Mode, action: 'save' | 'test' | 'disconnect') {
    setBusy(mode);
    setMessages(previous => ({ ...previous, [mode]: '' }));
    try {
      const payload = { mode, store_id: storeId, ...(action === 'save' ? { access_token: tokens[mode] || null, ...(mode === 'dropshipping' ? { channel_id: channel || null } : {}) } : {}) };
      const response = action === 'disconnect'
        ? await axios.delete(route('settings.orderchamp.disconnect'), { data: payload })
        : await axios.post(route(`settings.orderchamp.${action}`), payload);
      setConnections(previous => ({ ...previous, [mode]: action === 'disconnect' ? undefined : response.data.connection }));
      if (action !== 'test') setTokens(previous => ({ ...previous, [mode]: '' }));
      if (action === 'disconnect' && mode === 'dropshipping') setChannel('');
      setMessages(previous => ({ ...previous, [mode]: response.data.message }));
      setConfirmRemove(null);
    } catch (error) {
      const data = axios.isAxiosError(error) ? error.response?.data : undefined;
      const validation = data?.errors ? Object.values(data.errors).flat().join(' ') : '';
      setMessages(previous => ({ ...previous, [mode]: validation || data?.message || 'Request failed. Please try again.' }));
      if (action === 'test') setConnections(previous => previous[mode] ? { ...previous, [mode]: { ...previous[mode]!, verified_at: null, account_name: null } } : previous);
    } finally {
      setBusy(null);
    }
  }

  return <div className="space-y-5">
    <div><h2 className="text-xl font-semibold">Orderchamp</h2><p className="text-sm text-muted-foreground">Prepare both connections for your store. Credentials are stored separately and never displayed after saving.</p></div>
    {platformAdmin ? <Card><CardContent className="pt-6"><p>Orderchamp accounts belong to individual stores. Open a company’s store account to configure its supplier and dropshipping connections.</p></CardContent></Card> : <>
      <p className="rounded-md border bg-muted/40 p-4 text-sm">Connection setup only. Product, inventory, order and fulfilment syncing is not activated by saving or verifying credentials.</p>
      {loadError && <p role="alert" className="text-sm text-destructive">{loadError}</p>}
      {loading && <p role="status">Loading connections…</p>}
      <div className="grid gap-5 xl:grid-cols-2">{options.map(option => {
        const connection = connections[option.mode];
        const disabled = loading || !storeId || Boolean(loadError) || busy !== null;
        return <Card key={option.mode}><CardContent className="space-y-4 pt-6">
          <div><h3 className="font-semibold">{option.title}</h3><p className="mt-1 text-sm text-muted-foreground">{option.description}</p></div>
          <p className="text-sm font-medium">{connection?.verified_at ? `Account verified: ${connection.account_name}` : connection?.has_token ? 'Credentials saved · not verified' : 'Not connected'}</p>
          <p className="text-sm">{option.steps} <a className="underline" href={option.url} target="_blank" rel="noopener noreferrer">Setup guide</a></p>
          <form className="space-y-4" onSubmit={event => { event.preventDefault(); void act(option.mode, 'save'); }}>
            <div className="space-y-2"><Label htmlFor={`orderchamp-${option.mode}-token`}>Access token</Label><Input id={`orderchamp-${option.mode}-token`} type="password" autoComplete="new-password" spellCheck={false} value={tokens[option.mode]} disabled={disabled} maxLength={4096} placeholder={connection?.has_token ? 'Saved securely · leave blank to keep' : 'Add when your account is ready'} onChange={event => setTokens(previous => ({ ...previous, [option.mode]: event.target.value }))} /></div>
            {option.mode === 'dropshipping' && <div className="space-y-2"><Label htmlFor="orderchamp-channel">Dropshipping channel ID</Label><Input id="orderchamp-channel" value={channel} disabled={disabled} maxLength={255} onChange={event => setChannel(event.target.value)} placeholder="From your Orderchamp integration setup" /></div>}
            <div className="flex flex-wrap gap-2"><Button type="submit" disabled={disabled}>{busy === option.mode ? 'Working…' : 'Save setup'}</Button><Button type="button" variant="outline" disabled={disabled || !connection?.has_token || Boolean(tokens[option.mode])} onClick={() => void act(option.mode, 'test')}>Test saved credentials</Button></div>
            {tokens[option.mode] && <p className="text-xs text-muted-foreground">Save the new token before testing it.</p>}
          </form>
          {connection?.has_token && (confirmRemove === option.mode ? <div className="space-y-2 border-t pt-3"><p className="text-sm">Remove the saved credentials for this connection?</p><div className="flex gap-2"><Button variant="destructive" disabled={disabled} onClick={() => void act(option.mode, 'disconnect')}>Remove credentials</Button><Button variant="outline" disabled={disabled} onClick={() => setConfirmRemove(null)}>Cancel</Button></div></div> : <Button variant="ghost" disabled={disabled} onClick={() => setConfirmRemove(option.mode)}>Disconnect</Button>)}
          {messages[option.mode] && <p role="status" aria-live="polite" className="text-sm">{messages[option.mode]}</p>}
        </CardContent></Card>;
      })}</div>
    </>}
  </div>;
}
