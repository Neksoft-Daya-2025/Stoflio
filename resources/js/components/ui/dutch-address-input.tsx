import { useEffect, useId, useState, type ComponentProps } from 'react';
import { Input } from '@/components/ui/input';

type Result = { id: string; straatnaam: string; huis_nlt: string; woonplaatsnaam: string; postcode: string };
const isAddress = (row: Result) => row.id && row.straatnaam && row.huis_nlt && row.woonplaatsnaam && row.postcode;
type Address = { address: string; city: string; postal_code: string; country: string };

export function DutchAddressInput({ value, onValue, onSelect, ...props }: Omit<ComponentProps<typeof Input>, 'value' | 'onChange'> & {
  value: string;
  onValue: (value: string) => void;
  onSelect: (value: Address) => void;
}) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Result[]>([]);
  const [active, setActive] = useState(-1);
  const visible = query === value && results.length > 0;

  useEffect(() => {
    if (query.trim().length < 3) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          q: query.trim(), fq: 'type:adres', rows: '6',
          fl: 'id,straatnaam,huis_nlt,woonplaatsnaam,postcode',
        });
        const request = (endpoint: string, search: URLSearchParams) => fetch(
          'https://api.pdok.nl/bzk/locatieserver/search/v3_1/' + endpoint + '?' + search, {
          signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer',
        });
        const response = await request('free', params);
        if (!response.ok) return;
        const data = await response.json();
        let addresses: Result[] = (data.response?.docs ?? []).filter(isAddress);
        if (!addresses.length && /[\p{L}]$/u.test(query.trim())) {
          params.set('q', query.trim() + '*');
          const prefix = await request('free', params);
          if (prefix.ok) addresses = ((await prefix.json()).response?.docs ?? []).filter(isAddress);
        }
        if (!controller.signal.aborted) setResults(addresses);
      } catch {
        // The address can still be entered manually.
      }
    }, 300);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [query]);

  function choose(row: Result) {
    onSelect({ address: row.straatnaam + ' ' + row.huis_nlt, city: row.woonplaatsnaam, postal_code: row.postcode, country: 'NL' });
    setQuery('');
    setResults([]);
    setActive(-1);
  }

  return <div className="relative">
    <Input {...props} value={value} autoComplete="off" role="combobox" aria-autocomplete="list" aria-expanded={visible}
      aria-controls={visible ? id : undefined} aria-activedescendant={visible && active >= 0 ? id + '-' + active : undefined}
      onBlur={() => { setQuery(''); setResults([]); setActive(-1); }}
      onChange={event => {
        setQuery(event.target.value); setResults([]); setActive(-1); onValue(event.target.value);
      }}
      onKeyDown={event => {
        if (event.key === 'Enter') {
          event.preventDefault();
          if (visible && active >= 0) choose(results[active]);
        } else if (visible && event.key === 'ArrowDown') {
          event.preventDefault(); setActive(index => Math.min(index + 1, results.length - 1));
        } else if (visible && event.key === 'ArrowUp') {
          event.preventDefault(); setActive(index => Math.max(index - 1, 0));
        } else if (visible && event.key === 'Escape') {
          event.stopPropagation(); setResults([]); setQuery(''); setActive(-1);
        }
      }} />
    {visible && <ul id={id} role="listbox" className="absolute z-20 mt-1 max-h-52 w-full overflow-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-lg">
      {results.map((row, index) => <li key={row.id} id={id + '-' + index} role="option" aria-selected={index === active}
        onMouseDown={event => event.preventDefault()} onClick={() => choose(row)}
        className={'cursor-pointer rounded px-3 py-2 text-sm hover:bg-muted ' + (index === active ? 'bg-muted' : '')}>
        <div className="font-medium">{row.straatnaam} {row.huis_nlt}</div>
        <div className="text-muted-foreground">{row.postcode} {row.woonplaatsnaam}</div>
      </li>)}
    </ul>}
  </div>;
}

