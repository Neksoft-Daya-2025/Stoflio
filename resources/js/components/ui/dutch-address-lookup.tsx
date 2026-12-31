import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from 'react-i18next';

type DutchAddress = { address: string; city: string; state: string; postal_code: string };
type AddressResult = { postcode: string; huisnummer: number; huis_nlt?: string; straatnaam: string; woonplaatsnaam: string; provincienaam?: string };

const compact = (value: string) => value.replace(/\s+/g, '').toUpperCase();

export function DutchAddressLookup({ onSelect, postalCode = '' }: {
  postalCode?: string;
  onSelect: (address: DutchAddress) => void;
}) {
  const { t } = useTranslation();
  const id = useId();
  const [postcodeInput, setPostcodeInput] = useState<string>();
  const [house, setHouse] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [matches, setMatches] = useState<AddressResult[]>([]);
  const postcode = compact(postcodeInput ?? postalCode);
  const houseNumber = compact(house);
  const valid = /^[1-9]\d{3}[A-Z]{2}$/.test(postcode) && /^[1-9]\d{0,4}(?:-?[A-Z0-9]{1,8})?$/.test(houseNumber);

  function select(result: AddressResult) {
    onSelect({
      address: result.straatnaam + ' ' + (result.huis_nlt || result.huisnummer),
      city: result.woonplaatsnaam,
      state: result.provincienaam || '',
      postal_code: result.postcode,
    });
    setMatches([]);
    setMessage(t('Address filled in. You can still edit the fields.'));
  }

  async function lookup() {
    if (!valid || busy) return;
    setBusy(true);
    setMatches([]);
    setMessage('');
    const number = houseNumber.match(/^\d+/)?.[0];
    const params = new URLSearchParams({
      q: postcode + ' ' + number,
      rows: '30',
      fl: 'postcode,huisnummer,huis_nlt,straatnaam,woonplaatsnaam,provincienaam',
    });
    for (const filter of ['type:adres', 'postcode:' + postcode, 'huisnummer:' + number]) {
      params.append('fq', filter);
    }
    try {
      const response = await fetch('https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?' + params, {
        signal: AbortSignal.timeout(7000),
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      });
      if (!response.ok) throw new Error('Address lookup failed');
      const data = await response.json();
      const results: AddressResult[] = (data.response?.docs ?? []).filter((result: AddressResult) =>
        compact(result.postcode ?? '') === postcode && Number(result.huisnummer) === Number(number)
        && result.straatnaam && result.woonplaatsnaam
        && (houseNumber === number || compact(String(result.huis_nlt || result.huisnummer)).replace(/-/g, '') === houseNumber.replace(/-/g, '')),
      );
      if (results.length === 1) select(results[0]);
      else if (results.length > 1) setMatches(results);
      else setMessage(t('No matching address found. Check the details or enter the address manually.'));
    } catch {
      setMessage(t('Address lookup is unavailable. You can enter the address manually.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <fieldset className="grid gap-3 rounded-lg border p-4" onKeyDown={event => {
      if (event.key === 'Enter' && event.target instanceof HTMLInputElement) {
        event.preventDefault();
        void lookup();
      }
    }}>
      <legend className="px-2 text-sm font-semibold">{t('Netherlands address lookup')}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor={id + '-postcode'}>{t('Postcode')}</Label>
          <Input id={id + '-postcode'} value={postcodeInput ?? postalCode} maxLength={7} placeholder="1234 AB" disabled={busy}
            onChange={event => { setPostcodeInput(event.target.value); setMatches([]); setMessage(''); }} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={id + '-house'}>{t('House number')}</Label>
          <Input id={id + '-house'} value={house} maxLength={15} placeholder="12 A" disabled={busy}
            onChange={event => { setHouse(event.target.value); setMatches([]); setMessage(''); }} />
        </div>
      </div>
      <Button type="button" variant="outline" disabled={!valid || busy} onClick={lookup} className="justify-self-start">
        {busy ? t('Looking up address…') : t('Find address')}
      </Button>
      {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
      {matches.length > 0 && <div className="grid max-h-48 gap-2 overflow-auto">
        <p className="text-sm">{t('Choose the correct address')}</p>
        {matches.map((result, index) => <Button key={index} type="button" variant="outline" onClick={() => select(result)} className="justify-start whitespace-normal">
          {result.straatnaam} {result.huis_nlt || result.huisnummer}, {result.postcode} {result.woonplaatsnaam}
        </Button>)}
      </div>}
    </fieldset>
  );
}
