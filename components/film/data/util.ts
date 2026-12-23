'use client';
import { useEffect, useState } from 'react';

/** Only http(s) URLs are ever rendered as links or images. */
export const safe = (s?: string | null) => {
  if (!s) return undefined;
  try {
    const u = new URL(s, 'https://x.invalid');
    if (!['https:', 'http:'].includes(u.protocol)) return undefined;
    return s.startsWith('/') ? s : u.href;
  } catch {
    return undefined;
  }
};

export type Item = {
  id: string;
  title: string;
  description?: string;
  abstract?: string;
  image_url?: string;
  certificate_url?: string;
  credential_url?: string;
  issuer?: string;
  organization?: string;
  event_date?: string;
  issue_date?: string;
  url?: string;
  platform?: string;
  visible?: boolean;
};

/** Live content from the existing Supabase-backed API routes. Failures resolve to empty lists. */
export function useApi(names: string[]) {
  const [data, setData] = useState<Record<string, Item[]>>({});
  useEffect(() => {
    const ac = new AbortController();
    Promise.all(
      names.map(async (n) => {
        try {
          const r = await fetch('/api/' + n, { signal: ac.signal });
          const v = await r.json();
          return [n, Array.isArray(v) ? v : []] as const;
        } catch {
          return [n, []] as const;
        }
      }),
    ).then((v) => !ac.signal.aborted && setData(Object.fromEntries(v)));
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return data;
}

/** Opens the shared image inspector. */
export const inspect = (src: string, alt: string) => window.dispatchEvent(new CustomEvent('pf:inspect', { detail: { src, alt } }));
