import { useEffect } from 'react';

/** Sets document.title + meta description for a marketing route, and scrolls to top. */
export function useSeo(title: string, description: string) {
  useEffect(() => {
    document.title = title;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content = description;
    window.scrollTo(0, 0);
  }, [title, description]);
}
