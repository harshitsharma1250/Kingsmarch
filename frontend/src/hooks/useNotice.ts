import { useCallback, useEffect, useState } from 'react';

export interface Notice {
  kind: 'error' | 'ok';
  text: string;
}

/** A single message that dismisses itself after five seconds. */
export function useNotice() {
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(t);
  }, [notice]);

  const ok = useCallback((text: string) => setNotice({ kind: 'ok', text }), []);
  const fail = useCallback((e: unknown) => setNotice({ kind: 'error', text: (e as Error).message }), []);
  const clear = useCallback(() => setNotice(null), []);
  return { notice, ok, fail, clear };
}
