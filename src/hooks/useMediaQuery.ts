import { useEffect, useState } from 'react';

/**
 * Subscribe to a CSS media query. Returns the current match state and
 * updates reactively on resize / orientation change.
 *
 * Examples:
 *   const isMobile  = useMediaQuery('(max-width: 767px)');   // <md
 *   const isNarrow  = useMediaQuery('(max-width: 1439px)');  // <nb
 */
export function useMediaQuery(query: string): boolean {
  const get = () =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(query).matches
      : false;
  const [matches, setMatches] = useState<boolean>(get);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia(query);
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
    setMatches(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}
